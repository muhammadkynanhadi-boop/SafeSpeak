"use client";

import { useTranslations } from "next-intl";
import { artworkAt, type WallSong } from "@/lib/song-types";

/** Each copy of the loop holds at least this many cards, so a short list still fills the band. */
const MIN_PER_COPY = 8;

type Props = {
  /** Songs students left: approved ones, plus this visitor's own that are still waiting. Never team picks. */
  songs: WallSong[];
  paused: boolean;
  onOpen: (song: WallSong, from: HTMLElement) => void;
};

/** The band at the bottom of the Songs page: songs from students, sliding slowly past. */
export function SongTicker({ songs, paused, onOpen }: Props) {
  const t = useTranslations("songs.ticker");

  const copy = songs.length ? Array.from({ length: Math.ceil(MIN_PER_COPY / songs.length) }, () => songs).flat() : [];
  // Slower for longer lists, so every card moves at the same speed (about 40px a second).
  const seconds = Math.max(30, copy.length * 7);

  const row = (hidden: boolean) => (
    <ul className="songs-ticker-row" aria-hidden={hidden || undefined}>
      {copy.map((s, i) => (
        <li key={`${s.id}-${i}`}>
          <button
            type="button"
            className="songs-ticker-card"
            // Only the first pass through the first copy is reachable by keyboard and screen readers.
            tabIndex={hidden || i >= songs.length ? -1 : undefined}
            aria-hidden={!hidden && i >= songs.length ? true : undefined}
            onClick={(e) => onOpen(s, e.currentTarget)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- loaded straight from Apple, never stored or proxied */}
            <img src={artworkAt(s.artwork, 100)} alt="" className="songs-ticker-cover" referrerPolicy="no-referrer" decoding="async" draggable={false} />
            <span className="songs-ticker-text">
              <span className="songs-ticker-title">
                <span className="songs-ticker-name">
                  {s.title}
                  <span className="sr-only"> · {s.artist}</span>
                </span>
              </span>
              <span className="songs-ticker-line">
                {s.pending && <span className="songs-ticker-pending">{t("pending")}</span>}
                <span className="songs-ticker-note">{s.note}</span>
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <section className="songs-ticker" aria-label={t("label")}>
      <p className="songs-ticker-label">{t("label")}</p>
      {copy.length === 0 ? (
        <p className="songs-ticker-empty">{t("empty")}</p>
      ) : (
        <div className="songs-ticker-view">
          <div className={`songs-ticker-track${paused ? " is-paused" : ""}`} style={{ animationDuration: `${seconds}s` }}>
            {row(false)}
            {row(true)}
          </div>
        </div>
      )}
    </section>
  );
}
