const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { initStore } = require('./store');
const { seed } = require('./seed');
const { HttpError } = require('./errors');
const { setSession, clearSession, userFromRequest, requireAuth } = require('./auth');
const { buildSnapshot, toOwner, toPublic } = require('./publicView');
const { deliverContact } = require('./mailer');
const { hostOnly, isAppHost } = require('./hosts');
const {
  parseRegister,
  parseLogin,
  parseDraft,
  parseContact,
  parseHost,
  parsePlan,
} = require('./validate');

const DUMMY_HASH = bcrypt.hashSync('codefolio-dummy-password', 10);
const distDir = path.join(__dirname, '..', 'dist');
const indexPath = path.join(distDir, 'index.html');
const PAGE_RESERVED = new Set([
  'api', 'assets', 'login', 'register', 'dashboard', 'simulate',
  'themes', 'features', 'pricing',
  'favicon.ico', 'favicon.svg', 'robots.txt', 'index.html',
]);

function wrap(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}

function tokensMatch(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function classifyPath(pathname) {
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return { type: 'app' };
  }
  const prefixed = decoded.match(/^\/(?:u|user)\/([a-z0-9-]{3,24})\/?$/i);
  if (prefixed) return { type: 'profile', username: prefixed[1].toLowerCase() };
  const simulated = decoded.match(/^\/simulate\/([^/]+)\/?$/i);
  if (simulated) return { type: 'simulate', host: simulated[1].toLowerCase() };
  const bare = decoded.match(/^\/([a-z0-9-]{3,24})\/?$/i);
  if (bare && !PAGE_RESERVED.has(bare[1].toLowerCase())) {
    return { type: 'profile', username: bare[1].toLowerCase() };
  }
  return { type: 'app' };
}

function applySeo(html, portfolio, canonical) {
  const name = portfolio.profile.name || portfolio.username;
  const title = `${name} | CodeFolio`.slice(0, 90);
  const description = (portfolio.profile.bio || portfolio.profile.headline || `${name} on CodeFolio`)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
  const block = `<!--cf-seo-->
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<link rel="canonical" href="${escapeHtml(canonical)}" />
<!--/cf-seo-->`;
  if (html.includes('<!--cf-seo-->')) {
    return html.replace(/<!--cf-seo-->[\s\S]*?<!--\/cf-seo-->/, block);
  }
  return html;
}

function limit(max) {
  if (process.env.NODE_ENV === 'test') return (req, res, next) => next();
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ error: 'Too many attempts. Try again later.' }),
  });
}

function createApp(store) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Content-Security-Policy', [
      "default-src 'self'",
      "img-src 'self' https: data:",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "script-src 'self'",
      "connect-src 'self'",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join('; '));
    next();
  });
  app.use(cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  }));
  app.use(cookieParser());
  app.use(express.json({ limit: '200kb' }));
  app.use((req, res, next) => {
    req.store = store;
    next();
  });

  app.use(wrap(async (req, res, next) => {
    const host = hostOnly(req.headers.host);
    if (!host || isAppHost(host)) return next();
    const user = await store.getByVerifiedDomain(host);
    if (!user) return res.status(404).type('text/plain').send('Unknown host. This is not a verified CodeFolio domain.');
    if (
      req.path.startsWith('/api/public/')
      || req.path.startsWith('/assets/')
      || req.path === '/favicon.svg'
      || req.path === '/robots.txt'
    ) return next();
    const canonical = `/u/${user.username}`;
    if (req.path === canonical || req.path === `/${user.username}` || req.path === `/user/${user.username}`) {
      req.simulatedHost = host;
      return next();
    }
    if (req.method === 'GET' || req.method === 'HEAD') {
      return res.redirect(302, `${canonical}?simulatedHost=${encodeURIComponent(host)}`);
    }
    return res.status(404).type('text/plain').send('Unknown host.');
  }));

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, store: store.kind });
  });

  app.post('/api/auth/register', limit(20), wrap(async (req, res) => {
    const input = parseRegister(req.body);
    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await req.store.insert({
      email: input.email,
      passwordHash,
      username: input.username,
      name: input.name,
      headline: '',
      bio: '',
      location: '',
      socials: { github: null, linkedin: null, twitter: null, website: null },
      resumeUrl: null,
      skills: { frontend: [], backend: [], devops: [] },
      projects: [],
      templateId: 'minimal',
      published: false,
      publishedSnapshot: null,
      isPro: false,
      customDomain: null,
    });
    setSession(res, user);
    res.status(201).json({ user: toOwner(user) });
  }));

  app.post('/api/auth/login', limit(20), wrap(async (req, res) => {
    const input = parseLogin(req.body);
    const user = await req.store.getByEmail(input.email);
    const hash = user?.passwordHash || DUMMY_HASH;
    const match = await bcrypt.compare(input.password, hash);
    if (!user || !match) throw new HttpError(401, 'Email or password is incorrect.');
    setSession(res, user);
    res.json({ user: toOwner(user) });
  }));

  app.post('/api/auth/logout', (req, res) => {
    clearSession(res);
    res.json({ ok: true });
  });

  app.get('/api/auth/me', wrap(async (req, res) => {
    const user = await userFromRequest(req);
    res.json({ user: toOwner(user) });
  }));

  app.put('/api/me', requireAuth, wrap(async (req, res) => {
    const patch = parseDraft(req.body);
    if (patch.username) {
      const taken = await req.store.getByUsername(patch.username);
      if (taken && taken.id !== req.user.id) throw new HttpError(409, 'That username is already taken.');
    }
    const updated = await req.store.update(req.user.id, patch);
    res.json({ user: toOwner(updated) });
  }));

  app.post('/api/me/publish', requireAuth, wrap(async (req, res) => {
    const fresh = await req.store.getById(req.user.id);
    if (!fresh?.name?.trim()) throw new HttpError(400, 'Add your name before publishing.');
    const updated = await req.store.update(fresh.id, {
      published: true,
      publishedSnapshot: buildSnapshot(fresh),
    });
    res.json({ user: toOwner(updated) });
  }));

  app.post('/api/me/unpublish', requireAuth, wrap(async (req, res) => {
    const updated = await req.store.update(req.user.id, { published: false });
    res.json({ user: toOwner(updated) });
  }));

  app.post('/api/me/plan', requireAuth, wrap(async (req, res) => {
    const enabled = parsePlan(req.body);
    const updated = await req.store.update(req.user.id, { isPro: enabled });
    res.json({ user: toOwner(updated) });
  }));

  app.put('/api/me/domain', requireAuth, wrap(async (req, res) => {
    if (!req.user.isPro) throw new HttpError(403, 'Custom domains are a Pro feature.');
    const host = parseHost(req.body?.host);
    const updated = await req.store.update(req.user.id, {
      customDomain: { host, verified: false, token: crypto.randomBytes(16).toString('hex') },
    });
    res.json({ user: toOwner(updated) });
  }));

  app.post('/api/me/domain/verify', requireAuth, wrap(async (req, res) => {
    if (!req.user.isPro) throw new HttpError(403, 'Custom domains are a Pro feature.');
    const token = typeof req.body?.token === 'string' ? req.body.token : '';
    const current = req.user.customDomain;
    if (!current?.host || !tokensMatch(token, current.token || '')) {
      throw new HttpError(400, 'Verification token does not match.');
    }
    const updated = await req.store.update(req.user.id, {
      customDomain: { host: current.host, token: current.token, verified: true },
    });
    res.json({ user: toOwner(updated) });
  }));

  app.delete('/api/me/domain', requireAuth, wrap(async (req, res) => {
    const updated = await req.store.update(req.user.id, { customDomain: null });
    res.json({ user: toOwner(updated) });
  }));

  app.get('/api/public/host/:host', wrap(async (req, res) => {
    let host = '';
    try {
      host = parseHost(req.params.host);
    } catch {
      throw new HttpError(404, 'This simulated domain is not available.');
    }
    const portfolio = toPublic(await req.store.getByVerifiedDomain(host));
    if (!portfolio) throw new HttpError(404, 'This simulated domain is not available.');
    res.json({ portfolio, simulated: true, host });
  }));

  app.get('/api/public/:username', wrap(async (req, res) => {
    const portfolio = toPublic(await req.store.getByUsername(String(req.params.username || '').toLowerCase()));
    if (!portfolio) throw new HttpError(404, 'This portfolio is not available.');
    res.json({ portfolio });
  }));

  app.post('/api/public/:username/contact', limit(8), wrap(async (req, res) => {
    const parsed = parseContact(req.body || {});
    if (parsed.honeypot) return res.json({ ok: true, queued: true, delivered: false });
    const user = await req.store.getByUsername(String(req.params.username || '').toLowerCase());
    if (!toPublic(user)) throw new HttpError(404, 'This portfolio is not available.');
    const result = await deliverContact({
      to: user.email,
      replyTo: parsed.email,
      username: user.username,
      name: parsed.name,
      message: parsed.message,
    });
    res.json({ ok: true, queued: result.queued, delivered: result.delivered });
  }));

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));
  app.use(express.static(distDir, { index: false, maxAge: '1h' }));

  app.use(wrap(async (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (!fs.existsSync(indexPath)) {
      return res.type('html').send('<!doctype html><title>CodeFolio</title><p>API is running. Open <a href="http://localhost:5173">http://localhost:5173</a> while developing.</p>');
    }
    let html = fs.readFileSync(indexPath, 'utf8');
    const route = classifyPath(req.path);
    const origin = (process.env.PUBLIC_ORIGIN || process.env.CLIENT_ORIGIN || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    if (route.type === 'profile') {
      const portfolio = toPublic(await store.getByUsername(route.username));
      if (!portfolio) res.status(404);
      else html = applySeo(html, portfolio, `${origin}${req.path}`);
    } else if (route.type === 'simulate') {
      let host = '';
      try { host = parseHost(route.host); } catch { host = ''; }
      const portfolio = host ? toPublic(await store.getByVerifiedDomain(host)) : null;
      if (!portfolio) res.status(404);
      else html = applySeo(html, portfolio, `${origin}${req.path}`);
    }
    res.set('Cache-Control', 'no-cache');
    res.type('html').send(html);
  }));

  app.use((req, res) => res.status(404).json({ error: 'Not found.' }));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' });
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON.' });
    }
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Something went wrong.' : err.message });
  });

  return app;
}

async function main() {
  const store = await initStore();
  const seeded = await seed(store);
  const port = Number(process.env.PORT || 4000);
  createApp(store).listen(port, () => {
    console.log(`CodeFolio API on http://localhost:${port}`);
    console.log('Showcase logins: demo1@codefolio.invalid, demo2@codefolio.invalid, demo3@codefolio.invalid');
    console.log(seeded.note);
  });
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { createApp };
