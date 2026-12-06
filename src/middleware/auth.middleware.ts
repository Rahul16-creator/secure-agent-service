import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { findUserById } from "../repositories/users.repository.js";

export function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Authentication required",
    });
  }

  const token = authorization.slice(7);

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
    });

    if (
      typeof payload === "string" ||
      typeof payload.sub !== "string" ||
      !["user", "admin"].includes(payload.role as string)
    ) {
      return res.status(401).json({
        error: "Invalid token",
      });
    }

    const user = findUserById(payload.sub);
    if (!user) return res.status(401).json({ error: "Invalid token" });
    req.user = { userId: user.id, username: user.username, role: user.role };

    next();
  } catch {
    return res.status(401).json({
      error: "Invalid or expired token",
    });
  }
}
