// Lightweight in-memory sliding-window rate limiter (zero extra dependencies)
export const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 30, message }) => {
  const hits = new Map();

  // Periodically clear stale IP buckets
  setInterval(() => {
    const now = Date.now();
    for (const [key, timestamps] of hits.entries()) {
      const fresh = timestamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) hits.delete(key);
      else hits.set(key, fresh);
    }
  }, windowMs).unref();

  return (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < windowMs);

    if (recent.length >= max) {
      return res.status(429).json({
        error: message || 'Too many requests. Please wait a few minutes and try again.',
      });
    }

    recent.push(now);
    hits.set(ip, recent);
    next();
  };
};
