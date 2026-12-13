import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AlertIcon } from "@/components/icons";
import { PageHeader } from "@/components/PageHeader";

export async function generateMetadata({ params }: PageProps<"/[locale]/guide">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "guide" });
  return { title: t("title") };
}

export default async function GuidePage({ params }: PageProps<"/[locale]/guide">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("guide");
  const urgent = t.raw("urgentItems") as string[];
  const you = t.raw("youItems") as string[];
  const see = t.raw("seeItems") as string[];

  return (
    <div className="container-prose">
      <PageHeader title={t("title")} lead={t("lead")} />

      <section className="callout callout-danger" aria-labelledby="urgent">
        <h2 id="urgent" className="flex items-center gap-2 text-2xl font-bold">
          <AlertIcon className="flex-none text-danger" size={26} />
          {t("urgentTitle")}
        </h2>
        <p className="mt-2">{t("urgentIntro")}</p>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          {urgent.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Link href="/help" className="btn btn-danger mt-4">
          {t("urgentLink")}
        </Link>
      </section>

      <div className="prose-safe">
        <h2>{t("youTitle")}</h2>
        <ol>
          {you.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>

        <h2>{t("seeTitle")}</h2>
        <ol>
          {see.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </div>

      <Link href="/report" className="btn btn-primary mt-4">
        {t("reportButton")}
      </Link>
    </div>
  );
}
