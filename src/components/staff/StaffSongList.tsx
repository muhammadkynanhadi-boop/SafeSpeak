"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { deleteSong, setSongStatus } from "@/app/[locale]/staff/songs/actions";
import { artworkAt, type SongStatus } from "@/lib/song-types";
import { QUICK_HIDE_EVENT } from "../QuickHide";
import { AlertIcon, CloseIcon } from "../icons";

export type StaffSong = {
  id: number;
  title: string;
  artist: string;
  artwork: string;
  preview: string;
  url: string;
  note: string;
  language: string;
  status: SongStatus;
  urgent: boolean;
  sentAt: string;
};

/** One shared audio element: starting a preview stops the one before. */
export function StaffSongList({ songs }: { songs: StaffSong[] }) {
  const t = useTranslations("staff");
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);

  useEffect(() => {
    const a = new Audio();
    a.preload = "none";
    const stop = () => {
      a.pause();
      setPlaying(null);
    };
    a.addEventListener("ended", stop);
    a.addEventListener("error", stop);
    audio.current = a;
    window.addEventListener(QUICK_HIDE_EVENT, stop);
    return () => {
      window.removeEventListener(QUICK_HIDE_EVENT, stop);
      a.removeEventListener("ended", stop);
      a.removeEventListener("error", stop);
      a.pause();
      a.removeAttribute("src");
      a.load();
    };
  }, []);

  function toggle(song: StaffSong) {
    const a = audio.current;
    if (!a) return;
    if (playing === song.id) {
      a.pause();
      setPlaying(null);
      return;
    }
    a.src = song.preview;
    // Shows "Pause" at once; the preview can take a moment to start.
    setPlaying(song.id);
    a.play().catch(() => setPlaying((p) => (p === song.id ? null : p)));
  }

  return (
    <ul className="flex flex-col gap-3">
      {songs.map((s) => (
        <li key={s.id} className={`card flex flex-col gap-4 sm:flex-row sm:items-start ${s.urgent ? "border-danger" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- Apple's cover, loaded from Apple, never stored here */}
          <img
            src={artworkAt(s.artwork, 100)}
            alt=""
            width={88}
            height={88}
            referrerPolicy="no-referrer"
            className="size-22 flex-none rounded-md bg-surface-2 object-cover"
          />
          <div className="min-w-0 flex-1">
            {s.urgent && (
              <p className="mb-2 inline-flex items-center gap-1 rounded-md bg-danger-soft px-2 text-base font-bold text-danger">
                <AlertIcon size={18} />
                {t("urgent")}
              </p>
            )}
            <p className="text-xl font-bold break-words">{s.note}</p>
            <p className="mt-1 text-base text-muted">
              {s.title} · {s.artist} ·{" "}
              <a href={s.url} target="_blank" rel="noopener noreferrer">
                Apple Music
              </a>
            </p>
            <p className="text-base text-muted">
              {t("sentOn", { date: s.sentAt })} · <span className="uppercase">{s.language}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:max-w-80 sm:justify-end">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              aria-pressed={playing === s.id}
              aria-label={`${playing === s.id ? t("songsPause") : t("songsPlay")}: ${s.title}`}
              onClick={() => toggle(s)}
            >
              {playing === s.id ? t("songsPause") : t("songsPlay")}
            </button>
            <SongControls song={s} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function SongControls({ song }: { song: StaffSong }) {
  const t = useTranslations("staff");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const name = `${song.title}: “${song.note}”`;

  function run(action: () => Promise<{ ok: boolean; error?: "forbidden" | "error" }>, after?: () => void) {
    setError(undefined);
    startTransition(async () => {
      const res = await action();
      if (!res.ok) {
        setError(t(`actionErrors.${res.error ?? "error"}`));
        return;
      }
      after?.();
      router.refresh();
    });
  }

  return (
    <>
      {song.status !== "approved" && (
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={pending}
          aria-label={`${t("songsApprove")}: ${name}`}
          onClick={() => run(() => setSongStatus(song.id, "approved"))}
        >
          {t("songsApprove")}
        </button>
      )}
      {song.status !== "rejected" && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={pending}
          aria-label={`${t("songsReject")}: ${name}`}
          onClick={() => run(() => setSongStatus(song.id, "rejected"))}
        >
          {t("songsReject")}
        </button>
      )}
      <button
        type="button"
        className="btn btn-ghost btn-sm text-danger"
        aria-haspopup="dialog"
        aria-label={`${t("songsRemove")}: ${name}`}
        onClick={() => dialog.current?.showModal()}
      >
        <CloseIcon />
        <span>{t("songsRemove")}</span>
      </button>
      {error && (
        <p role="alert" className="w-full text-sm font-bold text-danger">
          {error}
        </p>
      )}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl border border-border bg-surface p-6 text-text shadow-2xl backdrop:bg-black/50"
      >
        <h2 id={titleId} className="text-2xl font-bold">
          {t("songsRemoveTitle")}
        </h2>
        <p className="mt-3">{t("songsRemoveBody")}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className="btn btn-secondary" autoFocus onClick={() => dialog.current?.close()} disabled={pending}>
            {t("cancel")}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={pending}
            onClick={() => run(() => deleteSong(song.id), () => dialog.current?.close())}
          >
            {pending ? t("deleting") : t("songsRemove")}
          </button>
        </div>
      </dialog>
    </>
  );
}
