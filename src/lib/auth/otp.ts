// One-time sign-in codes sent by email.
// Kept on globalThis so dev hot-reloads don't wipe pending codes.
import { randomInt } from "crypto";

// (Single server instance only — move to the database/Redis if you scale out.)

interface OtpEntry {
  code: string;
  expiresAt: number;
  attempts: number;
  sentAt: number;
}

const OTP_TTL_SECONDS = 10 * 60;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000;

const g = globalThis as unknown as { __otpStore?: Map<string, OtpEntry> };
const otpStore: Map<string, OtpEntry> = g.__otpStore ?? (g.__otpStore = new Map());

const norm = (email: string) => email.toLowerCase().trim();

export function generateOtp(): string {
  return String(randomInt(100000, 1000000));
}

/** Seconds until a new code may be sent to this email (0 = now). */
export function otpCooldownSeconds(email: string): number {
  const entry = otpStore.get(norm(email));
  if (!entry) return 0;
  const wait = entry.sentAt + RESEND_COOLDOWN_MS - Date.now();
  return wait > 0 ? Math.ceil(wait / 1000) : 0;
}

export function saveOtp(email: string, code: string, ttlSeconds = OTP_TTL_SECONDS): void {
  const now = Date.now();
  otpStore.set(norm(email), { code, expiresAt: now + ttlSeconds * 1000, attempts: 0, sentAt: now });
}

export function verifyOtp(email: string, code: string): boolean {
  const key = norm(email);
  const entry = otpStore.get(key);
  if (!entry) return false;

  if (Date.now() > entry.expiresAt || entry.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(key);
    return false;
  }

  if (entry.code === String(code).trim()) {
    otpStore.delete(key);
    return true;
  }
  entry.attempts += 1;
  return false;
}
