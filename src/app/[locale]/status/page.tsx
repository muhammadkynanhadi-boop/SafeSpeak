import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/PageHeader";
import { StatusForm } from "@/components/StatusForm";

export async function generateMetadata({ params }: PageProps<"/[locale]/status">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "status" });
  return { title: t("title") };
}

export default async function StatusPage({ params }: PageProps<"/[locale]/status">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("status");
  return (
    <div className="container-page">
      <PageHeader title={t("title")} lead={t("lead")} />
      <StatusForm />
    </div>
  );
}
