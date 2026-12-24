"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { DownloadIcon } from "../icons";

/**
 * "Download PDF" for a staff report. It opens the browser's print window, where staff choose
 * "Save as PDF". This keeps every language (including Chinese) rendered by the browser's own
 * fonts, with no PDF library in the bundle. The print layout lives in globals.css (@media print).
 */
export function PrintButton({ label, hint }: { label: string; hint: string }) {
  return (
    <div className="flex flex-col items-start gap-1 sm:items-end print:hidden">
      <button type="button" className="btn btn-secondary" onClick={() => window.print()} aria-describedby="print-hint">
        <DownloadIcon />
        <span>{label}</span>
      </button>
      <p id="print-hint" className="text-sm text-muted">
        {hint}
      </p>
    </div>
  );
}

/**
 * Print-only stamp: who downloaded the report and when. The time is taken when printing starts
 * (also for Ctrl/Cmd+P), and the page title is swapped so the suggested file name is useful.
 */
export function PrintStamp({ template, fileName }: { template: string; fileName: string }) {
  const locale = useLocale();
  const [printedAt, setPrintedAt] = useState<Date>();

  useEffect(() => {
    let savedTitle: string | undefined;
    const before = () => {
      setPrintedAt(new Date());
      savedTitle = document.title;
      document.title = fileName;
    };
    const after = () => {
      if (savedTitle !== undefined) document.title = savedTitle;
      savedTitle = undefined;
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
      after();
    };
  }, [fileName]);

  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(printedAt ?? new Date());
  return <span suppressHydrationWarning>{template.replace("{date}", date)}</span>;
}
