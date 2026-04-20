/**
 * models/db.js
 * In-memory data store.
 * To swap for MongoDB: replace this file's implementation while keeping
 * the same exported interface (userDB, sessionDB).
 */
import { v4 as uuidv4 } from 'uuid';

// ── Storage ────────────────────────────────────────────────────────────────
const users = new Map();          // id   -> user object
const emailIndex = new Map();     // email -> id
const sessions = new Map();       // id   -> session object

// ── User model ─────────────────────────────────────────────────────────────
export const userDB = {
  create(data) {
    const user = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      onboardingComplete: false,
      profile: null,
      ...data,
    };
    users.set(user.id, user);
    emailIndex.set(user.email, user.id);
    return user;
  },

  findById(id) {
    return users.get(id) ?? null;
  },

  findByEmail(email) {
    const id = emailIndex.get(email);
    return id ? users.get(id) : null;
  },

  update(id, patch) {
    const user = users.get(id);
    if (!user) return null;
    const updated = { ...user, ...patch, updatedAt: new Date().toISOString() };
    users.set(id, updated);
    return updated;
  },
};

// ── Session model ──────────────────────────────────────────────────────────
export const sessionDB = {
  create(data) {
    const session = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      ...data,
    };
    sessions.set(session.id, session);
    return session;
  },

  findById(id) {
    return sessions.get(id) ?? null;
  },

  findByUserId(userId) {
    return Array.from(sessions.values())
      .filter(s => s.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  update(id, patch) {
    const session = sessions.get(id);
    if (!session) return null;
    const updated = { ...session, ...patch, updatedAt: new Date().toISOString() };
    sessions.set(id, updated);
    return updated;
  },
};
