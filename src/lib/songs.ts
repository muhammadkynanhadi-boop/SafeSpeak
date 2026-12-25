import "server-only";
import { site } from "@/config/site";
import { starterPlaylist, type StarterNote } from "@/content/starter-playlist";
import { lookupSongs } from "./itunes";
import { songCountries, type SongCountry, type SongStatus, type WallSong } from "./song-types";
import { getServerSupabase } from "./supabase-server";

export type SongRow = {
  id: number;
  created_at: string;
  track_id: number;
  country: SongCountry;
  title: string;
  artist: string;
  artwork_url: string;
  preview_url: string;
  track_url: string;
  note: string;
  language: string;
  status: SongStatus;
  urgent: boolean;
  reviewed_at: string | null;
};

export const SONG_COLUMNS =
  "id, created_at, track_id, country, title, artist, artwork_url, preview_url, track_url, note, language, status, urgent, reviewed_at";

/** How many songs the wall loads. The wall repeats them, so more are not needed. */
const WALL_LIMIT = 300;

export function toWallSong(r: SongRow): WallSong {
  return {
    id: `s-${r.id}`,
    trackId: Number(r.track_id),
    country: r.country,
    title: r.title,
    artist: r.artist,
    artwork: r.artwork_url,
    preview: r.preview_url,
    url: r.track_url,
    note: r.note,
  };
}

/**
 * Songs for the public wall: approved songs only, never pending or rejected ones.
 * The filter is in the query itself, so nothing else can reach the browser.
 */
export async function getApprovedSongs(locale?: string): Promise<WallSong[]> {
  const db = getServerSupabase();
  if (!db) return [];
  let query = db
    .from("songs")
    .select(SONG_COLUMNS)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(WALL_LIMIT);
  // Each language's wall shows only notes written on that language's page.
  if (locale) query = query.eq("language", locale);
  const { data, error } = await query;
  if (error) {
    // 42P01 / PGRST205: the songs table has not been created yet.
    console.error("getApprovedSongs failed", error.code);
    return [];
  }
  return (data as SongRow[]).filter((r) => r.status === "approved").map(toWallSong);
}

/** Apple's lookup takes many IDs at once; stay well under its limit per call. */
const LOOKUP_BATCH = 50;

/**
 * The starter playlist in src/content/starter-playlist.ts, with Apple's details. These are shown
 * on the live site and labelled "Picked by the SafeSpeak team" in the player: they were never
 * written by students. Set site.starterPlaylist to false to hide them.
 */
export async function getStarterSongs(locale: string): Promise<WallSong[]> {
  const lang: keyof StarterNote = locale === "id" ? "id" : locale === "zh-TW" ? "zh-TW" : "en";
  if (!site.starterPlaylist) return [];
  const batches: { country: SongCountry; ids: number[] }[] = [];
  for (const country of songCountries) {
    const ids = starterPlaylist.filter((s) => s.country === country).map((s) => s.trackId);
    for (let i = 0; i < ids.length; i += LOOKUP_BATCH) batches.push({ country, ids: ids.slice(i, i + LOOKUP_BATCH) });
  }
  const results = await Promise.all(
    batches.map(async ({ country, ids }) => {
      try {
        return await lookupSongs(ids, country);
      } catch {
        return [];
      }
    }),
  );
  const meta = new Map(results.flat().map((m) => [`${m.country}-${m.trackId}`, m]));
  // Local development only: SONGS_STARTER_LIMIT=0 or =3 previews the empty wall or a wall with a few songs.
  const limit = process.env.NODE_ENV === "development" ? Number(process.env.SONGS_STARTER_LIMIT ?? Infinity) : Infinity;
  return interleaveByCountry(starterPlaylist)
    .slice(0, limit)
    .flatMap((s) => {
      const m = meta.get(`${s.country}-${s.trackId}`);
      return m ? [{ ...m, id: `team-${s.country}-${s.trackId}`, note: s.note[lang], curated: true }] : [];
    });
}

/** English, Indonesian and Mandarin songs in turn, so the wall mixes them instead of clustering. */
function interleaveByCountry<T extends { country: SongCountry }>(items: T[]): T[] {
  const groups = songCountries.map((c) => items.filter((s) => s.country === c));
  const out: T[] = [];
  for (let i = 0; out.length < items.length; i++) groups.forEach((g) => g[i] && out.push(g[i]));
  return out;
}

/** What the Songs page shows: approved student songs first, then the team's starter playlist. */
export async function getWallSongs(locale: string): Promise<WallSong[]> {
  const [approved, starter] = await Promise.all([getApprovedSongs(locale), getStarterSongs(locale)]);
  return [...approved, ...starter];
}
