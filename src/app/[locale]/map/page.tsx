import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { site } from "@/config/site";
import { getPublicStats, getZones } from "@/lib/data";
import { pick, pickL10n } from "@/lib/localize";
import { Link } from "@/i18n/navigation";
import { defaultSchoolFor, getSchool, schools } from "@/content/schools";
import { ChannelChart } from "@/components/ChannelChart";
import { Heatmap } from "@/components/Heatmap";
import { ZoneRanking } from "@/components/ZoneRanking";
import { PageHeader } from "@/components/PageHeader";
import { ShieldIcon } from "@/components/icons";

export async function generateMetadata({ params }: PageProps<"/[locale]/map">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "map" });
  return { title: t("title") };
}

export default async function MapPage({ params, searchParams }: PageProps<"/[locale]/map">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("map");
  const requested = (await searchParams).school;
  const school = (typeof requested === "string" && getSchool(requested)) || defaultSchoolFor(locale);
  const [zones, stats] = await Promise.all([getZones(), getPublicStats(school.id)]);
  const names = Object.fromEntries(zones.map((z) => [z.id, pick(z, "name", locale)]));

  return (
    <div className="container-page">
      <PageHeader title={t("title")} lead={t("lead")} />

      <p className="callout callout-info flex gap-3">
        <ShieldIcon className="mt-1 flex-none text-brand" />
        <span>{t("privacyNote", { min: site.minimumGroupSize })}</span>
      </p>
      {!stats.connected && <p className="mt-4 text-muted">{t("notConnected")}</p>}

      <nav aria-label={t("schoolPicker")} className="mt-8 flex flex-wrap gap-2 border-b-2 border-border">
        {schools.map((s) => {
          const current = s.id === school.id;
          return (
            <Link
              key={s.id}
              href={{ pathname: "/map", query: { school: s.id } }}
              aria-current={current ? "page" : undefined}
              className={`-mb-0.5 inline-flex min-h-12 items-center rounded-t-lg border-b-4 px-5 py-2 text-lg font-bold no-underline ${
                current ? "border-brand text-brand" : "border-transparent text-muted hover:text-text"
              }`}
            >
              {pickL10n(s.name, locale)}
            </Link>
          );
        })}
      </nav>

      <section aria-labelledby="ranking-title" className="mt-8">
        <h2 id="ranking-title" className="text-2xl font-bold">
          {t("rankingTitle")}
        </h2>
        <p className="mt-1 mb-4 text-muted">{t("rankingLead")}</p>
        <div className="card">
          <ZoneRanking ranking={stats.ranking} names={names} />
        </div>
      </section>

      <section aria-labelledby="heat-title" className="mt-12">
        <h2 id="heat-title" className="mb-4 text-2xl font-bold">
          {t("heatTitle")}
        </h2>
        <Heatmap zones={zones.map((z) => ({ id: z.id, name: names[z.id] }))} cells={stats.heat} />
      </section>

      <section aria-labelledby="channel-title" className="mt-12">
        <h2 id="channel-title" className="mb-4 text-2xl font-bold">
          {t("channelTitle")}
        </h2>
        <div className="card">
          <ChannelChart bars={stats.channels} />
        </div>
      </section>
    </div>
  );
}
