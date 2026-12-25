"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useTranslations } from "next-intl";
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
  /** Where the chosen part starts, in seconds (set by dragging the bar). */
  clipStart: RefObject<number>;
  clipLength: ClipLength;
  repeat: boolean;
  onSeek: (seconds: number) => void;
  onClipLength: (length: ClipLength) => void;
  onRepeat: () => void;
  /** Takes this song off the visitor's own wall. */
  onHide: () => void;
  onQuickHide: () => void;
};

/** How long the chosen part plays: 10 or 20 seconds, or null for the rest of the preview. */
export type ClipLength = 10 | 20 | null;
const LENGTHS: ClipLength[] = [10, 20, null];
/** Apple previews are about 30 seconds; used until the real length is known. */
const PREVIEW_S = 30;

const clock = (s: number) => {
  const v = Math.max(0, Math.floor(s));
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`;
};

const RING_R = 38;
const RING_C = 2 * Math.PI * RING_R;

/** Full-screen player: blurred cover behind, the record slides out and spins while playing. */
export function SongPlayer({
  song,
  playing,
  failed,
  audioRef,
  onToggle,
  onAnother,
  onClose,
  clipStart,
  clipLength,
  repeat,
  onSeek,
  onClipLength,
  onRepeat,
  onHide,
  onQuickHide,
}: Props) {
  const t = useTranslations("songs");
  const tq = useTranslations("quickHide");
  const tc = useTranslations("common");
  const rootRef = useRef<HTMLDivElement>(null);
  const playRef = useRef<HTMLButtonElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const barRef = useRef<HTMLInputElement>(null);
  const nowRef = useRef<HTMLSpanElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const dragging = useRef(false);
  const lengthRef = useRef(clipLength);
  useEffect(() => {
    lengthRef.current = clipLength;
  }, [clipLength]);
  const [out, setOut] = useState(false);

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
        // The bar: where the song is now, and the part that will play highlighted.
        const bar = barRef.current;
        if (bar) {
          bar.max = String(Math.round(total * 10) / 10);
          if (!dragging.current) bar.value = String(a.currentTime);
          const from = clipStart.current ?? 0;
          const to = lengthRef.current === null ? total : Math.min(total, from + lengthRef.current);
          bar.style.setProperty("--from", `${(from / total) * 100}%`);
          bar.style.setProperty("--to", `${(to / total) * 100}%`);
          bar.style.setProperty("--now", `${p * 100}%`);
          bar.setAttribute("aria-valuetext", `${clock(a.currentTime)} / ${clock(total)}`);
        }
        if (nowRef.current) nowRef.current.textContent = clock(a.currentTime);
        if (totalRef.current) totalRef.current.textContent = clock(total);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [audioRef, clipStart]);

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
          <p id="song-player-note" className="song-big-note">
            {song.note}
          </p>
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

          {/* Which part plays, and for how long. Apple previews are 30 seconds. */}
          <div className="song-scrub">
            <input
              ref={barRef}
              type="range"
              className="song-bar"
              min={0}
              max={PREVIEW_S}
              step={0.5}
              defaultValue={0}
              aria-label={t("clip.bar")}
              onPointerDown={() => (dragging.current = true)}
              onPointerUp={() => (dragging.current = false)}
              onPointerCancel={() => (dragging.current = false)}
              onChange={(e) => onSeek(Number(e.currentTarget.value))}
            />
            <p className="song-times" aria-hidden="true">
              <span ref={nowRef}>0:00</span>
              <span ref={totalRef}>{clock(PREVIEW_S)}</span>
            </p>
          </div>
          <div className="song-clip" role="group" aria-label={t("clip.playFor")}>
            <span className="song-clip-label" aria-hidden="true">
              {t("clip.playFor")}
            </span>
            {LENGTHS.map((len) => (
              <button
                key={String(len)}
                type="button"
                className="song-chip"
                aria-pressed={clipLength === len}
                onClick={() => onClipLength(len)}
              >
                {len === null ? t("clip.full") : t("clip.seconds", { n: len })}
              </button>
            ))}
            <button type="button" className="song-chip song-chip-repeat" aria-pressed={repeat} onClick={onRepeat}>
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 11V9a3 3 0 0 1 3-3h11m0 0-3-3m3 3-3 3M20 13v2a3 3 0 0 1-3 3H6m0 0 3 3m-3-3 3-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t("clip.repeat")}
            </button>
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
