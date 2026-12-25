import "server-only";
import { songCountries, type SongCountry, type SongMeta } from "./song-types";

/**
 * Apple's free iTunes Search API (no key). Apple allows roughly 20 calls a minute and asks
 * large sites to cache, so every answer is cached twice: in Next's data cache (shared across
 * server instances on Vercel) and in memory. Only Apple's text answer is cached: covers and
 * previews are always loaded by the visitor's browser straight from Apple, never stored here.
 *
 * Terms (performance-partners.apple.com/search-api): previews are streamed only, shown with
 * "courtesy of iTunes" and a link to the song in Apple's store.
 */

const SEARCH_TTL_S = 60 * 60; // 1 hour
const LOOKUP_TTL_S = 60 * 60 * 24; // 1 day
const MAX_MEMORY_ENTRIES = 500;

type AppleTrack = {
  kind?: string;
  wrapperType?: string;
  trackId?: number;
  trackName?: string;
  artistName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackViewUrl?: string;
  trackExplicitness?: string;
  primaryGenreName?: string;
  artistId?: number;
};

const memory = new Map<string, { until: number; value: SongMeta[] }>();

export function isSongCountry(value: unknown): value is SongCountry {
  return typeof value === "string" && (songCountries as readonly string[]).includes(value);
}

/** Only Apple's own hosts, over https, are ever passed on to the browser or saved. */
function appleUrl(value: string | undefined, hosts: RegExp): string | null {
  if (!value) return null;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && hosts.test(u.hostname) ? u.toString() : null;
  } catch {
    return null;
  }
}

const ARTWORK_HOSTS = /^([a-z0-9-]+\.)+mzstatic\.com$/;
const PREVIEW_HOSTS = /^([a-z0-9-]+\.)*(mzstatic|apple)\.com$/;
const STORE_HOSTS = /^(music|itunes|geo\.music)\.apple\.com$/;

/** Clean songs with a preview only. Explicit songs and anything incomplete are dropped. */
function toSong(t: AppleTrack, country: SongCountry): SongMeta | null {
  if (t.kind !== "song" || !t.trackId || !t.trackName || !t.artistName) return null;
  if (t.trackExplicitness === "explicit") return null;
  const artwork = appleUrl(t.artworkUrl100, ARTWORK_HOSTS);
  const preview = appleUrl(t.previewUrl, PREVIEW_HOSTS);
  const url = appleUrl(t.trackViewUrl, STORE_HOSTS);
  if (!artwork || !preview || !url) return null;
  return {
    trackId: t.trackId,
    country,
    title: t.trackName.slice(0, 200),
    artist: t.artistName.slice(0, 200),
    artwork,
    preview,
    url,
    ...(t.primaryGenreName ? { genre: t.primaryGenreName.slice(0, 60) } : {}),
    ...(Number.isSafeInteger(t.artistId) ? { artistId: t.artistId } : {}),
  };
}

/** ttl 0 skips both caches: used to re-check a preview link that stopped working. */
async function callApple(url: string, ttl: number): Promise<SongMeta[]> {
  const hit = memory.get(url);
  if (ttl > 0 && hit && hit.until > Date.now()) return hit.value;

  const country = new URL(url).searchParams.get("country") as SongCountry;
  const res = await fetch(url, {
    ...(ttl > 0 ? { next: { revalidate: ttl } } : { cache: "no-store" as const }),
    signal: AbortSignal.timeout(8000),
    // No cookies or referrer: Apple only learns that this server asked.
    referrerPolicy: "no-referrer",
  });
  if (!res.ok) throw new Error(`itunes ${res.status}`);
  const body = (await res.json()) as { results?: AppleTrack[] };
  const songs = (body.results ?? []).map((t) => toSong(t, country)).filter((s): s is SongMeta => s !== null);

  if (memory.size >= MAX_MEMORY_ENTRIES) memory.delete(memory.keys().next().value!);
  // A fresh answer also replaces the cached one, so the next visitor gets the working link.
  memory.set(url, { until: Date.now() + (ttl || LOOKUP_TTL_S) * 1000, value: songs });
  return songs;
}

/** Up to `limit` clean songs with a preview. Asks Apple for more, because some are filtered out. */
export async function searchSongs(term: string, country: SongCountry, limit = 5): Promise<SongMeta[]> {
  const q = term.normalize("NFKC").trim().toLowerCase().slice(0, 80);
  const params = new URLSearchParams({ term: q, country, media: "music", entity: "song", limit: "25" });
  const songs = await callApple(`https://itunes.apple.com/search?${params}`, SEARCH_TTL_S);
  return songs.slice(0, limit);
}

/** One or more songs by Apple ID in one store. Unknown, explicit or preview-less songs are missing. */
export async function lookupSongs(ids: number[], country: SongCountry, { fresh = false } = {}): Promise<SongMeta[]> {
  if (ids.length === 0) return [];
  const params = new URLSearchParams({ id: ids.join(","), country, entity: "song" });
  const url = `https://itunes.apple.com/lookup?${params}`;
  return callApple(url, fresh ? 0 : LOOKUP_TTL_S);
}

export async function lookupSong(id: number, country: SongCountry, opts?: { fresh?: boolean }): Promise<SongMeta | null> {
  const songs = await lookupSongs([id], country, opts);
  return songs.find((s) => s.trackId === id) ?? null;
}
