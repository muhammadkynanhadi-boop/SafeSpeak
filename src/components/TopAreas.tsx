import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { schools } from "@/content/schools";
import { getPublicStats, getZones } from "@/lib/data";
import { pick, pickL10n } from "@/lib/localize";
import { ArrowRightIcon } from "./icons";
import { ZoneRanking } from "./ZoneRanking";

/** The three most reported areas of each school, for the home page. Schools without enough reports are left out. */
export async function TopAreas({ locale }: { locale: string }) {
  const [zones, perSchool] = await Promise.all([getZones(), Promise.all(schools.map((s) => getPublicStats(s.id)))]);
  const withData = schools.map((school, i) => ({ school, stats: perSchool[i] })).filter((x) => x.stats.ranking.length > 0);
  if (withData.length === 0) return null;
  const t = await getTranslations("map");
  const names = Object.fromEntries(zones.map((z) => [z.id, pick(z, "name", locale)]));

  return (
    <section aria-labelledby="top-areas" className="container-page pb-12">
      <h2 id="top-areas" className="text-2xl font-bold">
        {t("rankingTitle")}
      </h2>
      <p className="mt-1 mb-5 text-muted">{t("rankingLead")}</p>
      <div className="grid gap-6 md:grid-cols-2">
        {withData.map(({ school, stats }) => (
          <div key={school.id} className="card">
            <h3 className="mb-4 text-xl font-bold">{pickL10n(school.name, locale)}</h3>
            <ZoneRanking ranking={stats.ranking} names={names} limit={3} />
            <Link href={{ pathname: "/map", query: { school: school.id } }} className="mt-5 inline-flex min-h-11 items-center gap-2 font-bold">
              {t("rankingMore")}
              <ArrowRightIcon size={18} />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
