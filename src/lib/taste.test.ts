import { describe, expect, it } from "vitest";
import { addListen, artistsOf, cleanTitle, emptyTaste, genreFamily, pickWeighted, quotesFor, readTaste, rankByTaste, regionOf, scoreSong, songQuotes, tasteSequence } from "./taste";
import { genreQuotes, themeQuotes } from "@/content/song-quotes";
import { searchQuotes } from "@/content/search-quotes";
import { songNoteError } from "./song-note";
import { detectUrgent } from "./urgent";
import type { WallSong } from "./song-types";

const song = (id: string, artist: string, genre: string, country: "id" | "tw" | "us" = "us"): WallSong => ({
  id,
  trackId: id.length * 1000 + id.charCodeAt(0),
  country,
  title: id,
  artist,
  genre,
  artwork: "https://is1-ssl.mzstatic.com/a/100x100bb.jpg",
  preview: "https://audio-ssl.itunes.apple.com/p.m4a",
  url: "https://music.apple.com/x",
  note: "",
});

describe("taste", () => {
  it("splits joint artists", () => {
    expect(artistsOf("Lady Gaga & Bruno Mars")).toEqual(["lady gaga", "bruno mars"]);
    expect(artistsOf("Tulus feat. Gita Gutawa")).toEqual(["tulus", "gita gutawa"]);
  });

  it("scores songs like the ones played higher", () => {
    let t = emptyTaste();
    t = addListen(t, song("a", "Tulus", "Pop", "id"), 2);
    const sameArtist = scoreSong(t, song("b", "Tulus", "Jazz", "us"));
    const sameGenre = scoreSong(t, song("c", "Raisa", "Pop", "us"));
    const nothing = scoreSong(t, song("d", "Jay Chou", "Mandopop", "tw"));
    expect(sameArtist).toBeGreaterThan(sameGenre);
    expect(sameGenre).toBeGreaterThan(nothing);
    expect(nothing).toBe(1);
    expect(scoreSong(emptyTaste(), song("e", "X", "Y"))).toBe(1);
  });

  it("picks matching songs far more often, without ruling others out", () => {
    const t = addListen(emptyTaste(), song("a", "Coldplay", "Alternative"), 3);
    const pool = [song("m", "Coldplay", "Alternative"), ...["n", "o", "p", "q"].map((id) => song(id, `Other ${id}`, "Country"))];
    let hits = 0;
    let seed = 1;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 2000; i++) if (pickWeighted(pool, t, random)?.id === "m") hits++;
    // With no taste each song comes up 20% of the time.
    expect(hits / 2000).toBeGreaterThan(0.5);
    expect(hits).toBeLessThan(2000);
  });

  it("keeps songs played from search, newest first, without repeats", () => {
    let t = emptyTaste();
    t = addListen(t, song("a", "A", "Pop"), 1, true);
    t = addListen(t, song("bb", "B", "Pop"), 1, true);
    t = addListen(t, song("a", "A", "Pop"), 1, true);
    // Playing "a" again doesn't move it: the list keeps the order songs were first played in.
    expect(t.listened.map((s) => s.title)).toEqual(["bb", "a"]);
  });

  it("matches the same artist and genre across stores", () => {
    expect(genreFamily("華語流行樂")).toBe("mandopop");
    expect(genreFamily("Mandopop")).toBe("mandopop");
    expect(genreFamily("流行樂/搖滾")).toBe("rock");
    const fromSearch = { ...song("a", "Jay Chou", "Mandopop", "id"), artistId: 205454 };
    const onWall = { ...song("b", "周杰倫", "華語流行樂", "tw"), artistId: 205454 };
    expect(regionOf(fromSearch)).toBe("zh");
    const t = addListen(emptyTaste(), fromSearch, 1, true);
    expect(scoreSong(t, onWall)).toBeGreaterThan(scoreSong(t, song("c", "Tulus", "Pop", "id")) + 10);
  });

  it("gives each song the same quote every time, and different songs different quotes", () => {
    const songs = Array.from({ length: 24 }, (_, i) => ({ ...song(`s${i}`, "A", "Pop"), trackId: 1000 + i * 7919 }));
    const a = quotesFor(songs, "en", 7);
    expect(new Set(a.values()).size).toBe(24);
    // Adding songs never changes the quotes earlier songs already have.
    for (let n = 1; n < songs.length; n++) {
      const part = quotesFor(songs.slice(0, n), "en", 7);
      for (const [k, v] of part) expect(a.get(k)).toBe(v);
    }
    // The same visit gives the same quotes; another visit can give other ones.
    expect([...quotesFor(songs, "en", 7)]).toEqual([...a]);
    expect([...quotesFor(songs, "en", 8)]).not.toEqual([...a]);
  });

  it("connects quotes to the song's title, then its genre", () => {
    const rain = { ...song("r", "Bruno Mars", "Pop"), title: "It Will Rain", trackId: 11 };
    const home = { ...song("h", "Float", "Indie Pop", "id"), title: "Pulang", trackId: 12 };
    const sunny = { ...song("s", "周杰倫", "華語流行樂", "tw"), title: "晴天", trackId: 13 };
    const rock = { ...song("k", "Band", "Rock"), title: "Something Else", trackId: 14 };
    const q = quotesFor([rain, home, sunny, rock], "en");
    const fill = (line: string, t: { title: string; artist: string }) => line.replaceAll("{title}", cleanTitle(t.title)).replaceAll("{artist}", t.artist);
    const songsByKey: Record<string, { title: string; artist: string }> = { "us-11": rain, "id-12": home, "tw-13": sunny, "us-14": rock };
    const fromPool = (key: string, pool: { en: string }[]) => pool.some((p) => fill(p.en, songsByKey[key]) === q.get(key));
    const theme = (name: string) => themeQuotes.find((t) => t.theme === name)!.quotes;
    expect(fromPool("us-11", theme("rain")), q.get("us-11")).toBe(true);
    expect(fromPool("id-12", theme("home")), q.get("id-12")).toBe(true);
    expect(fromPool("tw-13", theme("sun")), q.get("tw-13")).toBe(true);
    expect(fromPool("us-14", genreQuotes.rock), q.get("us-14")).toBe(true);
    // Five rain songs still get five different quotes.
    const rains = Array.from({ length: 5 }, (_, i) => ({ ...rain, trackId: 100 + i }));
    expect(new Set(quotesFor(rains, "id").values()).size).toBe(5);
  });

  it("gives one song several connected quotes, its own note first", () => {
    const rain = { ...song("r", "Bruno Mars", "Pop"), title: "It Will Rain", trackId: 11 };
    const list = songQuotes(rain, "en", "A student's note.");
    expect(list[0]).toBe("A student's note.");
    expect(list).toHaveLength(5);
    expect(new Set(list).size).toBe(5);
    // All four rain lines come before anything else.
    const rainLines = themeQuotes.find((t) => t.theme === "rain")!.quotes.map((q) => q.en.replaceAll("{title}", "It Will Rain"));
    expect(list.slice(1).every((l) => rainLines.includes(l))).toBe(true);
    // Same song, same list; another rain song starts somewhere else.
    expect(songQuotes(rain, "en", "A student's note.")).toEqual(list);
    const other = songQuotes({ ...rain, trackId: 99 }, "en");
    expect(other).not.toEqual(list.slice(1));
    // A song with no theme word still gets genre lines first.
    const rock = songQuotes({ ...song("k", "Band", "Rock"), title: "Something", trackId: 5 }, "id");
    expect(rock.slice(0, 3).every((l) => genreQuotes.rock.some((q) => q.id.replaceAll("{title}", "Something") === l))).toBe(true);
  });

  it("lets the wall lean more and more towards what is played", () => {
    const pool = [
      ...Array.from({ length: 30 }, (_, i) => song(`mando${i}`, `Singer ${i}`, "華語流行樂", "tw")),
      ...Array.from({ length: 30 }, (_, i) => song(`rock${i}`, `Band ${i}`, "Rock", "us")),
    ].map((s, i) => ({ ...s, trackId: 5000 + i }));
    const share = (list: WallSong[]) => list.filter((s) => s.country === "tw").length / list.length;
    expect(tasteSequence(pool, emptyTaste())).toBe(pool);
    let t = emptyTaste();
    t = addListen(t, { ...song("x", "Jay Chou", "Mandopop", "id"), trackId: 1 }, 2);
    const few = share(tasteSequence(pool, t));
    for (let i = 0; i < 10; i++) t = addListen(t, { ...song("x", "Jay Chou", "Mandopop", "id"), trackId: 1 }, 1);
    const many = share(tasteSequence(pool, t));
    expect(few).toBeGreaterThan(0.5);
    expect(many).toBeGreaterThan(few);
    // Every song is still on the wall, and copies are never side by side.
    const seq = tasteSequence(pool, t);
    expect(new Set(seq.map((s) => s.id)).size).toBe(pool.length);
    for (let i = 1; i < seq.length; i++) expect(seq[i].id).not.toBe(seq[i - 1].id);
    // The students band puts the closest fits first.
    expect(rankByTaste(pool, t)[0].country).toBe("tw");
  });

  it("cleans titles before naming them", () => {
    expect(cleanTitle("小幸運 (電影《我的少女時代》主題曲)")).toBe("小幸運");
    expect(cleanTitle("Yellow - Live at Glastonbury")).toBe("Yellow");
    expect(cleanTitle("Fix You")).toBe("Fix You");
  });

  it("has search quotes that are short, clean and calm in every language", () => {
    expect(searchQuotes.length).toBeGreaterThanOrEqual(50);
    const all = [...searchQuotes, ...themeQuotes.flatMap((t) => t.quotes), ...Object.values(genreQuotes).flat()].map((q) => ({
      en: q.en.replaceAll("{title}", "Fix You").replaceAll("{artist}", "Coldplay"),
      id: q.id.replaceAll("{title}", "Fix You").replaceAll("{artist}", "Coldplay"),
      "zh-TW": q["zh-TW"].replaceAll("{title}", "晴天").replaceAll("{artist}", "周杰倫"),
    }));
    for (const q of all) {
      for (const line of [q.en, q.id, q["zh-TW"]]) {
        expect(songNoteError(line), line).toBeUndefined();
        expect(detectUrgent(line).urgent, line).toBe(false);
      }
    }
    expect(new Set(searchQuotes.map((q) => q.en)).size).toBe(searchQuotes.length);
  });

  it("ignores malformed stored data", () => {
    expect(readTaste("not json")).toEqual(emptyTaste());
    expect(readTaste(JSON.stringify({ artists: { x: "bad", y: 2 }, listened: [{ trackId: 1, preview: "javascript:alert(1)" }] }))).toEqual({
      artists: { y: 2 },
      genres: {},
      countries: {},
      listened: [],
    });
  });
});
