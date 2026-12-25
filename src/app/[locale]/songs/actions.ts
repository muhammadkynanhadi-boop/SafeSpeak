"use server";

import { z } from "zod";
import { locales } from "@/i18n/routing";
import { site } from "@/config/site";
import { isSongCountry, lookupSong } from "@/lib/itunes";
import { underLimit } from "@/lib/rate-limit";
import { normalizeSongNote, songNoteError, type SongNoteError } from "@/lib/song-note";
import { songCountries, type WallSong } from "@/lib/song-types";
import { getServerSupabase } from "@/lib/supabase-server";
import { detectUrgent } from "@/lib/urgent";

export type LeaveSongResult =
  | { ok: true; song: WallSong; urgent: boolean }
  | { ok: false; urgent: boolean; error: SongNoteError | "unavailable" | "tooMany" | "busy" | "notConnected" | "generic" };

const schema = z.object({
  trackId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
  country: z.enum(songCountries),
  note: z.string().max(400),
  /** The page language the note was written on; that language's wall shows it. */
  language: z.enum(locales),
  /** Hidden field that people never see. Bots fill it in. */
  website: z.string().max(200).optional(),
});

/** Missing table: the songs migration has not been run on this database yet. */
const isMissingTable = (code?: string) => code === "42P01" || code === "PGRST205";

/**
 * Leaves a song on the wall as "pending". The browser sends only the Apple song ID, store
 * country and note: the title, cover and links come from Apple here, on the server.
 * Nothing about the sender is stored, and the song is never linked to a report.
 */
export async function leaveSong(input: unknown): Promise<LeaveSongResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, urgent: false, error: "generic" };
  const { trackId, country, website, language } = parsed.data;
  const note = normalizeSongNote(parsed.data.note);

  // The urgent check runs first, so help is shown even if saving fails.
  const urgent = detectUrgent(note).urgent;
  const noteError = songNoteError(note);
  if (noteError) return { ok: false, urgent, error: noteError };

  const ownSong = (meta: Omit<WallSong, "id" | "note">, id: string): WallSong => ({ ...meta, id, note, pending: true });

  try {
    if (!isSongCountry(country)) return { ok: false, urgent, error: "generic" };
    const meta = await lookupSong(trackId, country);
    if (!meta) return { ok: false, urgent, error: "unavailable" };

    // A bot filled in the hidden field: pretend it worked, store nothing.
    if (website) return { ok: true, urgent, song: ownSong(meta, `own-${Date.now()}`) };

    const db = getServerSupabase();
    if (!db) return { ok: false, urgent, error: "notConnected" };

    // Not a HEAD request: a HEAD answer has no body, so a missing table would show no error code.
    const { count, error: countError } = await db
      .from("songs")
      .select("id", { count: "exact" })
      .eq("status", "pending")
      .limit(1);
    if (countError && isMissingTable(countError.code)) {
      // Local development before the migration is run: let the page be tried out, write nothing.
      if (process.env.NODE_ENV === "development") {
        console.warn("songs table missing: run supabase/migrations/20261225000000_songs.sql. Song NOT saved.");
        return { ok: true, urgent, song: ownSong(meta, `own-dev-${Date.now()}`) };
      }
      return { ok: false, urgent, error: "notConnected" };
    }
    if (!countError && (count ?? 0) >= site.songPendingMax) return { ok: false, urgent, error: "busy" };
    if (!(await underLimit("song"))) return { ok: false, urgent, error: "tooMany" };

    const { data, error } = await db
      .from("songs")
      .insert({
        track_id: meta.trackId,
        country: meta.country,
        title: meta.title,
        artist: meta.artist,
        artwork_url: meta.artwork,
        preview_url: meta.preview,
        track_url: meta.url,
        note,
        language,
        status: "pending",
        urgent,
      })
      .select("id")
      .single();
    if (error) {
      console.error("leaveSong insert failed", error.code);
      return { ok: false, urgent, error: "generic" };
    }
    return { ok: true, urgent, song: ownSong(meta, `own-${data.id}`) };
  } catch (err) {
    console.error("leaveSong failed", err instanceof Error ? err.message : "unknown");
    return { ok: false, urgent, error: "generic" };
  }
}
