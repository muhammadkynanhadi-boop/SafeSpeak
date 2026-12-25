import { describe, expect, it } from "vitest";
import { normalizeSongNote, songNoteError } from "./song-note";

describe("songNoteError", () => {
  it("accepts ordinary notes in every language", () => {
    expect(songNoteError("Istirahat dulu. Besok lagi.")).toBeUndefined();
    expect(songNoteError("今天很糟也沒關係，先聽這首。")).toBeUndefined();
    expect(songNoteError("Cried to this on the bus. Felt better after.")).toBeUndefined();
    expect(songNoteError("Got me through 2 semesters")).toBeUndefined();
  });

  it("refuses empty and too long notes", () => {
    expect(songNoteError("   ")).toBe("empty");
    expect(songNoteError("a".repeat(91))).toBe("tooLong");
    expect(songNoteError("a".repeat(90))).toBeUndefined();
  });

  it("refuses links, usernames and phone numbers", () => {
    for (const note of [
      "listen https://example.com",
      "www.example.com",
      "instagram.com/someone",
      "follow @someone_123",
      "ig: someone",
      "mail me a@b.co",
      "call 0812 3456 7890",
      "+62 812-3456-7890",
      "0912345678",
    ]) {
      expect(songNoteError(note), note).toBe("contact");
    }
  });

  it("normalizes spacing", () => {
    expect(normalizeSongNote("  hi \n there  ")).toBe("hi there");
  });
});
