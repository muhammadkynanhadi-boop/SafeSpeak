import { dbSuffix } from "@/i18n/routing";

/** Reads a per-language column such as title_en / title_id / title_zh, falling back to English. */
export function pick<T extends object>(row: T, field: string, locale: string): string {
  const record = row as Record<string, unknown>;
  const value = record[`${field}_${dbSuffix(locale)}`] ?? record[`${field}_en`];
  return typeof value === "string" ? value : "";
}

/** Reads { en, id, zh } objects used in content files. */
export function pickL10n(value: { en: string; id: string; zh: string }, locale: string): string {
  return value[dbSuffix(locale)] || value.en;
}

export function formatDate(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "Asia/Taipei" }).format(new Date(iso));
}

/**
 * Date and time to the second, with the time zone, e.g. "24 Desember 2026 pukul 14.30.12 WIB".
 * Pass the school's time zone (schoolTimeZone): the server itself runs in UTC.
 */
export function formatDateTime(iso: string, locale: string, timeZone: string): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
    timeZone,
    timeZoneName: "short",
  }).format(new Date(iso));
}
