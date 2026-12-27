const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const { HttpError } = require('./errors');

function duplicate(message = 'That value is already taken.') {
  return new HttpError(409, message);
}

function clone(value) {
  return value == null ? value : structuredClone(value);
}

function createFileStore(filePath) {
  let chain = Promise.resolve();
  const withLock = (fn) => {
    const run = chain.then(fn, fn);
    chain = run.then(() => {}, () => {});
    return run;
  };

  async function read() {
    try {
      const parsed = JSON.parse(await fs.readFile(filePath, 'utf8'));
      if (!parsed || !Array.isArray(parsed.users)) return { users: [] };
      return parsed;
    } catch (err) {
      if (err.code === 'ENOENT') return { users: [] };
      throw err;
    }
  }

  async function write(data) {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const tmp = `${filePath}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(data, null, 2));
    await fs.rename(tmp, filePath);
  }

  function applyPatch(data, id, patch) {
    const index = data.users.findIndex((user) => user.id === id);
    if (index === -1) return null;
    if (patch.username) {
      const clash = data.users.find((user) => user.username === patch.username && user.id !== id);
      if (clash) throw duplicate('That username is already taken.');
    }
    if (patch.email) {
      const clash = data.users.find((user) => user.email === patch.email && user.id !== id);
      if (clash) throw duplicate('That email is already registered.');
    }
    if (patch.customDomain?.host) {
      const host = patch.customDomain.host;
      const clash = data.users.find((user) => user.customDomain?.host === host && user.id !== id);
      if (clash) throw duplicate('That domain is already mapped.');
    }
    const next = { ...data.users[index] };
    for (const key of Object.keys(patch)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype' || key === 'id') continue;
      next[key] = patch[key];
    }
    next.updatedAt = new Date().toISOString();
    data.users[index] = next;
    return next;
  }

  return {
    kind: 'file',
    async getById(id) {
      return withLock(async () => clone((await read()).users.find((user) => user.id === id) || null));
    },
    async getByEmail(email) {
      const needle = String(email || '').toLowerCase();
      return withLock(async () => clone((await read()).users.find((user) => user.email === needle) || null));
    },
    async getByUsername(username) {
      const needle = String(username || '').toLowerCase();
      return withLock(async () => clone((await read()).users.find((user) => user.username === needle) || null));
    },
    async getByVerifiedDomain(host) {
      const needle = String(host || '').toLowerCase();
      return withLock(async () => clone((await read()).users.find((user) => (
        user.isPro && user.published && user.customDomain?.verified && user.customDomain.host === needle
      )) || null));
    },
    async insert(input) {
      return withLock(async () => {
        const data = await read();
        if (data.users.some((user) => user.email === input.email)) throw duplicate('That email is already registered.');
        if (data.users.some((user) => user.username === input.username)) throw duplicate('That username is already taken.');
        if (input.customDomain?.host && data.users.some((user) => user.customDomain?.host === input.customDomain.host)) {
          throw duplicate('That domain is already mapped.');
        }
        const now = new Date().toISOString();
        const user = {
          ...input,
          id: input.id || crypto.randomUUID(),
          createdAt: input.createdAt || now,
          updatedAt: now,
        };
        data.users.push(user);
        await write(data);
        return clone(user);
      });
    },
    async update(id, patch) {
      return withLock(async () => {
        const data = await read();
        const next = applyPatch(data, id, patch);
        if (!next) return null;
        await write(data);
        return clone(next);
      });
    },
  };
}

function createMongoStore() {
  const userSchema = new mongoose.Schema({
    _id: String,
    email: { type: String, required: true },
    passwordHash: { type: String, required: true },
    username: { type: String, required: true },
    name: { type: String, default: '' },
    headline: { type: String, default: '' },
    bio: { type: String, default: '' },
    location: { type: String, default: '' },
    socials: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    resumeUrl: { type: String, default: null },
    skills: { type: mongoose.Schema.Types.Mixed, default: () => ({ frontend: [], backend: [], devops: [] }) },
    projects: { type: mongoose.Schema.Types.Mixed, default: () => [] },
    templateId: { type: String, default: 'minimal' },
    published: { type: Boolean, default: false },
    publishedSnapshot: { type: mongoose.Schema.Types.Mixed, default: null },
    isPro: { type: Boolean, default: false },
    customDomain: { type: mongoose.Schema.Types.Mixed, default: null },
  }, { timestamps: true, minimize: false });

  userSchema.index({ email: 1 }, { unique: true });
  userSchema.index({ username: 1 }, { unique: true });
  userSchema.index({ 'customDomain.host': 1 }, { unique: true, sparse: true });

  const User = mongoose.models.CodefolioUser || mongoose.model('CodefolioUser', userSchema);

  function toPlain(doc) {
    if (!doc) return null;
    const plain = doc.toObject({ versionKey: false });
    plain.id = String(plain._id);
    delete plain._id;
    return plain;
  }

  function translate(err) {
    if (err?.code === 11000) {
      const field = JSON.stringify(err.keyPattern || {});
      if (field.includes('email')) throw duplicate('That email is already registered.');
      if (field.includes('username')) throw duplicate('That username is already taken.');
      if (field.includes('host')) throw duplicate('That domain is already mapped.');
      throw duplicate();
    }
    throw err;
  }

  return {
    kind: 'mongo',
    async getById(id) {
      return toPlain(await User.findById(id));
    },
    async getByEmail(email) {
      return toPlain(await User.findOne({ email: String(email || '').toLowerCase() }));
    },
    async getByUsername(username) {
      return toPlain(await User.findOne({ username: String(username || '').toLowerCase() }));
    },
    async getByVerifiedDomain(host) {
      return toPlain(await User.findOne({
        isPro: true,
        published: true,
        'customDomain.verified': true,
        'customDomain.host': String(host || '').toLowerCase(),
      }));
    },
    async insert(input) {
      try {
        const doc = await User.create({ ...input, _id: input.id || crypto.randomUUID() });
        return toPlain(doc);
      } catch (err) {
        translate(err);
      }
    },
    async update(id, patch) {
      try {
        const doc = await User.findByIdAndUpdate(id, { $set: patch }, { new: true });
        return toPlain(doc);
      } catch (err) {
        translate(err);
      }
    },
  };
}

async function initStore() {
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    try {
      await mongoose.connect(databaseUrl, { serverSelectionTimeoutMS: 5000 });
      console.log('Connected to MongoDB.');
      return createMongoStore();
    } catch (err) {
      console.warn(`MongoDB connection failed (${err.name}). Using the local file store.`);
    }
  } else {
    console.warn('DATABASE_URL is not set. Using the local file store at data/local-db.json.');
  }
  return createFileStore(path.join(__dirname, '..', 'data', 'local-db.json'));
}

module.exports = { createFileStore, createMongoStore, initStore };
