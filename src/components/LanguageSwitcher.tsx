"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { localeNames, locales } from "@/i18n/routing";
import { GlobeIcon } from "./icons";

const shortNames = { "zh-TW": "中文", id: "ID", en: "EN" } as const;

/** Plain links to the same page in another language. The choice lives only in the URL. */
export function LanguageSwitcher() {
  const t = useTranslations("nav");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <details className="relative">
      <summary className="btn btn-ghost btn-sm list-none cursor-pointer whitespace-nowrap [&::-webkit-details-marker]:hidden">
        <GlobeIcon />
        <span className="sr-only">{t("language")}: </span>
        {/* Short code on phones and beside the full menu on laptops; the full name where there is room. */}
        <span lang={current} className="sm:hidden xl:inline 2xl:hidden">
          {shortNames[current as keyof typeof shortNames]}
        </span>
        <span lang={current} className="hidden sm:inline xl:hidden 2xl:inline">
          {localeNames[current as keyof typeof localeNames]}
        </span>
      </summary>
      <ul className="absolute right-0 z-50 mt-2 min-w-48 rounded-xl border border-border-strong bg-surface p-1 shadow-lg">
        {locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname}
              locale={locale}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === current ? "true" : undefined}
              className="flex min-h-11 items-center rounded-lg px-3 py-2 text-text no-underline hover:bg-surface-2 aria-[current=true]:font-bold aria-[current=true]:text-brand"
            >
              {localeNames[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
