import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { generateDiagnosticQuestions } from '../services/aiService.js';
import { saveOnboarding } from '../services/authService.js';

const router = Router();

// GET /api/onboarding/questions?field=X&position=Y
router.get('/questions', requireAuth, async (req, res) => {
  try {
    const { field, position } = req.query;
    if (!field || !position) {
      return res.status(400).json({ error: 'field and position query params are required' });
    }
    const questions = await generateDiagnosticQuestions(field, position);
    res.json({ questions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/onboarding/complete
router.post('/complete', requireAuth, (req, res) => {
  try {
    const { field, position, experience, diagnosticAnswers } = req.body;
    if (!field || !position || !experience) {
      return res.status(400).json({ error: 'field, position, and experience are required' });
    }
    const user = saveOnboarding(req.userId, {
      field,
      position,
      experience,
      diagnosticAnswers: diagnosticAnswers || {},
      completedAt: new Date().toISOString(),
    });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
