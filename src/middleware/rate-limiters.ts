import { rateLimit } from "express-rate-limit";

const MINUTE_MS = 60 * 1000;
const LIMITS = {
  login: { windowMs: 15 * MINUTE_MS, requests: 10 },
  chatByIp: { windowMs: MINUTE_MS, requests: 30 },
  chatByUser: { windowMs: MINUTE_MS, requests: 20 },
};

export const loginRateLimiter = rateLimit({
  windowMs: LIMITS.login.windowMs,
  limit: LIMITS.login.requests,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "RATE_LIMIT_EXCEEDED",
    message: "Too many login attempts.",
  },
});

export const chatIpRateLimiter = rateLimit({
  windowMs: LIMITS.chatByIp.windowMs,
  limit: LIMITS.chatByIp.requests,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "RATE_LIMIT_EXCEEDED",
    message: "Too many chat requests. Please try again later.",
  },
});

export const chatUserRateLimiter = rateLimit({
  windowMs: LIMITS.chatByUser.windowMs,
  limit: LIMITS.chatByUser.requests,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.userId ?? "unauthenticated",
  message: {
    error: "RATE_LIMIT_EXCEEDED",
    message: "Too many chat requests. Please try again later.",
  },
});
