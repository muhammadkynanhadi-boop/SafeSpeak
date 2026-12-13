import { useTranslations } from "next-intl";
import type { ZoneRank } from "@/lib/aggregate";

type Props = {
  ranking: ZoneRank[];
  /** Zone id to display name in the current language. */
  names: Record<string, string>;
  /** Show only the first n areas. */
  limit?: number;
};

/**
 * Areas ordered from most to fewest reports. Every row prints its number, so the
 * bar is never the only signal. Areas under the minimum are not listed at all.
 */
export function ZoneRanking({ ranking, names, limit }: Props) {
  const t = useTranslations("map");
  const tr = useTranslations("report.time");
  const rows = limit ? ranking.slice(0, limit) : ranking;
  const max = Math.max(1, ...rows.map((r) => r.count));

  if (rows.length === 0) return <p className="text-muted">{t("rankingEmpty")}</p>;

  return (
    <ol className="flex flex-col gap-4">
      {rows.map((row, i) => (
        <li key={row.zoneId} className="flex gap-4">
          <span
            className="flex size-10 flex-none items-center justify-center rounded-full bg-brand font-heading text-lg font-bold text-on-brand"
            aria-hidden="true"
          >
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="text-lg font-bold">{names[row.zoneId] ?? row.zoneId}</span>
              <span className="font-bold tabular-nums">{t("count", { count: row.count })}</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
              <div className="h-full rounded-full bg-accent" style={{ width: `${(row.count / max) * 100}%` }} />
            </div>
            {row.peakSlot && (
              <p className="mt-1 text-base text-muted">{t("rankingPeak", { time: tr(row.peakSlot) })}</p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
