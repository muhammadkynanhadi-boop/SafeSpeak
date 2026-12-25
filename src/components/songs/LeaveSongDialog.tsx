"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { site } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { leaveSong, type LeaveSongResult } from "@/app/[locale]/songs/actions";
import { songNoteError } from "@/lib/song-note";
import type { SongMeta, WallSong } from "@/lib/song-types";
import { detectUrgent } from "@/lib/urgent";
import { AlertIcon, CloseIcon, EyeOffIcon } from "../icons";
import { QUICK_HIDE_EVENT } from "../QuickHide";
import { Cover } from "./SongCard";
import { useFocusTrap } from "./useFocusTrap";

type Props = {
  /** "leave": pick a song and write a note. "listen": search and play previews only; nothing is saved. */
  mode?: "leave" | "listen";
  /** Called when a preview starts, so "Play me one" can follow what this visitor plays (in this tab only). */
  onListen?: (song: SongMeta) => void;
  /** "Search a song": opens a result in the full player, the same one the wall uses. */
  onOpen?: (song: SongMeta) => void;
  onClose: () => void;
  onSent: (song: WallSong) => void;
  onQuickHide: () => void;
  urgentNumbers: ReactNode;
};

type SearchState = "idle" | "loading" | "results" | "none" | "offline" | "error";

const SEARCH_DELAY_MS = 350;
const MIN_CHARS = 2;

const keyOf = (s: SongMeta) => `${s.country}-${s.trackId}`;

/**
 * Listening before choosing: one Apple preview at a time, streamed and never stored. It stops
 * at once on Quick hide, and when the dialog closes (including after the song is sent).
 */
function usePreview(onStart?: (song: SongMeta) => void) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const stop = useCallback(() => {
    audio.current?.pause();
    setPlayingKey(null);
  }, []);

  useEffect(() => {
    window.addEventListener(QUICK_HIDE_EVENT, stop);
    return () => {
      window.removeEventListener(QUICK_HIDE_EVENT, stop);
      const a = audio.current;
      if (a) {
        a.onended = a.onerror = null;
        a.pause();
        a.removeAttribute("src");
        a.load();
      }
    };
  }, [stop]);

  const toggle = useCallback(
    (song: SongMeta) => {
      const key = keyOf(song);
      if (playingKey === key) return stop();
      const a = (audio.current ??= new Audio());
      a.pause();
      a.onended = () => setPlayingKey(null);
      a.onerror = () => {
        setPlayingKey(null);
        setFailedKey(key);
      };
      a.src = song.preview;
      setFailedKey(null);
      // Show "playing" straight away; previews can take a moment to start.
      setPlayingKey(key);
      onStart?.(song);
      a.play().catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return; // another song was started
        setPlayingKey(null);
        setFailedKey(key);
      });
    },
    [playingKey, stop, onStart],
  );

  return { playingKey, failedKey, toggle, stop };
}

/** "Leave a song": search Apple, pick a song, write a short note. No name, no "To" field. */
export function LeaveSongDialog({ mode: startMode = "leave", onListen, onOpen, onClose, onSent, onQuickHide, urgentNumbers }: Props) {
  const t = useTranslations("songs");
  const tq = useTranslations("quickHide");
  const tc = useTranslations("common");
  const locale = useLocale();
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  const ids = { title: useId(), search: useId(), note: useId(), noteMsg: useId(), counter: useId() };

  const [mode, setMode] = useState(startMode);
  const listening = mode === "listen";
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SongMeta[]>([]);
  const [searchState, setSearchState] = useState<SearchState>("idle");
  const [chosen, setChosen] = useState<SongMeta | null>(null);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string>();
  const [sending, setSending] = useState(false);
  const [urgent, setUrgent] = useState<{ song?: WallSong; error?: string } | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);

  useFocusTrap(rootRef, searchRef);
  const preview = usePreview(onListen);

  /** Round play/pause button for one song. */
  const playButton = (song: SongMeta) => {
    const on = preview.playingKey === keyOf(song);
    return (
      <button
        type="button"
        className={`song-preview-btn${on ? " is-on" : ""}`}
        aria-pressed={on}
        aria-label={on ? t("previewPause", { title: song.title }) : t("previewPlay", { title: song.title })}
        onClick={() => preview.toggle(song)}
      >
        {on ? (
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
            <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" fill="currentColor" />
          </svg>
        )}
      </button>
    );
  };

  // Search 350 ms after typing stops, from 2 characters.
  useEffect(() => {
    const q = query.trim();
    if ([...q].length < MIN_CHARS) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clearing results when the query gets too short
      setSearchState("idle");
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (!navigator.onLine) {
        setSearchState("offline");
        return;
      }
      setSearchState("loading");
      try {
        const res = await fetch(`/api/songs/search?${new URLSearchParams({ q, locale })}`, { signal: controller.signal });
        if (!res.ok) throw new Error(String(res.status));
        const body = (await res.json()) as { results: SongMeta[] };
        setResults(body.results);
        setSearchState(body.results.length ? "results" : "none");
      } catch (err) {
        if (controller.signal.aborted) return;
        // fetch throws a TypeError when there is no connection at all.
        setSearchState(err instanceof TypeError || !navigator.onLine ? "offline" : "error");
      }
    }, SEARCH_DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale]);

  function choose(song: SongMeta) {
    setChosen(song);
    setNoteError(undefined);
    requestAnimationFrame(() => noteRef.current?.focus());
  }

  function change() {
    setChosen(null);
    requestAnimationFrame(() => searchRef.current?.focus());
  }

  function errorText(code: Exclude<LeaveSongResult, { ok: true }>["error"]): string {
    if (code === "tooLong") return t("errors.tooLong", { max: site.songNoteMaxLength });
    return t(`errors.${code}`);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!chosen || sending) return;
    const localError = songNoteError(note);
    // Danger words show help even when the note has another problem.
    const looksUrgent = detectUrgent(note).urgent;
    if (localError && !looksUrgent) {
      setNoteError(errorText(localError));
      noteRef.current?.focus();
      return;
    }
    setNoteError(undefined);
    setSending(true);
    preview.stop();
    let res: LeaveSongResult;
    try {
      res = await leaveSong({
        trackId: chosen.trackId,
        country: chosen.country,
        note,
        language: locale,
        website: honeypot.current?.value || undefined,
      });
    } catch {
      res = { ok: false, urgent: looksUrgent, error: navigator.onLine ? "generic" : "notConnected" };
    }
    setSending(false);
    if (res.urgent || looksUrgent) {
      setUrgent(res.ok ? { song: res.song } : { error: errorText(res.error) });
      return;
    }
    if (res.ok) {
      onSent(res.song);
      return;
    }
    setNoteError(errorText(res.error));
    noteRef.current?.focus();
  }

  const length = [...note].length;
  const searchMessage =
    searchState === "loading"
      ? t("searching")
      : searchState === "none"
        ? t("noResults")
        : searchState === "offline"
          ? t("offline")
          : searchState === "error"
            ? t("searchError")
            : "";

  return (
    <div className="song-backdrop">
      <div ref={rootRef} className="song-dialog" role="dialog" aria-modal="true" aria-labelledby={ids.title}>
        <div className="song-dialog-head">
          <h2 id={ids.title} className="song-dialog-title">
            {listening ? t("listen.title") : t("leave")}
          </h2>
          <button type="button" className="song-hide" onClick={onQuickHide} title={tq("hint")}>
            <EyeOffIcon size={18} />
            <span className="sr-only sm:not-sr-only">{tq("button")}</span>
          </button>
          <button type="button" className="song-round" onClick={onClose} aria-label={t("close")}>
            <CloseIcon />
          </button>
        </div>

        {urgent ? (
          <section className="mt-5" aria-labelledby="song-urgent-title">
            <h3 id="song-urgent-title" className="flex items-start gap-2 text-2xl font-bold">
              <AlertIcon className="mt-1 flex-none text-danger" size={24} />
              {t("urgent.title")}
            </h3>
            <p className="mt-2">{t("urgent.body")}</p>
            {urgent.error && <p className="song-message song-message-error">{urgent.error}</p>}
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/help" className="song-btn song-btn-primary no-underline">
                {tc("getHelpNow")}
              </Link>
              {urgent.song && (
                <button type="button" className="song-btn song-btn-dark" onClick={() => onSent(urgent.song!)}>
                  {t("urgent.continue")}
                </button>
              )}
            </div>
            {urgentNumbers}
          </section>
        ) : !chosen ? (
          <div>
            <label htmlFor={ids.search} className="song-field-label">
              {listening ? t("listen.label") : t("searchLabel")}
            </label>
            <input
              ref={searchRef}
              id={ids.search}
              className="song-input"
              type="search"
              placeholder={t("searchPlaceholder")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              aria-describedby={`${ids.search}-msg`}
            />
            <p id={`${ids.search}-msg`} className="song-message" role="status" aria-live="polite">
              {searchMessage}
            </p>
            {searchState === "results" && (
              <ul className="song-results" aria-label={t("resultsLabel")}>
                {results.map((s) => (
                  <li key={keyOf(s)} className="song-result-row">
                    {playButton(s)}
                    <button
                      type="button"
                      className="song-result"
                      onClick={() => {
                        if (!listening) return choose(s);
                        preview.stop();
                        onOpen?.(s);
                      }}
                      aria-label={listening ? t("listen.openLabel", { title: s.title, artist: s.artist }) : undefined}
                    >
                      <Cover song={{ ...s, id: String(s.trackId), note: "" }} size={100} className="song-thumb" />
                      <span className="song-result-text">
                        <span className="song-result-title">{s.title}</span>
                        <span className="song-result-artist">{s.artist}</span>
                      </span>
                    </button>
                    {listening && (
                      <button
                        type="button"
                        className="song-link-btn"
                        aria-label={t("listen.leaveItLabel", { title: s.title })}
                        onClick={() => {
                          setMode("leave");
                          choose(s);
                        }}
                      >
                        {t("listen.leaveIt")}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {preview.failedKey && results.some((r) => keyOf(r) === preview.failedKey) && (
              <p className="song-message song-message-error" role="status">
                {t("previewFailed")}
              </p>
            )}
            {listening && (
              <p className="song-reassure">
                {t("listen.reassure")} {t("listen.credit")}
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate>
            <div className="song-chosen">
              {playButton(chosen)}
              <Cover song={{ ...chosen, id: String(chosen.trackId), note: "" }} size={100} className="song-thumb" />
              <span className="song-result-text">
                <span className="song-result-title">{chosen.title}</span>
                <span className="song-result-artist">{chosen.artist}</span>
              </span>
              <button type="button" className="song-link-btn" onClick={change} aria-label={t("changeLabel", { title: chosen.title })}>
                {t("change")}
              </button>
            </div>

            <label htmlFor={ids.note} className="song-field-label">
              {t("noteLabel")}
            </label>
            <textarea
              ref={noteRef}
              id={ids.note}
              className="song-input"
              placeholder={t("notePlaceholder")}
              value={note}
              maxLength={site.songNoteMaxLength}
              rows={3}
              onChange={(e) => {
                setNote(e.target.value);
                if (noteError) setNoteError(undefined);
              }}
              aria-invalid={noteError ? true : undefined}
              aria-describedby={`${ids.counter}${noteError ? ` ${ids.noteMsg}` : ""}`}
            />
            <p id={ids.counter} className="song-counter">
              <span aria-hidden="true">
                {length}/{site.songNoteMaxLength}
              </span>
              <span className="sr-only">{t("counter", { count: length, max: site.songNoteMaxLength })}</span>
            </p>
            {noteError && (
              <p id={ids.noteMsg} className="song-message song-message-error" role="alert">
                {noteError}
              </p>
            )}

            {/* Hidden from people; bots that fill every field get a fake "done" and nothing is saved. */}
            <div className="song-honeypot" aria-hidden="true">
              <label>
                Website
                <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <button type="submit" className="song-btn song-btn-primary mt-5 w-full" disabled={sending}>
              {sending ? t("sending") : t("submit")}
            </button>
            <p className="song-reassure">{t("reassure")}</p>
          </form>
        )}
      </div>
    </div>
  );
}
