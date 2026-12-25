import { describe, expect, it } from "vitest";
import { songNoteError } from "@/lib/song-note";
import { detectUrgent } from "@/lib/urgent";
import { starterPlaylist } from "./starter-playlist";

describe("starter playlist", () => {
  it("follows the same note rules as students", () => {
    for (const s of starterPlaylist) {
      for (const note of [s.note.en, s.note.id, s.note["zh-TW"]]) {
        expect(songNoteError(note), note).toBeUndefined();
        expect(detectUrgent(note).urgent, note).toBe(false);
      }
    }
  });

  it("has no duplicate songs", () => {
    const keys = starterPlaylist.map((s) => `${s.country}-${s.trackId}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("mixes English, Indonesian and Mandarin", () => {
    for (const c of ["us", "id", "tw"] as const) {
      expect(starterPlaylist.filter((s) => s.country === c).length).toBeGreaterThanOrEqual(20);
    }
  });
});
