import { useTranslations } from "next-intl";
import type { Contact, Country } from "@/content/contacts";
import { ContactCard } from "./ContactCard";
import { CountryTabs } from "./CountryTabs";

/** Emergency and support contacts in country tabs. Used on the help page and after urgent reports. */
export function HelpContacts({
  contacts,
  initialCountry,
  headingLevel = 2,
}: {
  contacts: Contact[];
  initialCountry: Country;
  headingLevel?: 2 | 3;
}) {
  const t = useTranslations("help");
  const H = headingLevel === 2 ? "h2" : "h3";
  const cardLevel = headingLevel === 2 ? 3 : 4;

  const panel = (country: Country) => {
    const emergency = contacts.filter((c) => c.country === country && c.kind === "emergency");
    const support = contacts.filter((c) => c.country === country && c.kind === "support");
    return (
      <div className="flex flex-col gap-8">
        {emergency.length > 0 && (
          <section>
            <H className="mb-3 text-2xl font-bold">{t("emergency")}</H>
            <ul className="grid gap-4 sm:grid-cols-2">
              {emergency.map((c) => (
                <ContactCard key={c.id} contact={c} headingLevel={cardLevel} />
              ))}
            </ul>
          </section>
        )}
        {support.length > 0 && (
          <section>
            <H className="mb-3 text-2xl font-bold">{t("support")}</H>
            <ul className="grid gap-4 sm:grid-cols-2">
              {support.map((c) => (
                <ContactCard key={c.id} contact={c} headingLevel={cardLevel} />
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  };

  return (
    <CountryTabs
      label={t("countries")}
      initial={initialCountry}
      tabs={[
        { id: "ID", label: t("ID"), panel: panel("ID") },
        { id: "TW", label: t("TW"), panel: panel("TW") },
      ]}
    />
  );
}

export function countryForLocale(locale: string): Country {
  return locale === "id" ? "ID" : locale === "zh-TW" ? "TW" : "ID";
}
