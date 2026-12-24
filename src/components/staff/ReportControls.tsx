"use client";

import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { statuses } from "@/config/site";
import { useRouter } from "@/i18n/navigation";
import { deleteReport, setReportStatus } from "@/app/[locale]/staff/actions";
import { CloseIcon } from "../icons";

export function StatusPicker({ reportId, current, labels }: { reportId: string; current: string; labels: Record<string, string> }) {
  const t = useTranslations("staff");
  const router = useRouter();
  const [value, setValue] = useState(current);
  const [message, setMessage] = useState<string>();
  const [pending, startTransition] = useTransition();
  const id = useId();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(undefined);
    startTransition(async () => {
      const res = await setReportStatus(reportId, value);
      if (res.ok) {
        setMessage(t("statusSaved"));
        router.refresh();
      } else {
        setMessage(t(`actionErrors.${res.error}`));
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-3">
      <label htmlFor={id} className="sr-only">
        {t("statusTitle")}
      </label>
      <select id={id} className="input" value={value} onChange={(e) => setValue(e.target.value)}>
        {statuses.map((s) => (
          <option key={s} value={s}>
            {labels[s]}
          </option>
        ))}
      </select>
      <button type="submit" className="btn btn-secondary" disabled={pending || value === current}>
        {t("statusSave")}
      </button>
      <p role="status" className="text-base text-muted">
        {message}
      </p>
    </form>
  );
}

/**
 * "Dismiss": closes the report so it leaves the Open list. It is still under "All" and can be
 * reopened from the report page, so it needs no confirmation.
 */
export function DismissButton({ reportId, label }: { reportId: string; label: string }) {
  const t = useTranslations("staff");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  return (
    <span className="inline-flex flex-col items-start">
      <button
        type="button"
        className="btn btn-secondary btn-sm"
        aria-label={label}
        title={t("dismissHint")}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const res = await setReportStatus(reportId, "closed");
            if (res.ok) router.refresh();
            else setError(t(`actionErrors.${res.error}`));
          })
        }
      >
        {t("dismiss")}
      </button>
      <span role="status" className="text-sm font-bold text-danger">
        {error}
      </span>
    </span>
  );
}

/**
 * Permanent delete, behind a confirmation dialog that explains what is lost.
 * After deleting, goes to `afterHref` (the inbox) or refreshes the current list.
 */
export function DeleteReportButton({ reportId, label, afterHref }: { reportId: string; label: string; afterHref?: "/staff" }) {
  const t = useTranslations("staff");
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const titleId = useId();
  const bodyId = useId();

  function confirm() {
    setError(undefined);
    startTransition(async () => {
      const res = await deleteReport(reportId);
      if (!res.ok) {
        setError(t(`actionErrors.${res.error}`));
        return;
      }
      dialog.current?.close();
      if (afterHref) router.push(afterHref);
      else router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost btn-sm text-danger"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <CloseIcon />
        <span>{t("delete")}</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-3xl border border-border bg-surface p-6 text-text shadow-2xl backdrop:bg-black/50"
        onClose={() => setError(undefined)}
      >
        <h2 id={titleId} className="text-2xl font-bold">
          {t("deleteTitle")}
        </h2>
        <p id={bodyId} className="mt-3">
          {t("deleteBody")}
        </p>
        {error && (
          <p role="alert" className="field-error">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className="btn btn-secondary" autoFocus onClick={() => dialog.current?.close()} disabled={pending}>
            {t("cancel")}
          </button>
          <button type="button" className="btn btn-danger" onClick={confirm} disabled={pending} aria-disabled={pending}>
            {pending ? t("deleting") : t("deleteConfirm")}
          </button>
        </div>
      </dialog>
    </>
  );
}
