import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { site } from "@/config/site";
import { getContacts } from "@/lib/data";
import { ContactCard } from "@/components/ContactCard";
import { HelpContacts, countryForLocale } from "@/components/HelpContacts";
import { PageHeader } from "@/components/PageHeader";

export async function generateMetadata({ params }: PageProps<"/[locale]/help">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "help" });
  return { title: t("title") };
}

export default async function HelpPage({ params }: PageProps<"/[locale]/help">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("help");
  const contacts = await getContacts();
  const campus = contacts.filter((c) => c.kind === "campus");

  return (
    <div className="container-page">
      <PageHeader title={t("title")} lead={t("lead")} />

      <HelpContacts contacts={contacts} initialCountry={countryForLocale(locale)} />

      <section aria-labelledby="campus" className="mt-12">
        <h2 id="campus" className="text-2xl font-bold">
          {t("campus")}
        </h2>
        <p className="mt-1 text-muted">{t("campusLead", { campus: site.campusName })}</p>
        {campus.length === 0 ? (
          <p className="mt-4">{t("noContacts")}</p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {campus.map((c) => (
              <ContactCard key={c.id} contact={c} />
            ))}
          </ul>
        )}
      </section>

      <section className="callout callout-info mt-12">
        <h2 className="text-xl font-bold">{t("afterTitle")}</h2>
        <p className="mt-1">{t("afterBody")}</p>
        <Link href="/report" className="btn btn-primary mt-4">
          {t("afterButton")}
        </Link>
      </section>
    </div>
  );
}
