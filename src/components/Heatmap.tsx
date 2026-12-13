import { useTranslations } from "next-intl";
import { timeSlots } from "@/config/site";
import { heatStep, type HeatCell } from "@/lib/aggregate";

type Props = {
  zones: { id: string; name: string }[];
  cells: HeatCell[];
};

/**
 * Zone x time-of-day table. Every visible cell prints its number (colour is never
 * the only signal); cells under the minimum say "Not enough reports yet".
 */
export function Heatmap({ zones, cells }: Props) {
  const t = useTranslations("map");
  const tr = useTranslations("report.time");
  const byKey = new Map(cells.map((c) => [`${c.zoneId}|${c.slot}`, c.count]));
  const max = Math.max(0, ...cells.map((c) => c.count ?? 0));

  return (
    <figure>
      <div className="overflow-x-auto rounded-xl border border-border" role="region" aria-labelledby="heat-caption" tabIndex={0}>
        <table className="w-full min-w-[34rem] border-collapse text-base">
          <caption id="heat-caption" className="sr-only">
            {t("heatCaption")}
          </caption>
          <thead>
            <tr>
              <th scope="col" className="bg-surface-2 p-3 text-left">
                {t("area")}
              </th>
              {timeSlots.map((slot) => (
                <th key={slot} scope="col" className="bg-surface-2 p-3 text-left align-bottom text-sm leading-snug">
                  {tr(slot)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {zones.map((zone) => (
              <tr key={zone.id} className="border-t border-border">
                <th scope="row" className="bg-surface p-3 text-left font-bold">
                  {zone.name}
                </th>
                {timeSlots.map((slot) => {
                  const count = byKey.get(`${zone.id}|${slot}`) ?? null;
                  if (count === null) {
                    return (
                      <td key={slot} className="heat-hidden border-l border-border p-3 text-sm">
                        <span aria-hidden="true">{t("notEnoughShort")}</span>
                        <span className="sr-only">{t("notEnough")}</span>
                      </td>
                    );
                  }
                  return (
                    <td key={slot} className={`heat-${heatStep(count, max)} border-l border-border p-3 text-lg font-bold tabular-nums`}>
                      {count}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center gap-3 text-base text-muted">
        <span className="font-bold text-text">{t("legend")}:</span>
        <span>{t("fewer")}</span>
        <span className="flex" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n} className={`heat-${n} inline-block h-6 w-8 border border-border`} />
          ))}
        </span>
        <span>{t("more")}</span>
        <span className="flex items-center gap-2">
          <span className="heat-hidden inline-block h-6 w-8 border border-border" aria-hidden="true" />
          {t("notEnough")}
        </span>
      </figcaption>
    </figure>
  );
}
