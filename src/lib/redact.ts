/**
 * Simple redaction for free-text notes, run on the server before a note is encrypted
 * and stored. It is a safety net, not a guarantee: the form also asks people not to
 * write names. Tokens are in English because only staff see notes.
 */

const URL_RE = /\b(?:https?:\/\/|www\.)\S+/gi;
// Bare links like instagram.com/someone or t.me/someone.
const BARE_LINK_RE = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|id|tw|me|io|gg|co|app|ly)\/\S+/gi;
const EMAIL_RE = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
// @username handles (not emails, which are handled first).
const HANDLE_RE = /(^|[^\w@])@[\p{L}\p{N}_.]{2,}/gu;
// Phone-like: optional +, then digits with spaces, dots, dashes or brackets, at least 8 digits in total.
const PHONE_RE = /\+?\(?\d[\d\s().-]{6,}\d/g;
// Any remaining run of 6 or more digits (student numbers, ID card numbers, account numbers).
const LONG_DIGITS_RE = /\d{6,}/g;

export const REDACTED = {
  link: "[link removed]",
  email: "[email removed]",
  username: "[username removed]",
  number: "[number removed]",
} as const;

export function redact(input: string): string {
  let text = input.normalize("NFKC");
  text = text.replace(URL_RE, REDACTED.link);
  text = text.replace(BARE_LINK_RE, REDACTED.link);
  text = text.replace(EMAIL_RE, REDACTED.email);
  text = text.replace(HANDLE_RE, (_m, before: string) => `${before}${REDACTED.username}`);
  text = text.replace(PHONE_RE, (match) => {
    const digits = match.replace(/\D/g, "");
    return digits.length >= 8 ? REDACTED.number : match;
  });
  text = text.replace(LONG_DIGITS_RE, REDACTED.number);
  return text;
}
