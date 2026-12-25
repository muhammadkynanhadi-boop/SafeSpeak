import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowRightIcon } from "./icons";

/**
 * A quiet way into the Songs page, shown at the end of the follow-up code screens
 * (after sending a report, and after checking one). It never replaces the report actions.
 */
export function SongsPromo() {
  const t = useTranslations("songs.promo");
  return (
    <section aria-labelledby="songs-promo-title" className="card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 id="songs-promo-title" className="text-xl font-bold">
          {t("title")}
        </h2>
        <p className="mt-1 text-muted">{t("body")}</p>
      </div>
      <Link href="/songs" className="btn btn-soft flex-none">
        {t("button")}
        <ArrowRightIcon />
      </Link>
    </section>
  );
}
