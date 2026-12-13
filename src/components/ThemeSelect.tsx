"use client";

import { useEffect, useId, useState } from "react";
import { useTranslations } from "next-intl";

type Theme = "system" | "light" | "dark";
const KEY = "ss-theme";

/**
 * Stored in localStorage on the device only (never sent to the server).
 * The matching pre-paint script lives in themeScript below.
 */
export function ThemeSelect() {
  const t = useTranslations("nav");
  const id = useId();
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    const stored = document.documentElement.dataset.theme;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with the pre-paint script
    if (stored === "light" || stored === "dark") setTheme(stored);
  }, []);

  function change(next: Theme) {
    setTheme(next);
    const root = document.documentElement;
    try {
      if (next === "system") {
        delete root.dataset.theme;
        localStorage.removeItem(KEY);
      } else {
        root.dataset.theme = next;
        localStorage.setItem(KEY, next);
      }
    } catch {
      /* storage can be blocked; the theme still applies for this page view */
    }
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-base font-bold">
        {t("theme")}
      </label>
      <select
        id={id}
        value={theme}
        onChange={(e) => change(e.target.value as Theme)}
        className="input w-auto py-1"
      >
        <option value="system">{t("themeSystem")}</option>
        <option value="light">{t("themeLight")}</option>
        <option value="dark">{t("themeDark")}</option>
      </select>
    </div>
  );
}

/** Runs before first paint to avoid a flash of the wrong theme. Its hash is allowed in the CSP. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}})()`;
