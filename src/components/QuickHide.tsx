"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { EyeOffIcon } from "./icons";

const QuickHideContext = createContext<() => void>(() => {});

/** Fired on window the moment Quick hide covers the screen, before React re-renders. */
export const QUICK_HIDE_EVENT = "safespeak:quickhide";

/** The Quick hide action, for pages that need their own button (for example inside a full-screen player). */
export function useQuickHide(): () => void {
  return useContext(QuickHideContext);
}

/**
 * Covers the whole screen with a neutral, blank "notes" page.
 * Triggered by the Quick hide button or the Esc key (unless another component
 * already handled Esc, for example to close the menu).
 */
export function QuickHideProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("quickHide");
  const [hidden, setHidden] = useState(false);
  const previousTitle = useRef<string>("");
  const continueRef = useRef<HTMLButtonElement>(null);

  const hide = useCallback(() => {
    // Lets pages stop sound or video at once (the Songs page pauses its music).
    window.dispatchEvent(new Event(QUICK_HIDE_EVENT));
    previousTitle.current = document.title;
    document.title = t("coverTitle");
    setHidden(true);
  }, [t]);

  const reveal = useCallback(() => {
    document.title = previousTitle.current;
    setHidden(false);
  }, []);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !event.defaultPrevented && !hidden) {
        hide();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hidden, hide]);

  useEffect(() => {
    const app = document.getElementById("app");
    if (!app) return;
    if (hidden) {
      app.setAttribute("inert", "");
      continueRef.current?.focus();
    } else {
      app.removeAttribute("inert");
    }
  }, [hidden]);

  return (
    <QuickHideContext.Provider value={hide}>
      {children}
      {hidden &&
        createPortal(
          <div
            data-testid="quick-hide-cover"
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 2147483647,
              background: "#ffffff",
              color: "#5f6368",
              fontFamily: "system-ui, sans-serif",
              display: "flex",
              flexDirection: "column",
              padding: "2rem",
            }}
          >
            <p style={{ fontSize: "1.5rem", color: "#202124", margin: 0 }}>{t("coverTitle")}</p>
            <p style={{ marginTop: "1rem" }}>{t("coverText")}</p>
            <button
              ref={continueRef}
              type="button"
              onClick={reveal}
              style={{
                marginTop: "auto",
                alignSelf: "flex-start",
                minHeight: 44,
                minWidth: 44,
                padding: "0.5rem 1rem",
                border: "1px solid #dadce0",
                borderRadius: 8,
                background: "#ffffff",
                color: "#3c4043",
                font: "inherit",
                cursor: "pointer",
              }}
            >
              {t("return")}
            </button>
          </div>,
          document.body,
        )}
    </QuickHideContext.Provider>
  );
}

export function QuickHideButton({ floating = false }: { floating?: boolean }) {
  const t = useTranslations("quickHide");
  const hide = useContext(QuickHideContext);
  const className = floating
    ? "btn btn-secondary btn-sm fixed right-4 bottom-4 z-50 shadow-lg sm:hidden print:hidden"
    : "btn btn-secondary btn-sm hidden whitespace-nowrap sm:inline-flex";
  return (
    <button type="button" onClick={hide} className={className} title={t("hint")}>
      <EyeOffIcon />
      <span>{t("button")}</span>
      <span className="sr-only">. {t("hint")}</span>
    </button>
  );
}
