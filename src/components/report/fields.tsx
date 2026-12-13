"use client";

import type { ReactNode } from "react";

export type Option = { value: string; label: string; hint?: string };

type GroupProps = {
  id: string;
  name: string;
  legend: string;
  options: Option[];
  value: string | undefined;
  onChange: (value: string) => void;
  error?: string;
  optionalLabel?: string;
  columns?: 1 | 2;
  children?: ReactNode;
};

/** A labelled group of radio "cards". Every option is a 48px+ target. */
export function RadioGroup({ id, name, legend, options, value, onChange, error, optionalLabel, columns = 1, children }: GroupProps) {
  const errorId = `${id}-error`;
  return (
    <fieldset
      id={id}
      role="radiogroup"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      tabIndex={-1}
      className="focus:outline-none"
    >
      <legend className="field-label text-lg">
        {legend}
        {optionalLabel && <span className="font-normal text-muted"> ({optionalLabel})</span>}
      </legend>
      {children}
      <div className={`grid gap-2 ${columns === 2 ? "sm:grid-cols-2" : ""}`}>
        {options.map((opt) => {
          const optId = `${id}-${opt.value}`;
          return (
            <label key={opt.value} htmlFor={optId} className="choice">
              <input
                id={optId}
                type="radio"
                name={name}
                value={opt.value}
                checked={value === opt.value}
                onChange={() => onChange(opt.value)}
                aria-describedby={opt.hint ? `${optId}-hint` : undefined}
              />
              <span className="flex flex-col">
                <span className="font-bold">{opt.label}</span>
                {opt.hint && (
                  <span id={`${optId}-hint`} className="text-base text-muted">
                    {opt.hint}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** 1 to 5 scale. Each choice says its number and a word, so it never relies on position or colour. */
export function ScaleGroup({
  id,
  legend,
  words,
  value,
  onChange,
  error,
}: {
  id: string;
  legend: string;
  words: Record<"1" | "2" | "3" | "4" | "5", string>;
  value: number | undefined;
  onChange: (value: number) => void;
  error?: string;
}) {
  const errorId = `${id}-error`;
  return (
    <fieldset
      id={id}
      role="radiogroup"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errorId : undefined}
      tabIndex={-1}
      className="focus:outline-none"
    >
      <legend className="field-label text-lg">{legend}</legend>
      <div className="grid grid-cols-5 gap-2">
        {(["1", "2", "3", "4", "5"] as const).map((n) => {
          const optId = `${id}-${n}`;
          return (
            <label
              key={n}
              htmlFor={optId}
              className="choice flex-col items-center gap-1 px-1 text-center"
            >
              <input
                id={optId}
                type="radio"
                name={id}
                value={n}
                checked={value === Number(n)}
                onChange={() => onChange(Number(n))}
                className="m-0"
              />
              <span className="font-heading text-xl font-bold">{n}</span>
              <span className="text-sm leading-tight">{words[n]}</span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
