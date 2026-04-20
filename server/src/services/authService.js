import bcrypt from 'bcryptjs';
import { userDB } from '../models/db.js';
import { signToken } from '../middleware/auth.js';

/** Strip password from user object before returning to client */
function sanitize(user) {
  const { password, ...safe } = user;
  return safe;
}

export async function registerUser({ name, email, password }) {
  if (userDB.findByEmail(email)) {
    throw new Error('Email already registered');
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = userDB.create({ name, email, password: hashed });
  const token = signToken(user.id);
  return { token, user: sanitize(user) };
}

export async function loginUser({ email, password }) {
  const user = userDB.findByEmail(email);
  if (!user) throw new Error('Invalid credentials');
  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new Error('Invalid credentials');
  const token = signToken(user.id);
  return { token, user: sanitize(user) };
}

export function getUser(userId) {
  const user = userDB.findById(userId);
  if (!user) throw new Error('User not found');
  return sanitize(user);
}

export function saveOnboarding(userId, profile) {
  const user = userDB.update(userId, {
    onboardingComplete: true,
    profile,
  });
  if (!user) throw new Error('User not found');
  const { password, ...safe } = user;
  return safe;
}
