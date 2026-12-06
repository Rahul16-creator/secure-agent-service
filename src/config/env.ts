import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

  PORT: z.coerce.number().int().positive().default(3000),

  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_ISSUER: z.string().default("secure-agent-service"),
  JWT_AUDIENCE: z.string().default("secure-agent-api"),
  JWT_EXPIRES_IN: z.string().default("1h"),

  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),

  GROQ_API_KEY: z.string().default(""),
  GROQ_MODEL: z.string().default("openai/gpt-oss-20b"),
});

export const env = envSchema.parse(process.env);
