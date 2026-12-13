"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { statuses } from "@/config/site";
import { useRouter } from "@/i18n/navigation";
import { setReportStatus } from "@/app/[locale]/staff/actions";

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
