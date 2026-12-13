import { useTranslations } from "next-intl";
import { channels } from "@/config/site";
import type { ChannelBar } from "@/lib/aggregate";

/** Horizontal bar chart as a table: the number is always printed next to the bar. */
export function ChannelChart({ bars }: { bars: ChannelBar[] }) {
  const t = useTranslations("map");
  const tc = useTranslations("report.channel");
  const byChannel = new Map(bars.map((b) => [b.channel, b.count]));
  const max = Math.max(1, ...bars.map((b) => b.count ?? 0));

  return (
    <table className="w-full border-collapse text-base">
      <caption className="sr-only">{t("channelCaption")}</caption>
      <tbody>
        {channels.map((channel) => {
          const count = byChannel.get(channel) ?? null;
          return (
            <tr key={channel} className="border-t border-border first:border-t-0">
              <th scope="row" className="w-2/5 py-3 pr-3 text-left align-middle font-bold">
                {tc(channel)}
              </th>
              <td className="py-3 align-middle">
                {count === null ? (
                  <span className="heat-hidden inline-flex min-h-8 items-center rounded-md px-3 text-sm">{t("notEnough")}</span>
                ) : (
                  <span className="flex items-center gap-3">
                    <span
                      className="block h-8 rounded-md bg-brand"
                      style={{ width: `${Math.max(4, (count / max) * 100)}%` }}
                      aria-hidden="true"
                    />
                    <span className="font-bold tabular-nums">{t("count", { count })}</span>
                  </span>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
