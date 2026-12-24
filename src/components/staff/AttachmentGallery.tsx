"use client";

import { useState } from "react";

type Props = {
  urls: string[];
  labels: { title: string; hint: string; show: string; hide: string; open: string; alt: string };
};

/**
 * The reporter's photos for staff. They stay blurred until staff choose to look, so nobody
 * sees a distressing picture by surprise or over a shoulder.
 */
export function AttachmentGallery({ urls, labels }: Props) {
  const [shown, setShown] = useState(false);
  const n = (text: string, i: number) => text.replace("{n}", String(i + 1));

  return (
    <section className="card" aria-labelledby="attachments-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="attachments-title" className="text-xl font-bold">
            {labels.title}
          </h2>
          <p className="mt-1 text-muted">{labels.hint}</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" aria-pressed={shown} onClick={() => setShown((s) => !s)}>
          {shown ? labels.hide : labels.show}
        </button>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {urls.map((url, i) => (
          <li key={url}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={n(labels.open, i)}
              className="block overflow-hidden rounded-xl border border-border bg-surface-2"
              onClick={() => setShown(true)}
            >
              {/* Served by our own staff-only route, which next/image cannot fetch with the staff session. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={n(labels.alt, i)}
                className={`aspect-square w-full object-cover transition-[filter] ${shown ? "" : "blur-xl"}`}
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
