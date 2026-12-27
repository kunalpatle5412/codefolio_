const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const { buildSnapshot } = require('./publicView');

const passwordFile = path.join(__dirname, '..', 'data', 'lab-password.txt');

function labPassword() {
  if (process.env.DEMO_PASSWORD) return { password: process.env.DEMO_PASSWORD, created: false };
  try {
    const existing = fs.readFileSync(passwordFile, 'utf8').trim();
    if (existing) return { password: existing, created: false };
  } catch {
    // First boot writes a password below.
  }
  const password = crypto.randomBytes(12).toString('base64url');
  fs.mkdirSync(path.dirname(passwordFile), { recursive: true });
  fs.writeFileSync(passwordFile, `${password}\n`);
  return { password, created: true };
}

function blankProfile(overrides) {
  return {
    headline: '',
    bio: '',
    location: '',
    socials: { github: null, linkedin: null, twitter: null, website: null },
    resumeUrl: null,
    skills: { frontend: [], backend: [], devops: [] },
    projects: [],
    templateId: 'minimal',
    ...overrides,
  };
}

function showcaseProfiles() {
  return [
    blankProfile({
      id: 'PF1',
      username: 'demo1',
      name: 'Demo Developer 1',
      headline: 'Interface engineer who likes quiet pages',
      bio: 'Fictional engineer building useful tools. I care about readable type, keyboard access, and pages that stay fast on a tired laptop.',
      location: 'Remote',
      templateId: 'minimal',
      socials: {
        github: 'https://example.com/demo1',
        linkedin: null,
        twitter: null,
        website: null,
      },
      skills: {
        frontend: ['React', 'CSS', 'Accessibility'],
        backend: ['Node.js'],
        devops: [],
      },
      projects: [
        {
          title: 'Demo planning tool',
          description: 'Fictional portfolio sample for a weekly planning board with a single clear list.',
          techStack: ['JavaScript', 'React'],
          repoUrl: null,
          liveUrl: null,
          screenshotUrl: null,
        },
        {
          title: 'Contrast notes',
          description: 'A small checker for heading contrast, kept as a classroom example with no live deployment.',
          techStack: ['CSS'],
          repoUrl: 'https://example.com/demo1/contrast',
          liveUrl: 'https://example.com/demo1/contrast/live',
          screenshotUrl: null,
        },
      ],
      isPro: false,
      customDomain: null,
    }),
    blankProfile({
      id: 'PF2',
      username: 'demo2',
      name: 'Demo Developer 2',
      headline: 'Full-stack engineer for product teams',
      bio: 'Fictional engineer building useful tools. I turn rough product notes into structured releases, with a bias for boring reliability.',
      location: 'Austin',
      templateId: 'corporate',
      socials: {
        github: 'https://example.com/demo2',
        linkedin: 'https://example.com/demo2/linkedin',
        twitter: null,
        website: 'https://example.com/demo2/site',
      },
      skills: {
        frontend: ['React', 'TypeScript'],
        backend: ['Node.js', 'PostgreSQL'],
        devops: ['GitHub Actions', 'Docker'],
      },
      projects: [
        {
          title: 'Release desk',
          description: 'Fictional internal desk for tracking who signed off on a release. Resume and screenshots are intentionally absent.',
          techStack: ['TypeScript', 'Node.js'],
          repoUrl: 'https://example.com/demo2/release',
          liveUrl: null,
          screenshotUrl: null,
        },
        {
          title: 'Demo planning tool',
          description: 'Fictional portfolio sample shared across the showcase accounts.',
          techStack: ['JavaScript'],
          repoUrl: null,
          liveUrl: null,
          screenshotUrl: null,
        },
      ],
      isPro: true,
      customDomain: {
        host: 'demo2.portfolio.test',
        verified: true,
        token: 'seeded-lab-token',
      },
    }),
    blankProfile({
      id: 'PF3',
      username: 'demo3',
      name: 'Demo Developer 3',
      headline: 'Systems developer with a sharp toolkit',
      bio: 'Fictional engineer building useful tools. I like terminals, small services, and status pages that tell the truth.',
      location: 'Chicago',
      // Starter seed lists PF3 as minimal. The showcase import uses cyberpunk so each demo renders a different theme.
      templateId: 'cyberpunk',
      socials: {
        github: 'https://example.com/demo3',
        linkedin: null,
        twitter: 'https://example.com/demo3/x',
        website: null,
      },
      skills: {
        frontend: ['JavaScript'],
        backend: ['Node.js', 'Go'],
        devops: ['Linux', 'Docker'],
      },
      projects: [
        {
          title: 'Packet garden',
          description: 'Fictional log explorer used to teach the template engine, not a real network tool.',
          techStack: ['Go', 'Linux'],
          repoUrl: 'https://example.com/demo3/garden',
          liveUrl: 'https://example.com/demo3/garden/live',
          screenshotUrl: null,
        },
        {
          title: 'Demo planning tool',
          description: 'Fictional portfolio sample.',
          techStack: ['JavaScript'],
          repoUrl: null,
          liveUrl: null,
          screenshotUrl: null,
        },
      ],
      isPro: false,
      customDomain: null,
    }),
  ];
}

async function seed(store) {
  const { password, created } = labPassword();
  const passwordHash = await bcrypt.hash(password, 10);
  let inserted = 0;
  for (const profile of showcaseProfiles()) {
    const existing = await store.getById(profile.id) || await store.getByUsername(profile.username);
    if (existing) continue;
    const user = {
      ...profile,
      email: `${profile.username}@codefolio.invalid`,
      passwordHash,
      published: true,
    };
    user.publishedSnapshot = buildSnapshot(user);
    await store.insert(user);
    inserted += 1;
  }
  const where = created
    ? `A lab password was written to data/lab-password.txt`
    : 'Lab password comes from DEMO_PASSWORD or the existing data/lab-password.txt';
  return { inserted, note: where, created };
}

async function main() {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
  const { initStore } = require('./store');
  const mongoose = require('mongoose');
  const store = await initStore();
  const result = await seed(store);
  console.log(`Seed complete. Inserted ${result.inserted} showcase profile(s). ${result.note}`);
  if (mongoose.connection.readyState) await mongoose.disconnect();
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { seed, showcaseProfiles, labPassword };
