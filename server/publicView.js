const { themeFor } = require('../core.cjs');
const { safeUrl } = require('./validate');

function clip(value, max) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function emptySkills() {
  return { frontend: [], backend: [], devops: [] };
}

function buildSnapshot(user) {
  const skills = user.skills || emptySkills();
  return {
    username: user.username,
    templateId: themeFor(user.templateId),
    publishedAt: new Date().toISOString(),
    profile: {
      name: user.name || '',
      headline: user.headline || '',
      bio: user.bio || '',
      location: user.location || '',
      socials: {
        github: user.socials?.github || null,
        linkedin: user.socials?.linkedin || null,
        twitter: user.socials?.twitter || null,
        website: user.socials?.website || null,
      },
      resumeUrl: user.resumeUrl || null,
      skills: {
        frontend: skills.frontend || [],
        backend: skills.backend || [],
        devops: skills.devops || [],
      },
      projects: Array.isArray(user.projects) ? user.projects : [],
    },
  };
}

function sanitizeProfile(profile = {}) {
  const skills = profile.skills || emptySkills();
  const projects = Array.isArray(profile.projects) ? profile.projects : [];
  return {
    name: clip(profile.name, 80),
    headline: clip(profile.headline, 120),
    bio: clip(profile.bio, 500),
    location: clip(profile.location, 80),
    socials: {
      github: safeUrl(profile.socials?.github),
      linkedin: safeUrl(profile.socials?.linkedin),
      twitter: safeUrl(profile.socials?.twitter),
      website: safeUrl(profile.socials?.website),
    },
    resumeUrl: safeUrl(profile.resumeUrl),
    skills: {
      frontend: stringList(skills.frontend, 16),
      backend: stringList(skills.backend, 16),
      devops: stringList(skills.devops, 16),
    },
    projects: projects.slice(0, 8).map((project) => ({
      title: clip(project?.title, 80),
      description: clip(project?.description, 400),
      techStack: stringList(project?.techStack, 12),
      repoUrl: safeUrl(project?.repoUrl),
      liveUrl: safeUrl(project?.liveUrl),
      screenshotUrl: safeUrl(project?.screenshotUrl),
    })),
  };
}

function stringList(list, max) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => typeof item === 'string')
    .map((item) => clip(item, 32))
    .filter(Boolean)
    .slice(0, max);
}

function toPublic(user) {
  if (!user?.published || !user.publishedSnapshot) return null;
  const snap = user.publishedSnapshot;
  return {
    username: typeof snap.username === 'string' ? snap.username : user.username,
    templateId: themeFor(snap.templateId),
    profile: sanitizeProfile(snap.profile),
    isPro: Boolean(user.isPro),
    customDomain: user.isPro && user.customDomain?.verified ? user.customDomain.host : null,
    publishedAt: typeof snap.publishedAt === 'string' ? snap.publishedAt : null,
  };
}

function toOwner(user) {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  if (rest.customDomain) {
    rest.customDomain = {
      host: rest.customDomain.host || null,
      verified: Boolean(rest.customDomain.verified),
      token: rest.customDomain.verified ? null : rest.customDomain.token || null,
    };
  }
  return rest;
}

module.exports = { buildSnapshot, toPublic, toOwner, sanitizeProfile };
