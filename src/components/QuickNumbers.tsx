import { useLocale, useTranslations } from "next-intl";
import type { Contact } from "@/content/contacts";
import { pick } from "@/lib/localize";
import { PhoneIcon } from "./icons";

/** Compact list of the most important numbers, for urgent moments inside other pages. */
export function QuickNumbers({ contacts }: { contacts: Contact[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const withPhone = contacts.filter((c) => c.phone);

  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
      {withPhone.map((c) => {
        const dial = (c.dial ?? c.phone ?? "").replace(/[^\d+,#]/g, "");
        return (
          <li key={c.id}>
            <a
              href={`tel:${dial}`}
              className="flex min-h-14 items-center gap-3 rounded-xl border-2 border-border-strong bg-surface px-4 py-2 text-text no-underline hover:bg-surface-2"
            >
              <PhoneIcon className="flex-none text-brand" />
              <span className="flex flex-col">
                <span className="font-heading text-xl font-bold" dir="ltr">
                  {c.phone}
                </span>
                <span className="text-base text-muted">
                  {t(`help.${c.country}`)} · {pick(c, "title", locale)}
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
