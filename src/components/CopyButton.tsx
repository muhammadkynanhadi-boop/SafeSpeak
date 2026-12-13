"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { CheckIcon, CopyIcon } from "./icons";

type Props = {
  value: string;
  /** Visible label. Defaults to "Copy". */
  label?: string;
  /** Accessible name, when the visible label alone is not specific enough. */
  ariaLabel?: string;
  className?: string;
};

export function CopyButton({ value, label, ariaLabel, className = "btn btn-secondary btn-sm" }: Props) {
  const t = useTranslations("common");
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2500);
  }

  return (
    <>
      <button type="button" onClick={copy} className={className} aria-label={ariaLabel}>
        {state === "copied" ? <CheckIcon /> : <CopyIcon />}
        <span>{state === "copied" ? t("copied") : (label ?? t("copy"))}</span>
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {state === "copied" ? t("copied") : state === "failed" ? t("copyFailed") : ""}
      </span>
    </>
  );
}
