import crypto from "crypto";

export async function hashPassword(plainText: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(plainText, salt, 1000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

export async function comparePassword(plainText: string, storedHash: string): Promise<boolean> {
  if (!storedHash) return false;
  const parts = storedHash.split(":");
  if (parts.length !== 2) {
    // Not a real hash (e.g. auto-created guest account) — never allow password login
    return false;
  }
  const [salt, hash] = parts;
  const verifyHash = crypto.pbkdf2Sync(plainText, salt, 1000, 64, "sha512").toString("hex");
  return hash === verifyHash;
}

