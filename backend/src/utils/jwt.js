import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'auth_token';

const DURATION_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

const parseExpiresInMs = (expiresIn = '7d') => {
  const match = /^(\d+)([smhd])$/.exec(String(expiresIn).trim());
  if (!match) return 7 * DURATION_MS.d;
  return Number(match[1]) * DURATION_MS[match[2]];
};

export const signAuthToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must be set in backend/.env and be at least 32 characters long.');
  }

  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
    },
    secret,
    {
      expiresIn,
      issuer: 'authvault',
    }
  );
};

export const verifyAuthToken = (token) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is missing in environment configuration.');
  }
  return jwt.verify(token, secret, { issuer: 'authvault' });
};

export const setAuthCookie = (res, token) => {
  const isProd = process.env.NODE_ENV === 'production';
  const maxAge = parseExpiresInMs(process.env.JWT_EXPIRES_IN || '7d');

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    maxAge,
    path: '/',
  });
};

export const clearAuthCookie = (res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
  });
};
