import { useLocale, useTranslations } from "next-intl";
import type { Contact } from "@/content/contacts";
import { formatDate, pick } from "@/lib/localize";
import { CopyButton } from "./CopyButton";
import { ExternalIcon, PhoneIcon } from "./icons";

export function ContactCard({ contact, headingLevel = 3 }: { contact: Contact; headingLevel?: 3 | 4 }) {
  const t = useTranslations("common");
  const locale = useLocale();
  const title = pick(contact, "title", locale);
  const note = pick(contact, "note", locale);
  const Heading = headingLevel === 3 ? "h3" : "h4";
  const dial = (contact.dial ?? contact.phone ?? "").replace(/[^\d+,#]/g, "");
  const emergency = contact.kind === "emergency";

  return (
    <li className={`card flex flex-col gap-3 ${emergency ? "border-2 border-danger" : ""}`}>
      <div>
        <Heading className="text-lg font-bold">{title}</Heading>
        {note && <p className="mt-1 text-muted">{note}</p>}
      </div>

      {contact.phone && (
        <p className="font-heading text-3xl font-bold tracking-wide" dir="ltr">
          {contact.phone}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {contact.phone && (
          <>
            <a href={`tel:${dial}`} className={`btn btn-sm ${emergency ? "btn-danger" : "btn-primary"}`}>
              <PhoneIcon />
              {t("call", { number: contact.phone })}
            </a>
            <CopyButton value={contact.phone} ariaLabel={t("copyNumber", { number: contact.phone })} />
          </>
        )}
        {contact.url && (
          <a href={contact.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
            <ExternalIcon />
            {t("openLink")}
            <span className="sr-only"> {t("opensNewTab")}</span>
          </a>
        )}
      </div>

      <p className="text-base text-muted">
        {contact.verified_at ? t("lastChecked", { date: formatDate(contact.verified_at, locale) }) : t("notChecked")}
        {". "}
        {t("verifyNote")}
      </p>
    </li>
  );
}
