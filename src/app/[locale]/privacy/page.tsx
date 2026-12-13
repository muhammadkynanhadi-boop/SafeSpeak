import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { site } from "@/config/site";
import { PageHeader } from "@/components/PageHeader";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "privacy" });
  return { title: t("title") };
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const list = (key: string) =>
    (t.raw(key) as string[]).map((item) =>
      item.replace("{months}", String(site.noteRetentionMonths)).replace("{min}", String(site.minimumGroupSize)),
    );

  return (
    <div className="container-prose">
      <PageHeader title={t("title")} lead={t("lead")} />
      <div className="prose-safe">
        <h2>{t("storedTitle")}</h2>
        <ul>
          {list("storedItems").map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>

        <h2>{t("notStoredTitle")}</h2>
        <ul>
          {list("notStoredItems").map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>

        <h2>{t("rateTitle")}</h2>
        <p>{t("rateBody")}</p>

        <h2>{t("whoTitle")}</h2>
        <p>{t("whoBody", { min: site.minimumGroupSize })}</p>

        <section className="callout callout-warn my-8">
          <h2 className="!mt-0">{t("limitsTitle")}</h2>
          <ul>
            {list("limitsItems").map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </section>

        <h2>{t("deviceTitle")}</h2>
        <p>{t("deviceBody")}</p>
        <p>{t("languageBody")}</p>
      </div>
    </div>
  );
}
