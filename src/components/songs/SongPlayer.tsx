"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useLocale, useTranslations } from "next-intl";
import { songQuotes } from "@/lib/taste";
import { artworkAt, type WallSong } from "@/lib/song-types";
import { CloseIcon, EyeOffIcon } from "../icons";
import { Cover } from "./SongCard";
import { useFocusTrap } from "./useFocusTrap";

type Props = {
  song: WallSong;
  playing: boolean;
  failed: boolean;
  audioRef: RefObject<HTMLAudioElement | null>;
  onToggle: () => void;
  onAnother: () => void;
  onClose: () => void;
  /** Takes this song off the visitor's own wall. */
  onHide: () => void;
  /** No automatic changing of quotes when the visitor asked for less motion. */
  reducedMotion?: boolean;
  onQuickHide: () => void;
};

const RING_R = 38;
const RING_C = 2 * Math.PI * RING_R;

/** Full-screen player: blurred cover behind, the record slides out and spins while playing. */
/** How long each quote stays while the song plays. */
const QUOTE_MS = 9000;

export function SongPlayer({ song, playing, failed, audioRef, onToggle, onAnother, onClose, onHide, onQuickHide, reducedMotion }: Props) {
  const t = useTranslations("songs");
  const tq = useTranslations("quickHide");
  const tc = useTranslations("common");
  const rootRef = useRef<HTMLDivElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const [out, setOut] = useState(false);
  const locale = useLocale();
  const lang = locale === "id" ? "id" : locale === "zh-TW" ? "zh-TW" : "en";
  // The song's own note first, then lines that connect to it. The same list for the same song.
  const quotes = useMemo(() => songQuotes(song, lang, song.note), [song, lang]);
  const [quoteAt, setQuoteAt] = useState({ id: song.id, i: 0 });
  const quoteIndex = quoteAt.id === song.id ? quoteAt.i : 0;
  // Students write only the first line; the rest are labelled as the team's.
  const fromStudent = !song.curated && !song.listened;

  // Move to the next quote every few seconds while playing.
  useEffect(() => {
    if (!playing || reducedMotion || quotes.length < 2) return;
    const timer = setInterval(() => setQuoteAt((q) => ({ id: song.id, i: ((q.id === song.id ? q.i : 0) + 1) % quotes.length })), QUOTE_MS);
    return () => clearInterval(timer);
  }, [playing, reducedMotion, quotes.length, song.id, quoteIndex]);

  useFocusTrap(rootRef, playRef);

  // Slide the record out after the first paint, and again for every new song.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the slide needs one frame in the "in" position
    setOut(false);
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setOut(true)));
    return () => cancelAnimationFrame(raf);
  }, [song.id]);

  // Progress ring, read straight from the audio element each frame.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const a = audioRef.current;
      const ring = ringRef.current;
      if (a && ring) {
        const total = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : 30;
        const p = Math.min(1, a.currentTime / total);
        ring.style.strokeDashoffset = String(RING_C * (1 - p));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [audioRef]);

  const label = playing ? t("pause") : t("play");

  return (
    <div ref={rootRef} className="song-player" role="dialog" aria-modal="true" aria-labelledby="song-player-note">
      {/* eslint-disable-next-line @next/next/no-img-element -- Apple's cover, loaded from Apple */}
      <img className="song-player-bg" src={artworkAt(song.artwork, 600)} alt="" referrerPolicy="no-referrer" />
      <div className="song-player-top">
        <button type="button" className="song-hide" onClick={onQuickHide} title={tq("hint")}>
          <EyeOffIcon size={18} />
          <span>{tq("button")}</span>
        </button>
        <button type="button" className="song-round" onClick={onClose} aria-label={t("close")}>
          <CloseIcon />
        </button>
      </div>

      <div className="song-player-body">
        <div className={`song-art${playing ? " is-playing" : ""}`} key={song.id}>
          <div className={`song-vinyl${out ? " is-out" : ""}`} aria-hidden="true">
            <div className="song-disc">
              <Cover song={song} size={400} className="song-disc-img" />
            </div>
          </div>
          <Cover song={song} size={600} className="song-art-cover" />
        </div>

        <div className="song-text">
          <p id="song-player-note" key={`${song.id}-${quoteIndex}`} className="song-big-note song-quote-in">
            {quotes[quoteIndex] ?? song.note}
          </p>
          {fromStudent && quoteIndex > 0 && <p className="song-quote-source">{t("quotes.fromTeam")}</p>}
          {quotes.length > 1 && (
            <div className="song-quote-dots" role="group" aria-label={t("quotes.label")}>
              {quotes.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  className="song-quote-dot"
                  aria-pressed={i === quoteIndex}
                  aria-label={t("quotes.show", { n: i + 1, total: quotes.length })}
                  onClick={() => setQuoteAt({ id: song.id, i })}
                />
              ))}
            </div>
          )}
          <p className="song-title">{song.title}</p>
          <p className="song-artist">{song.artist}</p>
          {song.pending && <p className="song-pending">{t("pendingNote")}</p>}
          {song.curated && <p className="song-curated">{t("curatedNote")}</p>}
          {song.listened && <p className="song-curated">{t("listened.player")}</p>}

          <div className="song-controls">
            <span className="song-play">
              <svg className="song-ring" width="82" height="82" viewBox="0 0 82 82" aria-hidden="true">
                <circle cx="41" cy="41" r={RING_R} fill="none" stroke="rgb(255 255 255 / 0.22)" strokeWidth="4" />
                <circle
                  ref={ringRef}
                  cx="41"
                  cy="41"
                  r={RING_R}
                  fill="none"
                  stroke="#ff7448"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={RING_C}
                  strokeDashoffset={RING_C}
                />
              </svg>
              <button ref={playRef} type="button" onClick={onToggle} aria-label={label} aria-pressed={playing}>
                {playing ? (
                  <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
                    <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
                  </svg>
                ) : (
                  <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" />
                  </svg>
                )}
              </button>
            </span>
            <button type="button" className="song-btn song-btn-glass" onClick={onAnother}>
              {t("another")}
            </button>
            <a className="song-apple" href={song.url} target="_blank" rel="noopener noreferrer">
              Apple Music<span className="sr-only"> {tc("opensNewTab")}</span>
            </a>
          </div>

          <button type="button" className="song-hide-song" onClick={onHide}>
            {t("hideSong")}
          </button>

          <p className="song-error" role="status" aria-live="polite">
            {failed ? t("deadLink") : ""}
          </p>
          <p className="song-courtesy">{t("courtesy")}</p>
        </div>
      </div>
    </div>
  );
}
