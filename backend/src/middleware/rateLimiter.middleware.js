import rateLimit from 'express-rate-limit';

// Slows down brute-force attempts against login/signup without affecting normal browsing.
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in a few minutes.' },
});
