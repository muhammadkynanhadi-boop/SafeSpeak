"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CopyIcon, KeyIcon, MapIcon, PencilIcon } from "./icons";

const steps = [
  { key: "report", Icon: PencilIcon },
  { key: "code", Icon: KeyIcon },
  { key: "patterns", Icon: MapIcon },
] as const;
type StepKey = (typeof steps)[number]["key"];

/**
 * The three steps of SafeSpeak as tabs inside a big frame, each with a small picture of
 * that step. The pictures are examples only (marked as such) and hidden from screen
 * readers; the caption above each one says the same thing in words.
 */
export function HowItWorksTabs() {
  const t = useTranslations("home.tabs");
  const tr = useTranslations("report");
  const tc = useTranslations("common");
  const [active, setActive] = useState<StepKey>("report");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const last = steps.length - 1;
    const next = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    setActive(steps[next].key);
    tabRefs.current[next]?.focus();
  }

  const pictures: Record<StepKey, ReactNode> = {
    report: (
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-5 shadow-sm">
        <p className="font-bold">{tr("type.legend")}</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {(["place", "online", "harassment", "other"] as const).map((k) => (
            <li
              key={k}
              className={`rounded-2xl border-2 px-3 py-2 text-base ${k === "place" ? "border-brand bg-brand-soft font-bold" : "border-border"}`}
            >
              {tr(`type.${k}`)}
            </li>
          ))}
        </ul>
        <span className="btn btn-primary btn-sm mt-4 w-full">{tr("submit")}</span>
      </div>
    ),
    code: (
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-5 shadow-sm">
        <p className="text-base text-muted">{tr("done.codeLabel")}</p>
        <p className="mt-2 rounded-2xl bg-surface-2 px-4 py-3 font-mono text-lg font-bold break-all">teal-river-swift-eagle-4821</p>
        <span className="btn btn-soft btn-sm mt-4">
          <CopyIcon size={18} />
          {tc("copy")}
        </span>
      </div>
    ),
    patterns: (
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-5 shadow-sm">
        <div className="grid grid-cols-5 gap-1.5">
          {[1, 2, 1, 3, 1, 2, 4, 5, 2, 1, 1, 3, 4, 2, 1, 1, 1, 2, 3, 1].map((h, i) => (
            <span key={i} className={`heat-${h} aspect-square rounded-md`} />
          ))}
        </div>
      </div>
    ),
  };

  return (
    <div className="frame">
      <div className="frame-inner relative bg-surface-2/60">
        <div role="tablist" aria-label={t("label")} className="grid grid-cols-3 gap-1 border-b border-border px-2 pt-4 sm:px-6">
          {steps.map(({ key, Icon }, i) => {
            const selected = key === active;
            return (
              <button
                key={key}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${base}-tab-${key}`}
                aria-selected={selected}
                aria-controls={`${base}-panel-${key}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(key)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={`flex min-h-11 flex-col items-center gap-2 rounded-t-2xl px-1 pt-2 pb-3 text-base font-semibold transition-colors ${
                  selected ? "text-pop-text" : "text-muted hover:text-text"
                }`}
              >
                <span
                  className={`flex size-12 items-center justify-center rounded-2xl transition-colors ${
                    selected ? "bg-pop text-on-pop" : "bg-surface text-text shadow-sm"
                  }`}
                >
                  <Icon size={24} />
                </span>
                <span>{t(`${key}.label`)}</span>
                <span className={`h-1 w-10 rounded-full ${selected ? "bg-pop" : "bg-transparent"}`} aria-hidden="true" />
              </button>
            );
          })}
        </div>
        {steps.map(({ key }) => (
          <div
            key={key}
            role="tabpanel"
            id={`${base}-panel-${key}`}
            aria-labelledby={`${base}-tab-${key}`}
            hidden={key !== active}
            className="grid gap-6 p-5 sm:p-8 md:grid-cols-[1fr_1.1fr] md:items-center"
          >
            <div>
              <h3 className="text-3xl font-semibold">{t(`${key}.title`)}</h3>
              <p className="mt-3 text-lg text-muted">{t(`${key}.body`)}</p>
            </div>
            <div className="flex min-h-64 flex-col items-center justify-center gap-3" aria-hidden="true">
              <span className="pill self-end">{t("example")}</span>
              {pictures[key]}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
