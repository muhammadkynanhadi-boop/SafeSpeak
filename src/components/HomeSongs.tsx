import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getWallSongs } from "@/lib/songs";
import { ArrowRightIcon } from "./icons";
import { SongsPromo } from "./SongsPromo";
import { HomeSongsStrip } from "./HomeSongsStrip";
import "./home-songs.css";

/** Songs handed to the strip, so it can pick the ones that fit what the visitor plays. */
const STRIP_POOL = 40;

/**
 * The Songs entry on the home page: a slow strip of real covers with their notes, plus the
 * "Open Songs" button. Nothing plays here; every part of it just opens the Songs page.
 * It sits below the report sections, so reporting stays the main action on the page.
 * If Apple can't be reached, it falls back to the plain card.
 */
export async function HomeSongs({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "songs.promo" });
  const songs = (await getWallSongs(locale).catch(() => [])).slice(0, STRIP_POOL);
  if (songs.length < 6) return <SongsPromo />;

  return (
    <section aria-labelledby="home-songs-title" className="home-songs">
      <div className="home-songs-head">
        <div>
          <h2 id="home-songs-title" className="text-2xl font-bold lg:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-1 text-lg text-muted">{t("body")}</p>
        </div>
        <Link href="/songs" className="btn btn-soft flex-none">
          {t("button")}
          <ArrowRightIcon />
        </Link>
      </div>
      <HomeSongsStrip songs={songs} />
      <p className="home-songs-credit">{t("credit")}</p>
    </section>
  );
}
