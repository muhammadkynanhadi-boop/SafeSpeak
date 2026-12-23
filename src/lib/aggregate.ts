/**
 * Small-number suppression for public statistics.
 * The database functions already drop counts below the minimum before they
 * leave the server; these helpers repeat the rule so the UI can never show them.
 */
export function suppress(count: number, min: number): number | null {
  return count >= min ? count : null;
}

export type HeatStep = 1 | 2 | 3 | 4 | 5;

/**
 * Fixed colour bands for the heatmap: white 0, light cream 1-5, dark cream 6-10,
 * brown 11-20, dark brown over 20. `label` is the range shown in the legend.
 */
export const heatBands: { step: HeatStep; upTo: number; label: string }[] = [
  { step: 1, upTo: 0, label: "0" },
  { step: 2, upTo: 5, label: "1–5" },
  { step: 3, upTo: 10, label: "6–10" },
  { step: 4, upTo: 20, label: "11–20" },
  { step: 5, upTo: Infinity, label: ">20" },
];

/** Maps a visible count to its fixed colour band (see heatBands). */
export function heatStep(count: number): HeatStep {
  return heatBands.find((b) => count <= b.upTo)!.step;
}

export type HeatCell = { zoneId: string; slot: string; count: number | null };
export type ChannelBar = { channel: string; count: number | null };

export type ZoneTotal = { zoneId: string; count: number };
export type ZoneRank = { zoneId: string; count: number; peakSlot: string | null };

/**
 * Areas ordered from most to fewest reports, for the "most reported areas" list.
 * Totals and cells are already suppressed; the peak time is the busiest visible cell,
 * or null when no single time of day has enough reports to show.
 */
export function rankZones(totals: ZoneTotal[], cells: HeatCell[], min: number, slotOrder: readonly string[]): ZoneRank[] {
  return totals
    .filter((t) => suppress(t.count, min) !== null)
    .map((t) => {
      let peakSlot: string | null = null;
      let peak = 0;
      for (const slot of slotOrder) {
        const count = cells.find((c) => c.zoneId === t.zoneId && c.slot === slot)?.count ?? 0;
        if (suppress(count, min) !== null && count > peak) {
          peak = count;
          peakSlot = slot;
        }
      }
      return { zoneId: t.zoneId, count: t.count, peakSlot };
    })
    .sort((a, b) => b.count - a.count || a.zoneId.localeCompare(b.zoneId));
}
