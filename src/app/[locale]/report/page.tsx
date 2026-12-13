import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getContacts, getZones } from "@/lib/data";
import { pick } from "@/lib/localize";
import { PageHeader } from "@/components/PageHeader";
import { QuickNumbers } from "@/components/QuickNumbers";
import { ReportForm } from "@/components/report/ReportForm";

export async function generateMetadata({ params }: PageProps<"/[locale]/report">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "report" });
  return { title: t("title") };
}

export default async function ReportPage({ params }: PageProps<"/[locale]/report">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("report");
  const [zones, contacts] = await Promise.all([getZones(), getContacts()]);

  // Put the visitor's likely country first.
  const country = locale === "id" ? "ID" : "TW";
  const byCountry = (a: { country: string }, b: { country: string }) =>
    Number(b.country === country) - Number(a.country === country);

  const urgent = contacts
    .filter((c) => c.kind === "emergency" || ["id-sapa-129", "tw-113"].includes(c.id))
    .sort(byCountry);

  return (
    <div className="container-page">
      <PageHeader title={t("title")} lead={t("lead")} />
      <ReportForm
        zones={zones.map((z) => ({ id: z.id, name: pick(z, "name", locale) }))}
        urgentNumbers={<QuickNumbers contacts={urgent} />}
      />
    </div>
  );
}
