"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export const navItems = [
  { href: "/report", key: "report" },
  { href: "/status", key: "status" },
  { href: "/help", key: "help" },
  { href: "/guide", key: "guide" },
  { href: "/songs", key: "songs" },
  { href: "/map", key: "map" },
  { href: "/data", key: "data" },
  { href: "/privacy", key: "privacy" },
] as const;

export function NavLinks({ layout }: { layout: "row" | "column" }) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <ul className={layout === "row" ? "flex flex-nowrap gap-0.5" : "flex flex-col gap-1"}>
      {navItems.map((item) => {
        const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-full py-2 font-semibold whitespace-nowrap text-text no-underline hover:bg-surface-2 aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand aria-[current=page]:underline aria-[current=page]:decoration-2 ${
                layout === "row" ? "px-2.5 text-[0.9375rem]" : "px-3 text-base"
              }`}
            >
              {t(item.key)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
