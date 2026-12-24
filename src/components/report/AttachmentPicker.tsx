"use client";

import { useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import { site } from "@/config/site";
import { shrinkImage } from "@/lib/shrink-image";
import { AlertIcon, CloseIcon, ImageIcon } from "../icons";

export type Photo = { id: string; blob: Blob; url: string };

type Props = {
  photos: Photo[];
  onChange: (photos: Photo[]) => void;
  onBusyChange: (busy: boolean) => void;
  /** Error from the server, already translated. */
  error?: string;
};

/** Optional photos for a report: shrunk in the browser, cleaned again on the server. */
export function AttachmentPicker({ photos, onChange, onBusyChange, error }: Props) {
  const t = useTranslations("report");
  const tc = useTranslations("common");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string>();
  const max = site.attachmentMax;
  const shownError = localError ?? error;

  async function onPick(e: ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ""; // lets the same file be picked again after removing it
    if (!picked.length) return;
    setLocalError(undefined);

    const room = max - photos.length;
    if (picked.length > room) setLocalError(t("errors.tooManyFiles", { max }));

    setBusy(true);
    onBusyChange(true);
    const added: Photo[] = [];
    for (const file of picked.slice(0, room)) {
      const res = await shrinkImage(file);
      if (res.ok) {
        added.push({ id: crypto.randomUUID(), blob: res.blob, url: URL.createObjectURL(res.blob) });
      } else {
        setLocalError(t(`errors.${res.error}`));
      }
    }
    onChange([...photos, ...added]);
    setBusy(false);
    onBusyChange(false);
  }

  function remove(photo: Photo) {
    URL.revokeObjectURL(photo.url);
    setLocalError(undefined);
    onChange(photos.filter((p) => p.id !== photo.id));
  }

  const describedBy = `f-files-hint f-files-warning${shownError ? " f-files-error" : ""}`;

  return (
    <div>
      <p className="field-label text-lg">
        {t("files.label")}
        <span className="font-normal text-muted"> ({tc("optional")})</span>
      </p>
      <p id="f-files-hint" className="field-hint">
        {t("files.hint", { max })}
      </p>
      <div id="f-files-warning" className="callout callout-warn mb-4 flex gap-3">
        <AlertIcon className="mt-1 flex-none" size={22} />
        <div>
          <p className="font-bold">{t("files.warningTitle")}</p>
          <p className="mt-1 text-base">{t("files.warningBody")}</p>
        </div>
      </div>

      {photos.length > 0 && (
        <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo, i) => (
            <li key={photo.id} className="flex flex-col gap-2">
              {/* A blob: preview of the shrunk photo, which next/image cannot load. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={t("files.photo", { n: i + 1 })}
                className="aspect-square w-full rounded-xl border border-border bg-surface-2 object-cover"
              />
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => remove(photo)}>
                <CloseIcon />
                <span>{t("files.remove", { n: i + 1 })}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {photos.length < max && (
        <label className={`btn btn-secondary ${busy ? "pointer-events-none opacity-60" : ""}`}>
          <ImageIcon />
          <span>{t("files.add")}</span>
          <input
            id="f-files"
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={onPick}
            disabled={busy}
            aria-invalid={shownError ? true : undefined}
            aria-describedby={describedBy}
          />
        </label>
      )}
      <p className="mt-2 text-base text-muted" aria-live="polite">
        {busy ? t("files.processing") : photos.length > 0 ? t("files.count", { count: photos.length, max }) : ""}
      </p>
      {shownError && (
        <p id="f-files-error" className="field-error">
          {shownError}
        </p>
      )}
    </div>
  );
}
