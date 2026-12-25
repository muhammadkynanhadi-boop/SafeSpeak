"use client";

import "./songs.css";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { SongMeta, WallSong } from "@/lib/song-types";
import { QUICK_HIDE_EVENT, useQuickHide } from "../QuickHide";
import { LeaveSongDialog } from "./LeaveSongDialog";
import { SongTicker } from "./SongTicker";
import { addListen, emptyTaste, hasTaste, pickWeighted, quoteIndexFor, readTaste, TASTE_KEY, type Taste } from "@/lib/taste";
import { searchQuotes, type Quote } from "@/content/search-quotes";
import { SongCard } from "./SongCard";
import { SongPlayer, type ClipLength } from "./SongPlayer";
import { SongWall } from "./SongWall";

/** Below this many songs, a calm row looks better than an endless wall that repeats them. */
const WALL_MIN_SONGS = 5;
const HIDDEN_KEY = "safespeak-songs-hidden";

function safeGet(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
const useReducedMotion = () =>
  useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

type Props = { initialSongs: WallSong[]; urgentNumbers: ReactNode };

export function SongsView({ initialSongs, urgentNumbers }: Props) {
  const t = useTranslations("songs");
  const quickHide = useQuickHide();
  const reducedMotion = useReducedMotion();

  // The visitor's own pending songs: only in this tab, gone when they leave the page.
  const [own, setOwn] = useState<WallSong[]>([]);
  // Preview links that were dead and looked up again.
  const [fixedPreview, setFixedPreview] = useState<Record<string, string>>({});
  // Songs this visitor chose to hide. Kept only in this tab (sessionStorage), never sent anywhere.
  const [hiddenIds, setHiddenIds] = useState<string[]>([]);
  const [toast, setToast] = useState<WallSong | null>(null);
  // "Your algorithm": what this visitor plays, kept only in this tab (sessionStorage).
  const [taste, setTaste] = useState<Taste>(emptyTaste);
  const tasteRef = useRef(taste);
  // Saved back to the tab only after something was played or forgotten, never on first load.
  const tasteDirty = useRef(false);
  const locale = useLocale();
  const lang: keyof Quote = locale === "id" ? "id" : locale === "zh-TW" ? "zh-TW" : "en";
  /** Songs played from search, as wall songs with their own quote (the same quote every time). */
  const toListened = useCallback(
    (metas: SongMeta[], onWall: Set<string>): WallSong[] => {
      const fresh = metas.filter((m) => !onWall.has(`${m.country}-${m.trackId}`));
      const quotes = quoteIndexFor(fresh, searchQuotes.length);
      return fresh.map((m) => {
        const key = `${m.country}-${m.trackId}`;
        return { ...m, id: `listened-${key}`, note: searchQuotes[quotes.get(key) ?? 0][lang], listened: true };
      });
    },
    [lang],
  );
  const songs = useMemo(() => {
    const onWall = new Set([...own, ...initialSongs].map((s) => `${s.country}-${s.trackId}`));
    // Songs played from search show on this visitor's own wall only, unless they're already on it.
    const listened = toListened(taste.listened, onWall);
    return [...own, ...listened, ...initialSongs]
      .filter((s) => !hiddenIds.includes(s.id))
      .map((s) => (fixedPreview[s.id] ? { ...s, preview: fixedPreview[s.id] } : s));
  }, [own, initialSongs, fixedPreview, hiddenIds, taste.listened, toListened]);

  const [current, setCurrent] = useState<WallSong | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  // Which dialog is open: leave a song (with a note), or search just to listen.
  const [dialog, setDialog] = useState<"leave" | "listen" | null>(null);
  const leaving = dialog !== null;
  const [top, setTop] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Which part of the 30-second preview plays: from clipStart, for clipLength seconds (null = to
  // the end), and whether it repeats. Kept for the next song too, but never saved.
  const clipStart = useRef(0);
  const [clipLength, setClipLength] = useState<ClipLength>(null);
  const [repeat, setRepeat] = useState(false);
  const clipRef = useRef<{ length: ClipLength; repeat: boolean }>({ length: null, repeat: false });
  useEffect(() => {
    clipRef.current = { length: clipLength, repeat };
  }, [clipLength, repeat]);
  const currentRef = useRef<WallSong | null>(null);
  const songsRef = useRef(songs);
  const played = useRef(new Set<string>());
  const retried = useRef(new Set<string>());
  const opener = useRef<HTMLElement | null>(null);
  const leaveButton = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  // The short explanation under the title. Open every time the page opens; not remembered,
  // so nothing on the device shows that this page was visited.
  const [aboutOpen, setAboutOpen] = useState(true);

  useEffect(() => {
    songsRef.current = songs;
  }, [songs]);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(HIDDEN_KEY) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from this tab's storage after hydration
      if (Array.isArray(saved)) setHiddenIds(saved.filter((x) => typeof x === "string"));
    } catch {
      // Storage blocked (private mode): hiding still works for this visit.
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from this tab's storage after hydration
    setTaste(readTaste(safeGet(TASTE_KEY)));
  }, []);

  useEffect(() => {
    tasteRef.current = taste;
    if (!tasteDirty.current) return;
    try {
      if (hasTaste(taste) || taste.listened.length) sessionStorage.setItem(TASTE_KEY, JSON.stringify(taste));
      else sessionStorage.removeItem(TASTE_KEY);
    } catch {
      // Storage blocked: the picks still follow what is played during this visit.
    }
  }, [taste]);

  /** Every play teaches "Play me one" a little; listening to the end teaches it more. */
  const recordListen = useCallback((song: SongMeta, weight = 1, fromSearch = false) => {
    tasteDirty.current = true;
    setTaste((prev) => addListen(prev, song, weight, fromSearch));
  }, []);

  function forgetTaste() {
    tasteDirty.current = true;
    setTaste(emptyTaste());
  }

  const saveHidden = useCallback((next: string[]) => {
    setHiddenIds(next);
    try {
      sessionStorage.setItem(HIDDEN_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 7000);
    return () => clearTimeout(timer);
  }, [toast]);

  // The page never scrolls; the wall starts right under the site header.
  useLayoutEffect(() => {
    document.documentElement.classList.add("songs-lock");
    window.scrollTo(0, 0);
    const header = document.querySelector<HTMLElement>("#app > header");
    const measure = () => setTop(header ? Math.round(header.getBoundingClientRect().bottom) : 0);
    measure();
    const ro = header ? new ResizeObserver(measure) : null;
    if (header) ro!.observe(header);
    window.addEventListener("resize", measure);
    return () => {
      document.documentElement.classList.remove("songs-lock");
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  /** Starts a song. Called from a tap or click, so the browser allows the sound. */
  const start = useCallback((song: WallSong) => {
    const a = audioRef.current;
    if (!a) return;
    clipStart.current = 0;
    currentRef.current = song;
    played.current.add(song.id);
    recordListen(song);
    setCurrent(song);
    setFailed(false);
    a.src = song.preview;
    a.play().catch(() => setPlaying(false));
  }, [recordListen]);

  /**
   * The next song: not repeating any until all have been played, and leaning towards songs like
   * the ones this visitor has been playing (same artist, genre or language).
   */
  const pickNext = useCallback((exceptId?: string): WallSong | null => {
    const all = songsRef.current;
    if (all.length === 0) return null;
    let pool = all.filter((s) => s.id !== exceptId && !played.current.has(s.id));
    if (pool.length === 0) {
      played.current = new Set(exceptId ? [exceptId] : []);
      pool = all.filter((s) => s.id !== exceptId);
    }
    if (pool.length === 0) pool = all;
    return pickWeighted(pool, tasteRef.current);
  }, []);

  // One audio element for the whole page.
  useEffect(() => {
    const a = new Audio();
    a.preload = "auto";
    audioRef.current = a;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    /** The chosen part is over: play it again when repeating, otherwise move on. */
    const partDone = () => {
      if (clipRef.current.repeat) {
        a.currentTime = clipStart.current;
        a.play().catch(() => setPlaying(false));
        return;
      }
      if (currentRef.current) recordListen(currentRef.current, 1);
      const next = pickNext(currentRef.current?.id);
      if (next) start(next);
    };
    const onEnded = () => partDone();
    const onTime = () => {
      const { length } = clipRef.current;
      if (length !== null && !a.paused && a.currentTime >= clipStart.current + length) partDone();
    };
    a.addEventListener("timeupdate", onTime);
    const onError = async () => {
      const song = currentRef.current;
      if (!song || !a.getAttribute("src")) return;
      setPlaying(false);
      // A dead preview link: look the song up again by ID and retry once.
      if (retried.current.has(song.id)) {
        setFailed(true);
        return;
      }
      retried.current.add(song.id);
      try {
        const res = await fetch(`/api/songs/lookup?${new URLSearchParams({ id: String(song.trackId), country: song.country })}`);
        const body = (await res.json()) as { song: { preview: string } | null };
        if (currentRef.current?.id !== song.id) return;
        if (!res.ok || !body.song?.preview) throw new Error("no preview");
        setFixedPreview((m) => ({ ...m, [song.id]: body.song!.preview }));
        const fixed = { ...song, preview: body.song.preview };
        currentRef.current = fixed;
        setCurrent(fixed);
        a.src = fixed.preview;
        await a.play();
      } catch {
        if (currentRef.current?.id === song.id && a.paused) setFailed(true);
      }
    };
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    a.addEventListener("ended", onEnded);
    a.addEventListener("error", onError);

    // Quick hide stops the music at once, whatever is open.
    const stop = () => a.pause();
    window.addEventListener(QUICK_HIDE_EVENT, stop);
    return () => {
      window.removeEventListener(QUICK_HIDE_EVENT, stop);
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
      a.removeEventListener("ended", onEnded);
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("error", onError);
      a.pause();
      a.removeAttribute("src");
      a.load();
    };
  }, [pickNext, start, recordListen]);

  function openSong(song: WallSong, from: HTMLElement) {
    opener.current = from;
    start(song);
  }

  /**
   * A song chosen in "Search a song" opens in the same player as the wall. If it's already on the
   * wall it opens with its note; otherwise as "You played this", on this visitor's wall only.
   */
  function openFromSearch(meta: SongMeta) {
    const key = `${meta.country}-${meta.trackId}`;
    const onWall = songsRef.current.find((s) => `${s.country}-${s.trackId}` === key && !s.listened);
    // Worked out the same way as the wall, so the player and the card show the same quote.
    const wallKeys = new Set(songsRef.current.filter((s) => !s.listened).map((s) => `${s.country}-${s.trackId}`));
    const withThis = [meta, ...tasteRef.current.listened.filter((m) => `${m.country}-${m.trackId}` !== key)];
    const song: WallSong = onWall ?? toListened(withThis, wallKeys).find((s) => s.id === `listened-${key}`)!;
    // start() records the play; this also puts it on the visitor's own wall.
    if (!onWall) recordListen(meta, 0, true);
    setDialog(null);
    opener.current = searchButton.current;
    start(song);
  }

  function playMeOne(from: HTMLElement) {
    const next = pickNext(currentRef.current?.id);
    if (next) openSong(next, from);
  }

  function toggle() {
    const a = audioRef.current;
    if (!a || !current) return;
    if (a.paused) {
      setFailed(false);
      if (!a.getAttribute("src")) a.src = current.preview;
      a.play().catch(() => setPlaying(false));
    } else {
      a.pause();
    }
  }

  /** Closing the player stops the music straight away. */
  function closePlayer() {
    audioRef.current?.pause();
    currentRef.current = null;
    setCurrent(null);
    setPlaying(false);
    setFailed(false);
    const back = opener.current;
    requestAnimationFrame(() => (back?.isConnected ? back : playButton.current)?.focus({ preventScroll: true }));
  }

  /** Takes a song off this visitor's wall. It stays hidden until the tab is closed. */
  function hideSong(song: WallSong) {
    saveHidden([...hiddenIds.filter((id) => id !== song.id), song.id]);
    setToast(song);
    closePlayer();
  }

  function undoHide() {
    if (!toast) return;
    saveHidden(hiddenIds.filter((id) => id !== toast.id));
    setToast(null);
  }

  function closeLeave() {
    const back = dialog === "listen" ? searchButton.current : leaveButton.current;
    setDialog(null);
    requestAnimationFrame(() => back?.focus({ preventScroll: true }));
  }

  function onSent(song: WallSong) {
    setOwn((prev) => [song, ...prev]);
    setDialog(null);
    opener.current = leaveButton.current;
    start(song);
  }

  const overlay = current !== null || leaving;
  const n = songs.length;
  // Songs students left (approved, plus this visitor's own still waiting); never the team's picks.
  const fromStudents = useMemo(() => songs.filter((s) => !s.curated && !s.listened), [songs]);
  const tasteOn = hasTaste(taste);

  return (
    <>
      {/* The overlays sit outside .songs-root, whose own layer is under the site header. */}
      <div className="songs-root" style={{ paddingTop: top }} inert={overlay || undefined}>
        <div className="songs-bar">
          <h1 className="songs-heading">{t("heading")}</h1>
          <Link href="/report" className="songs-report">
            {t("reportProblem")}
          </Link>
        </div>

        {/* Always under the title; folds away with one tap, and opens again the same way. */}
        <div className={`songs-about${aboutOpen ? "" : " is-closed"}`}>
          <p id="songs-about-text" className="songs-about-text" hidden={!aboutOpen}>
            {t("intro.text")}
          </p>
          {tasteOn && (
            <p className="songs-taste">
              <span>{t("taste.on")}</span>
              <button type="button" className="songs-taste-forget" aria-label={t("taste.forgetLabel")} onClick={forgetTaste}>
                {t("taste.forget")}
              </button>
            </p>
          )}
          <button
            type="button"
            className="songs-about-toggle"
            aria-expanded={aboutOpen}
            aria-controls="songs-about-text"
            onClick={() => setAboutOpen((v) => !v)}
          >
            <span>{aboutOpen ? t("intro.hide") : t("intro.show")}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="songs-about-chevron">
              <path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {n === 0 ? (
          <div className="songs-empty">
            <h2>{t("emptyTitle")}</h2>
            <p>{t("emptyBody")}</p>
          </div>
        ) : n < WALL_MIN_SONGS ? (
          <div className="songs-few" role="region" aria-label={t("fewLabel")}>
            {songs.map((s) => (
              <SongCard key={s.id} song={s} onClick={(e) => openSong(s, e.currentTarget)} />
            ))}
          </div>
        ) : (
          <SongWall songs={songs} onOpen={openSong} paused={overlay} reducedMotion={reducedMotion} />
        )}

        <SongTicker songs={fromStudents} paused={overlay} onOpen={openSong} />

        <p className="songs-toast" role="status" aria-live="polite" hidden={!toast}>
          {toast && (
            <>
              <span>{t("hiddenToast", { title: toast.title })}</span>
              <button type="button" className="songs-toast-undo" onClick={undoHide}>
                {t("undo")}
              </button>
            </>
          )}
        </p>

        <div className="songs-fab">
          <button
            ref={searchButton}
            type="button"
            className="song-btn song-btn-light songs-search-btn"
            aria-haspopup="dialog"
            onClick={() => setDialog("listen")}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.4" />
              <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            {t("listen.open")}
          </button>
          {n > 0 && (
            <button ref={playButton} type="button" className="song-btn song-btn-primary" onClick={(e) => playMeOne(e.currentTarget)}>
              {t("playOne")}
            </button>
          )}
          <button ref={leaveButton} type="button" className="song-btn song-btn-dark" aria-haspopup="dialog" onClick={() => setDialog("leave")}>
            {t("leave")}
          </button>
        </div>
      </div>

      {current && (
        <SongPlayer
          song={current}
          playing={playing}
          failed={failed}
          audioRef={audioRef}
          onToggle={toggle}
          onAnother={() => {
            const next = pickNext(current.id);
            if (next) start(next);
          }}
          onClose={closePlayer}
          clipStart={clipStart}
          clipLength={clipLength}
          repeat={repeat}
          onSeek={(time) => {
            const a = audioRef.current;
            if (!a) return;
            a.currentTime = time;
            clipStart.current = time;
          }}
          onClipLength={setClipLength}
          onRepeat={() => setRepeat((r) => !r)}
          onHide={() => hideSong(current)}
          onQuickHide={quickHide}
        />
      )}
      {leaving && !current && (
        <LeaveSongDialog mode={dialog ?? "leave"} onListen={(s) => recordListen(s, 1, true)} onOpen={openFromSearch} onClose={closeLeave} onSent={onSent} onQuickHide={quickHide} urgentNumbers={urgentNumbers} />
      )}
    </>
  );
}
