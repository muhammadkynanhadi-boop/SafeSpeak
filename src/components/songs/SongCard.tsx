"use client";

import { forwardRef, useState, type ButtonHTMLAttributes } from "react";
import { useTranslations } from "next-intl";
import { artworkAt, type WallSong } from "@/lib/song-types";

/** Sleeve colours when a cover cannot load. White text passes 4.5:1 on each. */
export const SLEEVE_COLOURS = ["#2f7d5b", "#4b47a8", "#c4502a", "#a87512", "#7b3f6b"];

export function sleeveColour(id: string): string {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return SLEEVE_COLOURS[h % SLEEVE_COLOURS.length];
}

/** Apple's cover, or a coloured sleeve with the title if it fails to load. */
export function Cover({ song, size, className, style }: { song: WallSong; size: 100 | 400 | 600; className: string; style?: React.CSSProperties }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const src = artworkAt(song.artwork, size);
  if (failedSrc === src) {
    return (
      <span className={`${className} song-sleeve`} style={{ ...style, background: sleeveColour(song.id) }} aria-hidden="true">
        {song.title}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- loaded straight from Apple, never stored or proxied
    <img
      src={src}
      alt=""
      className={className}
      style={style}
      draggable={false}
      referrerPolicy="no-referrer"
      decoding="async"
      onError={() => setFailedSrc(src)}
    />
  );
}

type CardProps = { song: WallSong } & ButtonHTMLAttributes<HTMLButtonElement>;

/** One song on the wall: a square cover with the note under it. The whole card is a button. */
export const SongCard = forwardRef<HTMLButtonElement, CardProps>(function SongCard({ song, ...props }, ref) {
  const t = useTranslations("songs");
  return (
    <button ref={ref} type="button" className="song-card" {...props}>
      <span className="song-cover">
        <Cover song={song} size={400} className="song-cover-img" style={{ width: "100%", height: "100%" }} />
        {song.listened && <span className="song-card-tag">{t("listened.note")}</span>}
      </span>
      <span className="song-card-note">{song.note}</span>
      <span className="sr-only">. {t("songBy", { title: song.title, artist: song.artist })}</span>
    </button>
  );
});
