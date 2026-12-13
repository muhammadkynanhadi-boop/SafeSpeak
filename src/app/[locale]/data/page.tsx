import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { studies } from "@/content/research";
import { pickL10n } from "@/lib/localize";
import { PageHeader } from "@/components/PageHeader";
import { ExternalIcon } from "@/components/icons";

export async function generateMetadata({ params }: PageProps<"/[locale]/data">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "data" });
  return { title: t("title") };
}

export default async function DataPage({ params }: PageProps<"/[locale]/data">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("data");
  const tc = await getTranslations("common");
  const translated = locale !== "en";

  return (
    <div className="container-page">
      <PageHeader title={t("title")} lead={t("lead")} />

      <p className="callout callout-warn max-w-3xl font-bold">{t("comparability")}</p>

      {(["ID", "TW"] as const).map((country) => (
        <section key={country} aria-labelledby={`c-${country}`} className="mt-10">
          <h2 id={`c-${country}`} className="text-3xl font-bold">
            {t(country)}
          </h2>
          <ul className="mt-4 grid gap-5 lg:grid-cols-2">
            {studies
              .filter((s) => s.country === country)
              .map((s) => (
                <li key={s.id} className="card flex flex-col">
                  <p className="font-heading text-xl font-bold leading-snug">{pickL10n(s.statement, locale)}</p>
                  {translated && (
                    <details className="mt-2 text-base">
                      <summary className="inline-flex min-h-11 cursor-pointer items-center text-brand underline">{t("original")}</summary>
                      <p lang="en" className="mt-1">
                        {s.statement.en}
                      </p>
                      <p className="mt-1 text-muted">{t("translationNote")}</p>
                    </details>
                  )}
                  <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-base">
                    <dt className="font-bold">{t("who")}</dt>
                    <dd>{pickL10n(s.who, locale)}</dd>
                    <dt className="font-bold">{t("where")}</dt>
                    <dd>{pickL10n(s.where, locale)}</dd>
                    <dt className="font-bold">{t("when")}</dt>
                    <dd>{pickL10n(s.when, locale)}</dd>
                    <dt className="font-bold">{t("sample")}</dt>
                    <dd>{s.sample === "not_stated" ? t("notStated") : pickL10n(s.sample, locale)}</dd>
                  </dl>
                  <p className="mt-4 border-t border-border pt-3 text-base">
                    <span className="font-bold">{t("source")}: </span>
                    <cite className="not-italic">{s.citation}</cite>
                    {s.url && (
                      <>
                        {" "}
                        <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 break-all">
                          {s.url.replace("https://", "")}
                          <ExternalIcon size={16} />
                          <span className="sr-only">{tc("opensNewTab")}</span>
                        </a>
                      </>
                    )}
                  </p>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
