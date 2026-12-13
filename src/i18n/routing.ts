import { defineRouting } from "next-intl/routing";

export const locales = ["zh-TW", "id", "en"] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale: "zh-TW",
  // The language lives only in the URL (/en, /id, /zh-TW). No cookie is set,
  // and the Accept-Language header is not used, so "/" always opens zh-TW.
  localePrefix: "always",
  localeCookie: false,
  localeDetection: false,
});

/** Native names for the language switcher. */
export const localeNames: Record<Locale, string> = {
  "zh-TW": "繁體中文",
  id: "Bahasa Indonesia",
  en: "English",
};

/** Maps a UI locale to the column suffix used in the database (name_en, name_id, name_zh). */
export function dbSuffix(locale: string): "en" | "id" | "zh" {
  if (locale === "id") return "id";
  if (locale === "zh-TW") return "zh";
  return "en";
}
