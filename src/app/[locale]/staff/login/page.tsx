import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { PageHeader } from "@/components/PageHeader";
import { LoginForm } from "@/components/staff/LoginForm";
import { authConfigured, getStaff } from "@/lib/staff-auth";

export async function generateMetadata({ params }: PageProps<"/[locale]/staff/login">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "staff" });
  return { title: t("loginTitle") };
}

export default async function StaffLoginPage({ params }: PageProps<"/[locale]/staff/login">) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (await getStaff()) redirect({ href: "/staff", locale });
  const t = await getTranslations("staff");
  return (
    <>
      <PageHeader title={t("loginTitle")} lead={t("loginLead")} />
      {authConfigured() ? <LoginForm /> : <p className="callout callout-info max-w-xl">{t("notConnected")}</p>}
    </>
  );
}
