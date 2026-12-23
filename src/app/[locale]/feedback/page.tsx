import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FeedbackForm } from "@/components/FeedbackForm";
import { PageHeader } from "@/components/PageHeader";
import { ShieldIcon } from "@/components/icons";

export async function generateMetadata({ params }: PageProps<"/[locale]/feedback">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "feedback" });
  return { title: t("title") };
}

export default async function FeedbackPage({ params }: PageProps<"/[locale]/feedback">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("feedback");

  return (
    <div className="container-page">
      <PageHeader title={t("title")} lead={t("lead")} />
      <p className="callout callout-info mb-8 flex max-w-3xl gap-3">
        <ShieldIcon className="mt-1 flex-none text-brand" />
        <span>{t("anonymous")}</span>
      </p>
      <div className="max-w-3xl">
        <FeedbackForm source="page" title={t("formTitle")} />
      </div>
    </div>
  );
}
