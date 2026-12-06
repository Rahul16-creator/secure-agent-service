import { createHash, randomBytes } from "node:crypto";

interface PendingConfirmation {
  userId: string;
  workspaceId: string;
  expiresAt: number;
}

const pending = new Map<string, PendingConfirmation>();
const TTL_MS = 5 * 60 * 1000;

export function createConfirmation(
  userId: string,
  workspaceId: string,
): { token: string; expiresInSeconds: number } {
  const token = randomBytes(32).toString("base64url");
  pending.set(hashToken(token), {
    userId,
    workspaceId,
    expiresAt: Date.now() + TTL_MS,
  });

  return { token, expiresInSeconds: TTL_MS / 1000 };
}

export function consumeConfirmation(
  token: string,
  userId: string,
  workspaceId: string,
): boolean {
  const key = hashToken(token);
  const confirmation = pending.get(key);
  if (!confirmation) return false;

  pending.delete(key);
  return confirmation.expiresAt >= Date.now() &&
    confirmation.userId === userId &&
    confirmation.workspaceId === workspaceId;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
