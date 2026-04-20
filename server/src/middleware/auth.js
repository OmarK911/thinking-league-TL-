import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'thinking-league-dev-secret';

/**
 * Signs a JWT for the given userId.
 */
export function signToken(userId) {
  return jwt.sign({ userId }, SECRET, { expiresIn: '7d' });
}

/**
 * Express middleware that verifies the Bearer token and attaches userId to req.
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
