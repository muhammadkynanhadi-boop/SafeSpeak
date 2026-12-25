"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { statuses } from "@/config/site";
import { checkStatus, type StatusResult } from "@/app/[locale]/status/actions";
import { followUpCodeSchema } from "@/lib/report-schema";
import { SongsPromo } from "./SongsPromo";

export function StatusForm() {
  const t = useTranslations("status");
  const locale = useLocale();
  const [code, setCode] = useState("");
  const [result, setResult] = useState<StatusResult>();
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const fmt = (iso: string) => new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(iso));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!followUpCodeSchema.safeParse(code).success) {
      setResult({ ok: false, error: "invalid" });
      inputRef.current?.focus();
      return;
    }
    startTransition(async () => {
      try {
        const res = await checkStatus(code);
        setResult(res);
      } catch {
        setResult({ ok: false, error: "error" });
      }
    });
  }

  const error = result && !result.ok ? result.error : undefined;

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <form onSubmit={onSubmit} noValidate className="card">
        <label htmlFor="code" className="field-label text-lg">
          {t("label")}
        </label>
        <p id="code-hint" className="field-hint">
          {t("hint")}
        </p>
        <input
          ref={inputRef}
          id="code"
          name="code"
          className="input font-heading text-xl tracking-wide"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          inputMode="text"
          lang="en"
          dir="ltr"
          aria-invalid={error === "invalid" ? true : undefined}
          aria-describedby={`code-hint${error ? " code-error" : ""}`}
        />
        <button type="submit" className="btn btn-primary mt-4" disabled={pending}>
          {pending ? t("checking") : t("submit")}
        </button>
      </form>

      <div aria-live="polite" role="status">
        {error && (
          <p id="code-error" className="callout callout-danger font-bold">
            {t(error)}
          </p>
        )}
        {result?.ok && (
          <section className="card" aria-labelledby="result-title">
            <h2 id="result-title" className="text-2xl font-bold">
              {t("resultTitle")}
            </h2>
            <p className="mt-1 text-muted">{t("sentOn", { date: fmt(result.createdAt) })}</p>

            <h3 className="mt-6 text-lg font-bold">{t("statusLabel")}</h3>
            <ol className="mt-3 grid gap-2 sm:grid-cols-4">
              {statuses.map((s, i) => {
                const reached = statuses.indexOf(result.status) >= i;
                const current = result.status === s;
                return (
                  <li
                    key={s}
                    aria-current={current ? "step" : undefined}
                    className={`rounded-xl border-2 p-3 ${
                      current ? "border-brand bg-brand-soft" : reached ? "border-border-strong" : "border-dashed border-border text-muted"
                    }`}
                  >
                    <span className="block font-bold">{t(s)}</span>
                    {current && <span className="mt-1 block text-base">{t(`${s}Hint`)}</span>}
                  </li>
                );
              })}
            </ol>
          </section>
        )}
      </div>
      {/* Outside the live region, so screen readers announce only the status. */}
      {result?.ok && <SongsPromo />}
    </div>
  );
}
