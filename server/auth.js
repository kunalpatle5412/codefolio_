const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const jwt = require('jsonwebtoken');
const { HttpError } = require('./errors');

const COOKIE = 'cf_session';
const secretFile = path.join(__dirname, '..', 'data', 'session-secret.txt');

function sessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  try {
    const existing = fs.readFileSync(secretFile, 'utf8').trim();
    if (existing) return existing;
  } catch {
    // Create one below.
  }
  const secret = crypto.randomBytes(32).toString('hex');
  fs.mkdirSync(path.dirname(secretFile), { recursive: true });
  fs.writeFileSync(secretFile, `${secret}\n`);
  console.warn('SESSION_SECRET is not set. A local secret was written to data/session-secret.txt.');
  return secret;
}

function signToken(user) {
  return jwt.sign({ uid: user.id }, sessionSecret(), { expiresIn: '7d', algorithm: 'HS256' });
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

function setSession(res, user) {
  res.cookie(COOKIE, signToken(user), cookieOptions());
}

function clearSession(res) {
  const { maxAge, ...options } = cookieOptions();
  res.clearCookie(COOKIE, options);
}

async function userFromRequest(req) {
  const token = req.cookies?.[COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, sessionSecret(), { algorithms: ['HS256'] });
    if (!payload?.uid) return null;
    return req.store.getById(payload.uid);
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  userFromRequest(req)
    .then((user) => {
      if (!user) return next(new HttpError(401, 'Log in to continue.'));
      req.user = user;
      return next();
    })
    .catch(next);
}

module.exports = {
  setSession,
  clearSession,
  userFromRequest,
  requireAuth,
};
