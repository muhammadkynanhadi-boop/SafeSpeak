import "server-only";
import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from "node:crypto";

/**
 * Keys derived from one server secret (SAFESPEAK_SECRET, at least 32 random characters).
 * Changing the secret makes existing notes unreadable and existing follow-up codes invalid.
 */
function key(purpose: "note-encryption" | "code-hash" | "rate-limit"): Buffer {
  const secret = process.env.SAFESPEAK_SECRET;
  if (!secret || secret.length < 32) throw new Error("SAFESPEAK_SECRET is missing or shorter than 32 characters");
  return Buffer.from(hkdfSync("sha256", secret, "safespeak", purpose, 32));
}

export function hasSecret(): boolean {
  return (process.env.SAFESPEAK_SECRET?.length ?? 0) >= 32;
}

/** AES-256-GCM. Output: base64 of iv (12 bytes) | tag (16 bytes) | ciphertext. */
export function encryptNote(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key("note-encryption"), iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
}

/** Follow-up codes are stored only as this keyed hash. */
export function hashCode(code: string): string {
  return createHmac("sha256", key("code-hash")).update(code.trim().toLowerCase()).digest("hex");
}

export function decryptNote(stored: string): string {
  const raw = Buffer.from(stored, "base64");
  const decipher = createDecipheriv("aes-256-gcm", key("note-encryption"), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
}

/**
 * Rate-limit key for one connection in the current hour. The address never leaves
 * the server and the key cannot be turned back into it; it changes every hour.
 */
export function rateKey(connection: string): string {
  const hour = new Date().toISOString().slice(0, 13);
  return createHmac("sha256", key("rate-limit")).update(`${hour}|${connection}`).digest("hex");
}
