import "server-only";
import { seedContacts, type Contact } from "@/content/contacts";
import { seedZones, type Zone } from "@/content/zones";
import { site, timeSlots, type SchoolId } from "@/config/site";
import { rankZones, suppress, type ChannelBar, type HeatCell, type ZoneRank } from "./aggregate";
import { getServerSupabase } from "./supabase-server";

/**
 * Data access for public pages. Contacts and zones still come from the seed files;
 * report statistics come from the database.
 */
export async function getContacts(): Promise<Contact[]> {
  return seedContacts;
}

export async function getZones(): Promise<Zone[]> {
  return [...seedZones].sort((a, b) => a.sort - b.sort);
}

export type PublicStats = {
  connected: boolean;
  heat: HeatCell[];
  channels: ChannelBar[];
  /** Areas from most to fewest reports, only those with at least the minimum. */
  ranking: ZoneRank[];
};

const empty = (connected: boolean): PublicStats => ({ connected, heat: [], channels: [], ranking: [] });

/**
 * Aggregated, suppressed counts for one school's public pages. The database functions already
 * drop groups below the minimum; suppress() repeats the rule here so the UI never can.
 */
export async function getPublicStats(schoolId: SchoolId): Promise<PublicStats> {
  const db = getServerSupabase();
  if (!db) return empty(false);

  const args = { p_school: schoolId };
  const [cellsRes, zonesRes, channelsRes] = await Promise.all([
    db.rpc("public_zone_slot_counts", args),
    db.rpc("public_zone_counts", args),
    db.rpc("public_channel_counts", args),
  ]);
  if (cellsRes.error || zonesRes.error || channelsRes.error) {
    console.error("getPublicStats failed", cellsRes.error?.code, zonesRes.error?.code, channelsRes.error?.code);
    return empty(false);
  }

  const min = site.minimumGroupSize;
  const heat: HeatCell[] = (cellsRes.data as { zone_id: string; time_slot: string; reports: number }[]).map((r) => ({
    zoneId: r.zone_id,
    slot: r.time_slot,
    count: suppress(Number(r.reports), min),
  }));
  const totals = (zonesRes.data as { zone_id: string; reports: number }[]).map((r) => ({
    zoneId: r.zone_id,
    count: Number(r.reports),
  }));
  const channels: ChannelBar[] = (channelsRes.data as { channel: string; reports: number }[]).map((r) => ({
    channel: r.channel,
    count: suppress(Number(r.reports), min),
  }));

  return { connected: true, heat, channels, ranking: rankZones(totals, heat, min, timeSlots) };
}
