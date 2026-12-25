import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getWallSongs } from "@/lib/songs";
import { artworkAt } from "@/lib/song-types";
import { ArrowRightIcon } from "./icons";
import { SongsPromo } from "./SongsPromo";
import "./home-songs.css";

/** How many covers the home page strip shows. */
const STRIP_SONGS = 14;

/**
 * The Songs entry on the home page: a slow strip of real covers with their notes, plus the
 * "Open Songs" button. Nothing plays here; every part of it just opens the Songs page.
 * It sits below the report sections, so reporting stays the main action on the page.
 * If Apple can't be reached, it falls back to the plain card.
 */
export async function HomeSongs({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "songs.promo" });
  const songs = (await getWallSongs(locale).catch(() => [])).slice(0, STRIP_SONGS);
  if (songs.length < 6) return <SongsPromo />;

  // Drawn twice so the strip can loop without a gap; the copy is hidden from screen readers.
  const strip = (copy: boolean) => (
    <ul className="home-songs-row" aria-hidden={copy || undefined}>
      {songs.map((s) => (
        <li key={s.id} className="home-songs-item">
          {/* eslint-disable-next-line @next/next/no-img-element -- loaded straight from Apple, never stored or proxied */}
          <img
            src={artworkAt(s.artwork, 400)}
            alt=""
            className="home-songs-cover"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            draggable={false}
          />
          <p className="home-songs-note">{s.note}</p>
          <p className="sr-only">
            {s.title} · {s.artist}
          </p>
        </li>
      ))}
    </ul>
  );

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
      {/* The whole strip is a second way in; the button above is the one keyboards and screen readers use. */}
      <Link href="/songs" tabIndex={-1} aria-hidden="true" className="home-songs-strip">
        <div className="home-songs-track">
          {strip(false)}
          {strip(true)}
        </div>
      </Link>
      <p className="home-songs-credit">{t("credit")}</p>
    </section>
  );
}
