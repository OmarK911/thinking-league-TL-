import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import {
  createSession,
  submitSession,
  getSession,
  listSessions,
} from '../services/sessionService.js';

const router = Router();

// POST /api/sessions  { sessionType: 'quick' | 'deep' }
router.post('/', requireAuth, async (req, res) => {
  try {
    const { sessionType } = req.body;
    if (!['quick', 'deep'].includes(sessionType)) {
      return res.status(400).json({ error: 'sessionType must be "quick" or "deep"' });
    }
    const session = await createSession(req.userId, sessionType);
    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sessions
router.get('/', requireAuth, (req, res) => {
  try {
    const sessions = listSessions(req.userId);
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sessions/:id
router.get('/:id', requireAuth, (req, res) => {
  try {
    const session = getSession(req.params.id, req.userId);
    res.json(session);
  } catch (err) {
    const status = err.message === 'Unauthorized' ? 403
      : err.message === 'Session not found' ? 404
      : 500;
    res.status(status).json({ error: err.message });
  }
});

// POST /api/sessions/:id/submit  { answer: '...' }
router.post('/:id/submit', requireAuth, async (req, res) => {
  try {
    const { answer = '' } = req.body;
    const session = await submitSession(req.params.id, req.userId, answer);
    res.json(session);
  } catch (err) {
    const status = err.message === 'Unauthorized' ? 403
      : err.message === 'Session not found' ? 404
      : err.message === 'Session already submitted' ? 409
      : 500;
    res.status(status).json({ error: err.message });
  }
});

export default router;
