import type { SongMeta, WallSong } from "./song-types";

/**
 * "Your algorithm": what this visitor has been listening to, kept only in their open tab
 * (sessionStorage), never sent to the server, and gone when the tab closes. It only changes
 * which song "Play me one" and the automatic next song pick.
 */
export type Taste = {
  artists: Record<string, number>;
  genres: Record<string, number>;
  countries: Record<string, number>;
  /** Songs played from search, newest first, shown on this visitor's own wall. */
  listened: SongMeta[];
};

export const TASTE_KEY = "safespeak-songs-taste";
const MAX_KEYS = 40;
const MAX_LISTENED = 24;

export const emptyTaste = (): Taste => ({ artists: {}, genres: {}, countries: {}, listened: [] });

/** "Lady Gaga & Bruno Mars" → ["lady gaga", "bruno mars"]. */
export function artistsOf(artist: string): string[] {
  return artist
    .toLowerCase()
    .split(/\s*(?:,|&|\/|、|\band\b|\bfeat\.?|\bft\.?|\bx\b|\bwith\b)\s*/)
    .map((a) => a.trim())
    .filter(Boolean);
}

/**
 * One genre family across stores: the Taiwan store names genres in Chinese ("華語流行樂"),
 * the others in English ("Mandopop").
 */
export function genreFamily(genre: string | undefined): string | undefined {
  const g = genre?.toLowerCase().trim();
  if (!g) return undefined;
  const families: [RegExp, string][] = [
    [/mandopop|c-pop|華語|台灣|國語|taiwan/, "mandopop"],
    [/cantopop|粵語/, "cantopop"],
    [/indo pop|indonesia|dangdut/, "indo pop"],
    [/k-pop|韓/, "k-pop"],
    [/j-pop|日本|anime|動畫/, "j-pop"],
    [/hip-hop|rap|嘻哈|饒舌/, "hip-hop"],
    [/r&b|soul|節奏藍調|靈魂/, "r&b"],
    [/soundtrack|原聲/, "soundtrack"],
    [/indie|獨立/, "indie"],
    [/alternative|另類/, "alternative"],
    [/rock|搖滾/, "rock"],
    [/singer|songwriter|創作/, "singer/songwriter"],
    [/oldies|老歌/, "oldies"],
    [/pop|流行/, "pop"],
  ];
  return families.find(([re]) => re.test(g))?.[1] ?? g;
}

const CJK = /[\u3400-\u9fff]/;

/** Rough language of a song: Mandarin songs count as one group whichever store they came from. */
export function regionOf(song: SongMeta): string {
  if (song.country === "tw" || genreFamily(song.genre) === "mandopop" || CJK.test(song.title + song.artist)) return "zh";
  return song.country;
}

/** The artist's Apple ID when known (the same in every store), plus each name on the song. */
function artistKeys(song: SongMeta): string[] {
  const names = artistsOf(song.artist);
  return song.artistId ? [`#${song.artistId}`, ...names] : names;
}

/** Keeps only the strongest entries, so the profile stays small. */
function bump(map: Record<string, number>, key: string | undefined, by: number): Record<string, number> {
  if (!key) return map;
  const next = { ...map, [key]: (map[key] ?? 0) + by };
  const keys = Object.keys(next);
  if (keys.length <= MAX_KEYS) return next;
  return Object.fromEntries(Object.entries(next).sort((a, b) => b[1] - a[1]).slice(0, MAX_KEYS));
}

/** Records a play. `weight` is 1 for starting a song, more for listening to the end. */
export function addListen(taste: Taste, song: SongMeta, weight = 1, fromSearch = false): Taste {
  let artists = taste.artists;
  for (const a of artistKeys(song)) artists = bump(artists, a, weight);
  const listened = fromSearch
    ? [song, ...taste.listened.filter((s) => !(s.trackId === song.trackId && s.country === song.country))].slice(0, MAX_LISTENED)
    : taste.listened;
  return {
    artists,
    genres: bump(taste.genres, genreFamily(song.genre), weight),
    countries: bump(taste.countries, regionOf(song), weight),
    listened,
  };
}

export function hasTaste(taste: Taste): boolean {
  return Object.keys(taste.artists).length > 0;
}

/**
 * How much a song fits what the visitor has been playing. 1 means no preference; a song by an
 * artist they played scores far higher, then one in a genre they played, then the same language.
 */
export function scoreSong(taste: Taste, song: SongMeta): number {
  if (!hasTaste(taste)) return 1;
  const total = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0) || 1;
  // Each play adds both the artist's ID and name, so compare against the plays, not the key count.
  const plays = total(taste.countries);
  const artist = Math.min(1, Math.max(0, ...artistKeys(song).map((a) => taste.artists[a] ?? 0)) / plays);
  const genre = (taste.genres[genreFamily(song.genre) ?? ""] ?? 0) / total(taste.genres);
  const country = (taste.countries[regionOf(song)] ?? 0) / plays;
  return 1 + 8 * artist + 4 * genre + 2 * country;
}

/** A weighted random pick: songs that fit come up more often, but anything can still come up. */
export function pickWeighted<T extends WallSong>(pool: T[], taste: Taste, random = Math.random): T | null {
  if (pool.length === 0) return null;
  const weights = pool.map((s) => scoreSong(taste, s));
  let r = random() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

/** A small, stable number for a song: the same song always gives the same number. */
function hashKey(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Which quote each song gets. A song keeps its own quote; when two songs on the same wall would
 * share one, the second moves on to the next free quote (songs are handled in a fixed order, so
 * the result doesn't depend on the order they were played in).
 */
export function quoteIndexFor(songs: SongMeta[], quoteCount: number): Map<string, number> {
  const out = new Map<string, number>();
  if (quoteCount <= 0) return out;
  const keyed = songs
    .map((s) => ({ key: `${s.country}-${s.trackId}`, h: hashKey(`${s.country}-${s.trackId}`) }))
    .sort((a, b) => a.h - b.h || a.key.localeCompare(b.key));
  const used = new Set<number>();
  for (const { key, h } of keyed) {
    if (out.has(key)) continue;
    let i = h % quoteCount;
    for (let tries = 0; used.has(i) && tries < quoteCount; tries++) i = (i + 1) % quoteCount;
    used.add(i);
    out.set(key, i);
  }
  return out;
}

/** Reads the profile back from this tab, ignoring anything malformed. */
export function readTaste(raw: string | null): Taste {
  try {
    const v = JSON.parse(raw ?? "null");
    if (!v || typeof v !== "object") return emptyTaste();
    const nums = (m: unknown) =>
      Object.fromEntries(Object.entries(m && typeof m === "object" ? m : {}).filter(([, n]) => typeof n === "number" && n > 0)) as Record<string, number>;
    const listened = Array.isArray(v.listened)
      ? (v.listened as SongMeta[]).filter((s) => s && typeof s.trackId === "number" && typeof s.preview === "string" && /^https:\/\//.test(s.preview)).slice(0, MAX_LISTENED)
      : [];
    return { artists: nums(v.artists), genres: nums(v.genres), countries: nums(v.countries), listened };
  } catch {
    return emptyTaste();
  }
}
