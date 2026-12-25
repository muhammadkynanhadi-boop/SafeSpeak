import { describe, expect, it } from "vitest";
import { addListen, artistsOf, emptyTaste, genreFamily, pickWeighted, readTaste, regionOf, scoreSong } from "./taste";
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
    expect(t.listened.map((s) => s.title)).toEqual(["a", "bb"]);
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
