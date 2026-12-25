"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { artworkAt, type WallSong } from "@/lib/song-types";
import { rankByTaste, readTaste, TASTE_KEY } from "@/lib/taste";

/** How many covers the strip shows. */
const STRIP_SONGS = 14;

/**
 * The moving strip of covers on the home page. It starts with the first songs (the same as the
 * server drew), then, if this visitor has been listening on the Songs page in this tab, picks
 * the ones that fit what they play. The profile is read from this tab only.
 */
export function HomeSongsStrip({ songs }: { songs: WallSong[] }) {
  const [shown, setShown] = useState(() => songs.slice(0, STRIP_SONGS));

  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = sessionStorage.getItem(TASTE_KEY);
    } catch {
      return;
    }
    if (!raw) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from this tab's storage after hydration
    setShown(rankByTaste(songs, readTaste(raw)).slice(0, STRIP_SONGS));
  }, [songs]);

  // Drawn twice so the strip can loop without a gap; the copy is hidden from screen readers.
  const row = (copy: boolean) => (
    <ul className="home-songs-row" aria-hidden={copy || undefined}>
      {shown.map((s) => (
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
    // The whole strip is a second way in; the button above it is the one keyboards and screen readers use.
    <Link href="/songs" tabIndex={-1} aria-hidden="true" className="home-songs-strip">
      <div className="home-songs-track">
        {row(false)}
        {row(true)}
      </div>
    </Link>
  );
}
