
import { Router } from "express";
import { z } from "zod";

import { env } from "../config/env.js";
import { authenticateToken } from "../middleware/auth.middleware.js";
import { loginRateLimiter } from "../middleware/rate-limiters.js";
import { findUserByUsername, verifyPassword } from "../repositories/users.repository.js";
import { generateToken } from "../security/jwt.js";

const router = Router();

const loginRequestSchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: z.string().min(1).max(200),
}).strict();

router.post("/auth/login", loginRateLimiter, async (req, res) => {
  const input = loginRequestSchema.safeParse(req.body);
  if (!input.success) {
    return res.status(400).json({
      error: "INVALID_REQUEST",
      message: "Username and password are required.",
    });
  }

  const user = findUserByUsername(input.data.username);
  if (!user || !(await verifyPassword(input.data.password, user.passwordHash))) {
    return res.status(401).json({
      error: "INVALID_CREDENTIALS",
      message: "Invalid username or password.",
    });
  }

  return res.status(200).json({
    token: generateToken({ userId: user.id, role: user.role }),
    tokenType: "Bearer",
    expiresIn: env.JWT_EXPIRES_IN,
    user: { id: user.id, username: user.username, role: user.role },
  });
}); 

router.get("/me", authenticateToken, (req, res) => {
  return res.status(200).json({
    message: "Authentication successful",
    user: req.user,
  });
});

export default router;
