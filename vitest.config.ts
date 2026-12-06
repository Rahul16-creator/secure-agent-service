import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    env: {
      NODE_ENV: "test",
      JWT_SECRET: "test-secret-for-vitest-at-least-32-characters",
      JWT_ISSUER: "secure-agent-service",
      JWT_AUDIENCE: "secure-agent-api",
      GROQ_API_KEY: "fake-key-for-tests",
    },
  },
});
