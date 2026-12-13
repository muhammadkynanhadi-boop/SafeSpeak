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
