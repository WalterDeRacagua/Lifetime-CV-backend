import rateLimit, { RateLimitRequestHandler } from 'express-rate-limit';

const limiter = (minutes: number, limit: number): RateLimitRequestHandler =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { status: 'error', message: 'Too many requests, try again later' },
  });

export const apiLimiter = limiter(15, 600);
export const loginLimiter = limiter(15, 10);
export const contactLimiter = limiter(60, 5);
