/**
 * Small-number suppression for public statistics.
 * The database functions already drop counts below the minimum before they
 * leave the server; these helpers repeat the rule so the UI can never show them.
 */
export function suppress(count: number, min: number): number | null {
  return count >= min ? count : null;
}

/** Maps a visible count to a 1..5 step of the sequential colour scale. */
export function heatStep(count: number, max: number): 1 | 2 | 3 | 4 | 5 {
  if (max <= 0) return 1;
  const step = Math.ceil((count / max) * 5);
  return Math.min(5, Math.max(1, step)) as 1 | 2 | 3 | 4 | 5;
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
