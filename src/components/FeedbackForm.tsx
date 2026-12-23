"use client";

import { useEffect, useId, useRef, useState, useTransition, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { site } from "@/config/site";
import { feedbackError, feedbackSchema, type FeedbackSource } from "@/lib/feedback-schema";
import { submitFeedback, type FeedbackResult } from "@/app/[locale]/feedback/actions";
import { ScaleGroup } from "./report/fields";

type Props = {
  source: FeedbackSource;
  /** Heading level-2 text; the form has its own heading so it can sit inside other pages. */
  title: string;
  lead?: string;
};

/** Kritik dan saran: an optional rating and a message. Anonymous and never linked to a report. */
export function FeedbackForm({ source, title, lead }: Props) {
  const t = useTranslations("feedback");
  const tc = useTranslations("common");
  const locale = useLocale();
  const id = useId();
  const [rating, setRating] = useState<number>();
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();
  const thanksRef = useRef<HTMLHeadingElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (sent) thanksRef.current?.focus();
  }, [sent]);

  const errorText = (code: Exclude<FeedbackResult, { ok: true }>["error"]) =>
    code === "tooLong" ? t("errors.tooLong", { max: site.feedbackMaxLength }) : t(`errors.${code}`);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const payload = { source, rating, message, language: locale };
    const parsed = feedbackSchema.safeParse(payload);
    if (!parsed.success) {
      setError(errorText(feedbackError(parsed.error) ?? "generic"));
      messageRef.current?.focus();
      return;
    }
    setError(undefined);
    startTransition(async () => {
      let res: FeedbackResult;
      try {
        res = await submitFeedback(payload);
      } catch {
        res = { ok: false, error: "generic" };
      }
      if (res.ok) setSent(true);
      else setError(errorText(res.error));
    });
  }

  function reset() {
    setRating(undefined);
    setMessage("");
    setError(undefined);
    setSent(false);
  }

  if (sent) {
    return (
      <section className="card" aria-live="polite">
        <h2 ref={thanksRef} tabIndex={-1} className="text-2xl font-bold focus:outline-none">
          {t("thanksTitle")}
        </h2>
        <p className="mt-2 text-muted">{t("thanksBody")}</p>
        <button type="button" className="btn btn-ghost mt-4" onClick={reset}>
          {t("sendAnother")}
        </button>
      </section>
    );
  }

  const messageId = `${id}-message`;
  const remaining = site.feedbackMaxLength - message.length;

  return (
    <section className="card" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="text-2xl font-bold">
        {title}
      </h2>
      {lead && <p className="mt-2 text-muted">{lead}</p>}
      <form onSubmit={onSubmit} noValidate className="mt-6 flex flex-col gap-6">
        <ScaleGroup
          id={`${id}-rating`}
          legend={`${t("ratingLegend")} (${tc("optional")})`}
          words={{ "1": t("rating.1"), "2": t("rating.2"), "3": t("rating.3"), "4": t("rating.4"), "5": t("rating.5") }}
          value={rating}
          onChange={setRating}
        />
        <div>
          <label htmlFor={messageId} className="field-label text-lg">
            {t("messageLabel")}
          </label>
          <p id={`${messageId}-hint`} className="field-hint">
            {t("messageHint")}
          </p>
          <textarea
            ref={messageRef}
            id={messageId}
            className="input"
            rows={5}
            maxLength={site.feedbackMaxLength}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (error) setError(undefined);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={`${messageId}-hint ${messageId}-count${error ? ` ${messageId}-error` : ""}`}
            required
            autoComplete="off"
            spellCheck
          />
          <p id={`${messageId}-count`} className={`mt-1 text-base ${remaining <= 50 ? "font-bold text-text" : "text-muted"}`}>
            {t("counter", { count: message.length, max: site.feedbackMaxLength })}
          </p>
          {error && (
            <p id={`${messageId}-error`} className="field-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <div>
          <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={pending} aria-disabled={pending}>
            {pending ? t("sending") : t("submit")}
          </button>
          <p className="sr-only" aria-live="polite">
            {pending ? t("sending") : ""}
          </p>
        </div>
      </form>
    </section>
  );
}
