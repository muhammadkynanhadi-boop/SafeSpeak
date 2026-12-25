import { isSongCountry, lookupSong } from "@/lib/itunes";

/**
 * GET /api/songs/lookup?id=123&country=id
 * Asks Apple again for one song, skipping the cache. The player calls this once when a preview
 * link has stopped working, then retries with the new link.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = Number(params.get("id"));
  const country = params.get("country");
  if (!Number.isSafeInteger(id) || id <= 0 || !isSongCountry(country)) {
    return Response.json({ song: null }, { status: 400 });
  }
  try {
    const song = await lookupSong(id, country, { fresh: true });
    return Response.json({ song }, { status: song ? 200 : 404, headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("song lookup failed", err instanceof Error ? err.message : "unknown");
    return Response.json({ song: null }, { status: 502 });
  }
}
