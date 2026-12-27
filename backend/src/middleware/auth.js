import User from '../models/User.js';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../utils/jwt.js';

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }

  if (req.cookies?.[AUTH_COOKIE_NAME]) {
    return req.cookies[AUTH_COOKIE_NAME];
  }

  return null;
};

export const protect = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication required. Please sign in.' });
    }

    let decoded;
    try {
      decoded = verifyAuthToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Session expired. Please sign in again.' });
      }
      return res.status(401).json({ error: 'Invalid authentication token.' });
    }

    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ error: 'The account for this session no longer exists.' });
    }

    if (user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        error: 'Password was recently changed. Please sign in again.',
      });
    }

    req.user = user;
    req.auth = {
      issuedAt: new Date(decoded.iat * 1000).toISOString(),
      expiresAt: new Date(decoded.exp * 1000).toISOString(),
      issuer: decoded.iss || 'authvault',
      source: req.headers.authorization?.startsWith('Bearer ') ? 'bearer' : 'cookie',
    };
    next();
  } catch (error) {
    next(error);
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      error: 'You do not have permission to perform this action.',
    });
  }
  next();
};
