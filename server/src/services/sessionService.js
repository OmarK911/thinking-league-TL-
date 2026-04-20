import { sessionDB, userDB } from '../models/db.js';
import {
  generateProblem,
  evaluateWithJuror,
  generateSummary,
  computeScores,
} from './aiService.js';

export async function createSession(userId, sessionType) {
  const user = userDB.findById(userId);
  if (!user) throw new Error('User not found');
  if (!user.profile) throw new Error('Complete onboarding before starting a session');

  const { field, position, experience } = user.profile;
  const problem = await generateProblem(field, position, experience, sessionType);

  return sessionDB.create({
    userId,
    sessionType,
    status: 'active',
    problem,
    profile: { field, position, experience },
    startedAt: new Date().toISOString(),
  });
}

export async function submitSession(sessionId, userId, answer) {
  const session = sessionDB.findById(sessionId);
  if (!session) throw new Error('Session not found');
  if (session.userId !== userId) throw new Error('Unauthorized');
  if (session.status !== 'active') throw new Error('Session already submitted');

  // Store the answer first
  sessionDB.update(sessionId, { answer });

  // Run all 3 jurors in parallel
  const [logician, creative, critic] = await Promise.all([
    evaluateWithJuror('logician', { problem: session.problem, answer, profile: session.profile }),
    evaluateWithJuror('creative', { problem: session.problem, answer, profile: session.profile }),
    evaluateWithJuror('critic', { problem: session.problem, answer, profile: session.profile }),
  ]);

  const jurorResults = [logician, creative, critic];
  const scores = computeScores(jurorResults);
  const summary = await generateSummary(jurorResults, session.profile);

  return sessionDB.update(sessionId, {
    status: 'completed',
    jurorResults,
    scores,
    summary,
    completedAt: new Date().toISOString(),
    scoreDecayAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  });
}

export function getSession(sessionId, userId) {
  const session = sessionDB.findById(sessionId);
  if (!session) throw new Error('Session not found');
  if (session.userId !== userId) throw new Error('Unauthorized');
  return session;
}

export function listSessions(userId) {
  return sessionDB.findByUserId(userId);
}
