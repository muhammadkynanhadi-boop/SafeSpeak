import type { SongMeta, WallSong } from "./song-types";
import { searchQuotes, type Quote } from "@/content/search-quotes";
import { genreQuotes, themeQuotes } from "@/content/song-quotes";

/**
 * "Your algorithm": what this visitor has been listening to, kept only in their open tab
 * (sessionStorage), never sent to the server, and gone when the tab closes. It only changes
 * which song "Play me one" and the automatic next song pick.
 */
export type Taste = {
  artists: Record<string, number>;
  genres: Record<string, number>;
  countries: Record<string, number>;
  /** Songs played from search, newest first (by first play), shown on this visitor's own wall. */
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
  // Newest first, by when a song was first played; playing it again doesn't move it, so the
  // quotes already shown for earlier songs never change during a visit.
  const known = taste.listened.some((s) => s.trackId === song.trackId && s.country === song.country);
  const listened = fromSearch && !known ? [song, ...taste.listened].slice(0, MAX_LISTENED) : taste.listened;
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

/** Plays it takes before the wall leans fully towards what the visitor plays. */
const FULL_INFLUENCE_PLAYS = 10;

/**
 * 0 before anything is played, then growing with each play: noticeable after two or three
 * songs, and full after about ten.
 */
export function influence(taste: Taste): number {
  const plays = Object.values(taste.countries).reduce((a, b) => a + b, 0);
  return Math.min(1, (plays / FULL_INFLUENCE_PLAYS) ** 0.75);
}

/**
 * The wall's list of songs, leaning towards what the visitor plays: songs that fit their taste
 * appear more often (up to 4 times), more so the more they've listened. Copies are spread
 * evenly through the list (smooth weighted round-robin), so the same cover doesn't sit next to
 * itself. With no taste yet, the list is unchanged.
 */
export function tasteSequence<T extends WallSong>(songs: T[], taste: Taste): T[] {
  const k = influence(taste);
  if (k === 0 || songs.length < 2) return songs;
  const scores = songs.map((s) => scoreSong(taste, s));
  const top = Math.max(...scores);
  if (top <= 1) return songs;
  const maxCopies = Math.max(1, Math.min(4, Math.floor(songs.length / 14)));
  const copies = scores.map((sc) => 1 + Math.round(k * (maxCopies - 1) * ((sc - 1) / (top - 1))));
  const total = copies.reduce((a, b) => a + b, 0);
  const current = copies.map(() => 0);
  const out: T[] = [];
  for (let step = 0; step < total; step++) {
    let best = 0;
    for (let i = 0; i < songs.length; i++) {
      current[i] += copies[i];
      if (current[i] > current[best]) best = i;
    }
    current[best] -= total;
    out.push(songs[best]);
  }
  return out;
}

/** Songs in order of fit, more strongly the more the visitor has listened; ties keep their order. */
export function rankByTaste<T extends SongMeta>(songs: T[], taste: Taste): T[] {
  const k = influence(taste);
  if (k === 0) return songs;
  return songs
    .map((s, i) => ({ s, i, w: 1 + k * (scoreSong(taste, s) - 1) }))
    .sort((a, b) => b.w - a.w || a.i - b.i)
    .map((x) => x.s);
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
export function hashKey(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** "小幸運 (電影《我的少女時代》主題曲)" → "小幸運"; "Yellow - Live" → "Yellow". */
export function cleanTitle(title: string): string {
  let t = title;
  // Innermost brackets first, so "(電影《…》主題曲)" goes completely.
  for (let prev = ""; prev !== t; ) {
    prev = t;
    t = t.replace(/\s*[([（【《][^([（【《)\]）】》]*[)\]）】》]/g, "");
  }
  return t.split(/\s+[-–—]\s+/)[0].trim() || title.trim();
}

const TITLE_MAX = 32;
const ARTIST_MAX = 24;

/** The quote groups a song can draw from, best fit first: its title's theme, its genre, then any. */
function quoteTiers(song: SongMeta): string[][] {
  const title = cleanTitle(song.title);
  const usable = (q: Quote) =>
    (!q.en.includes("{title}") || [...title].length <= TITLE_MAX) && (!q.en.includes("{artist}") || [...song.artist].length <= ARTIST_MAX);
  const ids = (pool: string, list: Quote[]) => list.flatMap((q, i) => (usable(q) ? [`${pool}:${i}`] : []));
  const tiers: string[][] = [];
  const theme = themeQuotes.find((th) => th.match.test(title));
  if (theme) tiers.push(ids(`theme-${theme.theme}`, theme.quotes));
  const family = genreFamily(song.genre);
  const genre = family === "cantopop" ? "mandopop" : family === "j-pop" ? "k-pop" : family;
  if (genre && genreQuotes[genre]) tiers.push(ids(`genre-${genre}`, genreQuotes[genre]));
  tiers.push(searchQuotes.map((_, i) => `any:${i}`));
  return tiers.filter((t) => t.length > 0);
}

function quoteById(id: string): Quote {
  const [pool, n] = id.split(":");
  const i = Number(n);
  if (pool === "any") return searchQuotes[i];
  if (pool.startsWith("genre-")) return genreQuotes[pool.slice(6)][i];
  return themeQuotes.find((th) => `theme-${th.theme}` === pool)!.quotes[i];
}

/**
 * The quote for each song played from search, in the page language. It connects to the song
 * (a theme word in its title, or its genre), the same song always gets the same quote, and
 * songs on the same wall get different quotes whenever possible. Pass the songs oldest first:
 * within one visit a song keeps its quote; a new visit (a refresh) can give it another one.
 */
export function quotesFor(songs: SongMeta[], lang: keyof Quote, visit = 0): Map<string, string> {
  const out = new Map<string, string>();
  const used = new Set<string>();
  // `visit` is new each time the page opens, so the quotes change on a refresh but not during a
  // visit. Songs come oldest first: one that already has a quote keeps it, a newer one takes the
  // next free quote.
  const keyed = songs.map((s) => ({ s, key: `${s.country}-${s.trackId}`, h: hashKey(`${s.country}-${s.trackId}|${visit}`) }));
  for (const { s, key, h } of keyed) {
    if (out.has(key)) continue;
    let chosen: string | undefined;
    for (const tier of quoteTiers(s)) {
      const start = h % tier.length;
      for (let k = 0; k < tier.length && !chosen; k++) {
        const id = tier[(start + k) % tier.length];
        if (!used.has(id)) chosen = id;
      }
      if (chosen) break;
    }
    chosen ??= quoteTiers(s)[0][h % quoteTiers(s)[0].length];
    used.add(chosen);
    out.set(key, fillQuote(quoteById(chosen)[lang], s));
  }
  return out;
}

const fillQuote = (line: string, s: SongMeta) => line.replaceAll("{title}", cleanTitle(s.title)).replaceAll("{artist}", s.artist);

/**
 * Several quotes for one song, for the player to move through: its own note first (when it has
 * one), then lines that connect to its title's theme and its genre, then general ones to fill
 * up. Each song starts its list at a different place, so two rain songs don't show the same
 * lines in the same order. Always the same list for the same song.
 */
export function songQuotes(song: SongMeta, lang: keyof Quote, first?: string, max = 5): string[] {
  const out: string[] = [];
  const add = (line: string | undefined) => {
    const v = line?.trim();
    if (v && !out.includes(v) && out.length < max) out.push(v);
  };
  add(first);
  const h = hashKey(`${song.country}-${song.trackId}`);
  for (const tier of quoteTiers(song)) {
    // General lines only top up the list; connected lines come first.
    const take = tier[0]?.startsWith("any:") ? max : tier.length;
    for (let k = 0; k < Math.min(take, tier.length); k++) add(fillQuote(quoteById(tier[(h + k) % tier.length])[lang], song));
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
