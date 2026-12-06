import { Router } from "express";
import { authenticateToken } from "../middleware/auth.middleware.js";
import {
  chatIpRateLimiter,
  chatUserRateLimiter,
} from "../middleware/rate-limiters.js";
import { chatController } from "../controllers/chat.controller.js";

const router = Router();
router.post(
  "/chat",
  chatIpRateLimiter,
  authenticateToken,
  chatUserRateLimiter,
  chatController
);

export default router;
