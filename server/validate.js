const { publicLink, themeFor } = require('../core.cjs');
const { isAppHost } = require('./hosts');
const { HttpError } = require('./errors');

const RESERVED_USERNAMES = new Set([
  'api', 'admin', 'login', 'register', 'dashboard', 'u', 'user', 'assets', 'static',
  'health', 'simulate', 'auth', 'me', 'public', 'host', 'favicon', 'robots', 'contact',
  'index', 'src', 'dist', 'about', 'pricing', 'settings', 'account', 'signup', 'logout',
  'themes', 'features',
]);

const HOST_RE = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

function assertObject(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'Expected an object.');
  }
}

function cleanText(value, max, label = 'Text') {
  if (value == null) return '';
  if (typeof value !== 'string') throw new HttpError(400, `${label} must be a string.`);
  const stripped = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  if (stripped.length > max) throw new HttpError(400, `${label} must be ${max} characters or fewer.`);
  return stripped;
}

function cleanUrl(value, label) {
  if (value == null || (typeof value === 'string' && value.trim() === '')) return null;
  if (typeof value !== 'string') throw new HttpError(400, `${label} must be a string.`);
  if (value.length > 300) throw new HttpError(400, `${label} is too long.`);
  try {
    return publicLink(value.trim());
  } catch {
    throw new HttpError(400, `${label} must be an http or https URL without a username or password.`);
  }
}

function safeUrl(value) {
  try {
    return publicLink(value);
  } catch {
    return null;
  }
}

function cleanTags(list, max, label) {
  if (list == null) return [];
  if (!Array.isArray(list)) throw new HttpError(400, `${label} must be a list.`);
  if (list.length > max) throw new HttpError(400, `${label} can include at most ${max} items.`);
  const out = [];
  for (const item of list) {
    const tag = cleanText(item, 32, label);
    if (!tag || out.includes(tag)) continue;
    out.push(tag);
  }
  return out;
}

function assertUsername(value) {
  if (typeof value !== 'string') throw new HttpError(400, 'Username must be a string.');
  const username = value.trim().toLowerCase();
  if (!/^[a-z0-9](?:[a-z0-9-]{1,22}[a-z0-9])$/.test(username)) {
    throw new HttpError(400, 'Username must be 3–24 characters and use letters, numbers, and hyphens.');
  }
  if (RESERVED_USERNAMES.has(username)) throw new HttpError(400, 'That username is reserved.');
  return username;
}

function cleanEmail(value) {
  if (typeof value !== 'string') throw new HttpError(400, 'Email must be a string.');
  const email = value.trim().toLowerCase();
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'Enter a valid email address.');
  }
  return email;
}

function cleanPassword(value) {
  if (typeof value !== 'string' || value.length < 8 || value.length > 72) {
    throw new HttpError(400, 'Password must be 8–72 characters.');
  }
  return value;
}

function cleanSocials(input) {
  if (input == null) {
    return { github: null, linkedin: null, twitter: null, website: null };
  }
  if (typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'Social links must be an object.');
  }
  return {
    github: cleanUrl(input.github, 'GitHub link'),
    linkedin: cleanUrl(input.linkedin, 'LinkedIn link'),
    twitter: cleanUrl(input.twitter, 'X link'),
    website: cleanUrl(input.website, 'Website link'),
  };
}

function cleanSkills(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new HttpError(400, 'Skills must be grouped by category.');
  }
  return {
    frontend: cleanTags(input.frontend, 16, 'Frontend skills'),
    backend: cleanTags(input.backend, 16, 'Backend skills'),
    devops: cleanTags(input.devops, 16, 'DevOps skills'),
  };
}

function cleanProjects(list) {
  if (!Array.isArray(list)) throw new HttpError(400, 'Projects must be a list.');
  if (list.length > 8) throw new HttpError(400, 'You can save up to 8 projects.');
  return list.map((project, index) => {
    const label = `Project ${index + 1}`;
    if (!project || typeof project !== 'object' || Array.isArray(project)) {
      throw new HttpError(400, `${label} is invalid.`);
    }
    const title = cleanText(project.title, 80, `${label} title`);
    if (!title) throw new HttpError(400, `${label} needs a title.`);
    return {
      title,
      description: cleanText(project.description, 400, `${label} description`),
      techStack: cleanTags(project.techStack, 12, `${label} tech stack`),
      repoUrl: cleanUrl(project.repoUrl, `${label} repo link`),
      liveUrl: cleanUrl(project.liveUrl, `${label} live link`),
      screenshotUrl: cleanUrl(project.screenshotUrl, `${label} screenshot link`),
    };
  });
}

function parseDraft(body) {
  assertObject(body);
  const out = {};
  if ('name' in body) out.name = cleanText(body.name, 80, 'Name');
  if ('headline' in body) out.headline = cleanText(body.headline, 120, 'Headline');
  if ('bio' in body) out.bio = cleanText(body.bio, 500, 'Bio');
  if ('location' in body) out.location = cleanText(body.location, 80, 'Location');
  if ('resumeUrl' in body) out.resumeUrl = cleanUrl(body.resumeUrl, 'Resume link');
  if ('templateId' in body) {
    if (typeof body.templateId !== 'string') throw new HttpError(400, 'templateId must be a string.');
    out.templateId = themeFor(body.templateId);
  }
  if ('socials' in body) out.socials = cleanSocials(body.socials);
  if ('skills' in body) out.skills = cleanSkills(body.skills);
  if ('projects' in body) out.projects = cleanProjects(body.projects);
  if ('username' in body) out.username = assertUsername(body.username);
  return out;
}

function parseRegister(body) {
  assertObject(body);
  return {
    email: cleanEmail(body.email),
    password: cleanPassword(body.password),
    username: assertUsername(body.username),
    name: cleanText(body.name, 80, 'Name') || 'New developer',
  };
}

function parseLogin(body) {
  assertObject(body);
  return {
    email: cleanEmail(body.email),
    password: cleanPassword(body.password),
  };
}

function parseContact(body) {
  assertObject(body);
  if (typeof body.company === 'string' && body.company.trim()) return { honeypot: true };
  if (body.consent !== true) throw new HttpError(400, 'Consent is required before sending a message.');
  const name = cleanText(body.name, 80, 'Name');
  const message = cleanText(body.message, 2000, 'Message');
  if (!name) throw new HttpError(400, 'Name is required.');
  if (!message) throw new HttpError(400, 'Message is required.');
  return { honeypot: false, name, message, email: cleanEmail(body.email) };
}

function parseHost(value) {
  if (typeof value !== 'string') throw new HttpError(400, 'Enter a domain like portfolio.example.com.');
  let host = value.trim().toLowerCase();
  host = host.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  host = host.split('/')[0].replace(/:\d+$/, '').replace(/\.$/, '');
  if (!HOST_RE.test(host)) throw new HttpError(400, 'Enter a domain like portfolio.example.com.');
  if (isAppHost(host)) throw new HttpError(400, 'That host is reserved.');
  return host;
}

function parsePlan(body) {
  assertObject(body);
  if (typeof body.enabled !== 'boolean') throw new HttpError(400, 'enabled must be true or false.');
  return body.enabled;
}

module.exports = {
  RESERVED_USERNAMES,
  HttpError,
  assertUsername,
  cleanEmail,
  parseDraft,
  parseRegister,
  parseLogin,
  parseContact,
  parseHost,
  parsePlan,
  safeUrl,
  cleanText,
};
