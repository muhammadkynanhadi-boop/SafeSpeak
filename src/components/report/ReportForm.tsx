"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { channels, durations, OTHER_ZONE, reportTypes, settings, site, timeSlots, type ReportType } from "@/config/site";
import { schools } from "@/content/schools";
import { pickL10n } from "@/lib/localize";
import { reportSchema, toFieldErrors, type FieldErrors } from "@/lib/report-schema";
import { submitReport, type SubmitResult } from "@/app/[locale]/report/actions";
import { CopyButton } from "../CopyButton";
import { FeedbackForm } from "../FeedbackForm";
import { SongsPromo } from "../SongsPromo";
import { AlertIcon } from "../icons";
import mascot from "../../../public/brand/mascot.png";
import { AttachmentPicker, type Photo } from "./AttachmentPicker";
import { RadioGroup, ScaleGroup } from "./fields";

type Props = {
  zones: { id: string; name: string }[];
  /** Server-rendered help numbers shown for harassment and urgent reports. */
  urgentNumbers: ReactNode;
};

type Draft = {
  schoolId?: string;
  type?: ReportType;
  zoneId?: string;
  timeSlot?: string;
  score?: number;
  channel?: string;
  duration?: string;
  setting?: string;
  note: string;
};

const fieldOrder: (keyof FieldErrors)[] = ["schoolId", "type", "setting", "zoneId", "channel", "timeSlot", "duration", "score", "note", "attachments"];
const fieldId: Record<keyof FieldErrors, string> = {
  schoolId: "f-school",
  type: "f-type",
  zoneId: "f-zone",
  timeSlot: "f-time",
  score: "f-score",
  channel: "f-channel",
  duration: "f-duration",
  setting: "f-setting",
  note: "f-note",
  attachments: "f-files",
};

/** Keeps only the fields that belong to the chosen report type. */
function toPayload(draft: Draft, language: string) {
  const common = { schoolId: draft.schoolId, type: draft.type, language, note: draft.note };
  switch (draft.type) {
    case "place":
      return { ...common, zoneId: draft.zoneId, timeSlot: draft.timeSlot, score: draft.score };
    case "online":
      return { ...common, channel: draft.channel, duration: draft.duration, score: draft.score };
    case "harassment":
      return {
        ...common,
        setting: draft.setting,
        score: draft.score,
        ...(draft.setting === "campus" ? { zoneId: draft.zoneId || undefined, timeSlot: draft.timeSlot } : {}),
        ...(draft.setting === "online" ? { channel: draft.channel } : {}),
      };
    case "other":
      return { ...common, zoneId: draft.zoneId || undefined, timeSlot: draft.timeSlot };
    default:
      return common;
  }
}

/** Which of the three comforting messages to show after sending ("1" to "3"). */
function comfortKey(code: string) {
  return String((code.charCodeAt(code.length - 1) % 3) + 1) as "1" | "2" | "3";
}

export function ReportForm({ zones, urgentNumbers }: Props) {
  const t = useTranslations("report");
  const tc = useTranslations("common");
  const tf = useTranslations("feedback");
  const locale = useLocale();
  const [step, setStep] = useState<"form" | "done">("form");
  const [draft, setDraft] = useState<Draft>({ note: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string>();
  const [result, setResult] = useState<SubmitResult>();
  const [pending, startTransition] = useTransition();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photosBusy, setPhotosBusy] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [summaryTick, setSummaryTick] = useState(0);

  useEffect(() => {
    if (summaryTick > 0) summaryRef.current?.focus();
  }, [summaryTick]);

  // Move focus to the new screen's heading when the step changes.
  useEffect(() => {
    if (step === "done") headingRef.current?.focus();
  }, [step]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(undefined);
    const payload = toPayload(draft, locale);
    const parsed = reportSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error));
      setSummaryTick((n) => n + 1);
      return;
    }
    setErrors({});
    startTransition(async () => {
      let res: SubmitResult;
      let files: FormData | undefined;
      if (photos.length) {
        files = new FormData();
        photos.forEach((p, i) => files!.append("attachments", p.blob, `photo-${i + 1}.jpg`));
      }
      try {
        res = await submitReport(payload, files);
      } catch {
        res = { ok: false, error: "generic", urgent: false };
      }
      setResult(res);
      if (res.ok) {
        setStep("done");
      } else if (res.error === "validation") {
        setErrors(res.fieldErrors);
        setSummaryTick((n) => n + 1);
      } else {
        setFormError(t(`errors.${res.error}`));
        setSummaryTick((n) => n + 1);
      }
    });
  }

  function reset() {
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setPhotos([]);
    setDraft((d) => ({ note: "", schoolId: d.schoolId }));
    setErrors({});
    setResult(undefined);
    setFormError(undefined);
    setStep("form");
  }

  const errorText = (key: keyof FieldErrors) => {
    const code = errors[key];
    if (!code) return undefined;
    if (code === "noteTooLong") return t("errors.noteTooLong", { max: site.noteMaxLength });
    return t(`errors.${code}`);
  };

  const showUrgent = result && "urgent" in result && result.urgent;

  // ---------- Confirmation ----------
  if (step === "done" && result?.ok) {
    return (
      <div className="flex max-w-3xl flex-col gap-6" aria-live="polite">
        {result.urgent && (
          <section className="callout callout-danger" aria-labelledby="urgent-title">
            <h2 id="urgent-title" className="flex items-center gap-2 text-2xl font-bold">
              <AlertIcon className="text-danger" size={26} />
              {t("urgent.title")}
            </h2>
            <p className="mt-2">{t("urgent.body")}</p>
            {urgentNumbers}
          </section>
        )}
        <section className="card">
          <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold focus:outline-none">
            {t("done.title")}
          </h2>
          <p className="mt-4 font-bold">{t("done.codeLabel")}</p>
          <p className="mt-1 rounded-xl border-2 border-dashed border-brand bg-brand-soft px-4 py-3 font-heading text-3xl font-bold tracking-wide break-all" dir="ltr" lang="en">
            {result.code}
          </p>
          <p className="mt-3 text-muted">{t("done.codeHint")}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <CopyButton value={result.code} label={t("done.copyCode")} className="btn btn-primary" />
            <Link href="/status" className="btn btn-secondary">
              {t("done.checkStatus")}
            </Link>
            <button type="button" className="btn btn-ghost" onClick={reset}>
              {t("done.another")}
            </button>
          </div>
          <p className="mt-6 text-base text-muted">{t("done.next")}</p>
        </section>
        <figure className="callout callout-info flex items-center gap-4 sm:gap-6">
          <div className="flex-1">
            <figcaption className="font-bold">{t("done.comfortLabel")}</figcaption>
            <blockquote className="mt-2 flex gap-3 font-heading text-xl leading-snug sm:text-2xl">
              <span aria-hidden="true" className="text-4xl leading-none text-brand">
                “
              </span>
              {/* One of three messages, picked from the code so it stays the same on re-render. */}
              <p>{t(`done.comfort.${comfortKey(result.code)}`)}</p>
            </blockquote>
          </div>
          {/* The SafeSpeak bear waving: decorative, so no alt text. */}
          <Image src={mascot} alt="" sizes="128px" className="h-28 w-auto flex-none sm:h-36" />
        </figure>
        <FeedbackForm source="after_report" title={tf("afterReportTitle")} lead={tf("afterReportLead")} />
        <SongsPromo />
      </div>
    );
  }

  // ---------- Form ----------
  const errorKeys = fieldOrder.filter((k) => errors[k]);
  const zoneOptions = (
    <>
      {zones.map((z) => (
        <option key={z.id} value={z.id}>
          {z.name}
        </option>
      ))}
      <option value={OTHER_ZONE}>{t("zone.unknown")}</option>
    </>
  );
  const timeOptions = timeSlots.map((s) => ({ value: s, label: t(`time.${s}`) }));
  const channelOptions = channels.map((c) => ({ value: c, label: t(`channel.${c}`) }));
  const scaleWords = {
    "1": t("scale.1"),
    "2": t("scale.2"),
    "3": t("scale.3"),
    "4": t("scale.4"),
    "5": t("scale.5"),
  };
  const noteRequired = draft.type === "other";
  const remaining = site.noteMaxLength - draft.note.length;

  const zoneSelect = (required: boolean) => (
    <div>
      <label htmlFor="f-zone" className="field-label text-lg">
        {t("zone.label")}
        {!required && <span className="font-normal text-muted"> ({tc("optional")})</span>}
      </label>
      <select
        id="f-zone"
        className="input"
        value={draft.zoneId ?? ""}
        onChange={(e) => set("zoneId", e.target.value)}
        aria-invalid={errors.zoneId ? true : undefined}
        aria-describedby={errors.zoneId ? "f-zone-error" : undefined}
        required={required}
      >
        <option value="">{t("zone.placeholder")}</option>
        {zoneOptions}
      </select>
      {errors.zoneId && (
        <p id="f-zone-error" className="field-error">
          {errorText("zoneId")}
        </p>
      )}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-3xl flex-col gap-8">
      {(errorKeys.length > 0 || formError) && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="callout callout-danger focus:outline-none">
          {formError ? (
            <p className="font-bold">{formError}</p>
          ) : (
            <>
              <p className="font-bold">{t("errors.summary")}</p>
              <ul className="mt-2 list-disc pl-6">
                {errorKeys.map((k) => (
                  <li key={k}>
                    <a href={`#${fieldId[k]}`}>{errorText(k)}</a>
                  </li>
                ))}
              </ul>
            </>
          )}
          {showUrgent && !result?.ok && (
            <div className="mt-4">
              <p className="font-bold">{t("urgent.title")}</p>
              <p>{t("urgent.body")}</p>
              {urgentNumbers}
            </div>
          )}
        </div>
      )}

      <RadioGroup
        id="f-school"
        name="schoolId"
        legend={t("school.legend")}
        options={schools.map((sc) => ({ value: sc.id, label: pickL10n(sc.name, locale), hint: t(`school.country${sc.country}`) }))}
        value={draft.schoolId}
        onChange={(v) => set("schoolId", v)}
        error={errorText("schoolId")}
        columns={2}
      >
        <p className="field-hint">{t("school.hint")}</p>
      </RadioGroup>

      <RadioGroup
        id="f-type"
        name="type"
        legend={t("type.legend")}
        options={reportTypes.map((rt) => ({ value: rt, label: t(`type.${rt}`), hint: t(`type.${rt}Hint`) }))}
        value={draft.type}
        onChange={(v) => {
          setDraft((d) => ({ note: d.note, schoolId: d.schoolId, type: v as ReportType }));
          setErrors({});
        }}
        error={errorText("type")}
        columns={2}
      />

      {draft.type === "harassment" && (
        <section className="callout callout-danger" aria-labelledby="harassment-help">
          <h2 id="harassment-help" className="text-xl font-bold">
            {t("harassmentHelp.title")}
          </h2>
          <p className="mt-1">{t("harassmentHelp.body")}</p>
          {urgentNumbers}
        </section>
      )}

      {draft.type === "place" && (
        <>
          {zoneSelect(true)}
          <RadioGroup id="f-time" name="timeSlot" legend={t("time.legend")} options={timeOptions} value={draft.timeSlot} onChange={(v) => set("timeSlot", v)} error={errorText("timeSlot")} columns={2} />
          <ScaleGroup id="f-score" legend={t("safety.legend")} words={scaleWords} value={draft.score} onChange={(v) => set("score", v)} error={errorText("score")} />
        </>
      )}

      {draft.type === "online" && (
        <>
          <RadioGroup id="f-channel" name="channel" legend={t("channel.legend")} options={channelOptions} value={draft.channel} onChange={(v) => set("channel", v)} error={errorText("channel")} columns={2}>
            <p className="field-hint">{t("channel.noNames")}</p>
          </RadioGroup>
          <RadioGroup
            id="f-duration"
            name="duration"
            legend={t("duration.legend")}
            options={durations.map((d) => ({ value: d, label: t(`duration.${d}`) }))}
            value={draft.duration}
            onChange={(v) => set("duration", v)}
            error={errorText("duration")}
            columns={2}
          />
          <ScaleGroup id="f-score" legend={t("seriousness.legend")} words={scaleWords} value={draft.score} onChange={(v) => set("score", v)} error={errorText("score")} />
        </>
      )}

      {draft.type === "harassment" && (
        <>
          <RadioGroup
            id="f-setting"
            name="setting"
            legend={t("setting.legend")}
            options={settings.map((s) => ({ value: s, label: t(`setting.${s}`) }))}
            value={draft.setting}
            onChange={(v) => set("setting", v)}
            error={errorText("setting")}
            columns={2}
          />
          {draft.setting === "campus" && (
            <>
              {zoneSelect(false)}
              <RadioGroup id="f-time" name="timeSlot" legend={t("time.legend")} optionalLabel={tc("optional")} options={timeOptions} value={draft.timeSlot} onChange={(v) => set("timeSlot", v)} columns={2} />
            </>
          )}
          {draft.setting === "online" && (
            <RadioGroup id="f-channel" name="channel" legend={t("channel.legend")} optionalLabel={tc("optional")} options={channelOptions} value={draft.channel} onChange={(v) => set("channel", v)} columns={2}>
              <p className="field-hint">{t("channel.noNames")}</p>
            </RadioGroup>
          )}
          <ScaleGroup id="f-score" legend={t("seriousness.legend")} words={scaleWords} value={draft.score} onChange={(v) => set("score", v)} error={errorText("score")} />
        </>
      )}

      {draft.type === "other" && (
        <>
          {zoneSelect(false)}
          <RadioGroup id="f-time" name="timeSlot" legend={t("time.legend")} optionalLabel={tc("optional")} options={timeOptions} value={draft.timeSlot} onChange={(v) => set("timeSlot", v)} columns={2} />
        </>
      )}

      {draft.type && (
        <div>
          <label htmlFor="f-note" className="field-label text-lg">
            {noteRequired ? t("note.labelRequired") : t("note.label")}
            {!noteRequired && <span className="font-normal text-muted"> ({tc("optional")})</span>}
          </label>
          <textarea
            id="f-note"
            className="input"
            rows={5}
            maxLength={site.noteMaxLength}
            value={draft.note}
            onChange={(e) => set("note", e.target.value)}
            aria-invalid={errors.note ? true : undefined}
            aria-describedby={`f-note-count${errors.note ? " f-note-error" : ""}`}
            required={noteRequired}
            autoComplete="off"
            spellCheck
          />
          <p id="f-note-count" className={`mt-1 text-base ${remaining <= 50 ? "font-bold text-text" : "text-muted"}`}>
            {t("note.counter", { count: draft.note.length, max: site.noteMaxLength })}
          </p>
          {/* Announce only near the limit, not on every key press. */}
          <p className="sr-only" aria-live="polite">
            {remaining <= 50 ? t("note.counter", { count: draft.note.length, max: site.noteMaxLength }) : ""}
          </p>
          {errors.note && (
            <p id="f-note-error" className="field-error">
              {errorText("note")}
            </p>
          )}
        </div>
      )}

      {draft.type && (
        <AttachmentPicker
          photos={photos}
          onChange={(next) => {
            setPhotos(next);
            if (errors.attachments) setErrors((e) => ({ ...e, attachments: undefined }));
          }}
          onBusyChange={setPhotosBusy}
          error={errorText("attachments")}
        />
      )}

      {draft.type && (
        <div>
          <button
            type="submit"
            className="btn btn-primary w-full text-lg sm:w-auto"
            disabled={pending || photosBusy}
            aria-disabled={pending || photosBusy}
          >
            {pending ? t("sending") : t("submit")}
          </button>
          <p className="sr-only" aria-live="polite">
            {pending ? t("sending") : ""}
          </p>
        </div>
      )}
    </form>
  );
}
