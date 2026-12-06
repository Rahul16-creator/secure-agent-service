import bcrypt from "bcrypt";

const PASSWORD_HASH_ROUNDS = 10;
export type UserRole = "user" | "admin";
export interface UserRecord {
  id: string;
  username: string;
  passwordHash: string;
  role: UserRole;
}

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, PASSWORD_HASH_ROUNDS);
}

export async function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash).catch(() => false);
}

const users = new Map<string, UserRecord>();

export async function seedUsers(): Promise<void> {
  if (users.size > 0) return;

  users.set("rahul", {
    id: "USER-101",
    username: "rahul",
    passwordHash: await hashPassword("password123"),
    role: "user",
  });
  users.set("admin", {
    id: "USER-102",
    username: "admin",
    passwordHash: await hashPassword("admin123"),
    role: "admin",
  });
}
export function findUserByUsername(username: string): UserRecord | undefined {
  return users.get(username);
}

export function findUserById(id: string): UserRecord | undefined {
  return [...users.values()].find(user => user.id === id);
}
