import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";
import type { UserRole } from "../repositories/users.repository.js";

export type { UserRole } from "../repositories/users.repository.js";

export interface AuthenticatedUser {
  userId: string;
  role: UserRole;
}

export function generateToken(user: AuthenticatedUser): string {
  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  };

  return jwt.sign(
    {
      role: user.role
    },
    env.JWT_SECRET,
    {
      ...options,
      subject: user.userId,
    },
  );
}
