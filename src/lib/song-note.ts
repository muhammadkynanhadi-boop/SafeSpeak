import { site } from "@/config/site";

/**
 * Checks the short note left with a song. Used in the browser (instant message) and again on
 * the server (the real check). Unlike report notes, which are redacted, these notes become
 * public, so anything that could point to a person is refused instead of removed.
 */

export type SongNoteError = "empty" | "tooLong" | "contact";

// Same families as src/lib/redact.ts: links, bare links, emails, @handles, phone and long numbers.
const CONTACT_PATTERNS: RegExp[] = [
  /\b(?:https?:\/\/|www\.)\S+/i,
  /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|id|tw|me|io|gg|co|app|ly|link|xyz|site)(?:\/\S*)?\b/i,
  /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i,
  /(^|[^\w@])@[\p{L}\p{N}_.]{2,}/u,
  // "IG: name", "ig name", "line: abc", "wa 0812..." style handles.
  /\b(?:ig|insta|instagram|tiktok|tt|line|wa|whatsapp|discord|dc|snap|telegram|tele|twitter|x)\s*[:：]\s*\S+/i,
];

/** Phone-like: at least 8 digits, allowing spaces, dots, dashes and brackets between them. */
function hasPhoneNumber(text: string): boolean {
  const runs = text.match(/\+?\(?\d[\d\s().-]{6,}\d/g) ?? [];
  return runs.some((run) => run.replace(/\D/g, "").length >= 8) || /\d{6,}/.test(text);
}

export function normalizeSongNote(input: string): string {
  return input.normalize("NFKC").replace(/\s+/g, " ").trim();
}

export function songNoteError(input: string): SongNoteError | undefined {
  const text = normalizeSongNote(input);
  if (!text) return "empty";
  if ([...text].length > site.songNoteMaxLength) return "tooLong";
  if (CONTACT_PATTERNS.some((re) => re.test(text)) || hasPhoneNumber(text)) return "contact";
  return undefined;
}
