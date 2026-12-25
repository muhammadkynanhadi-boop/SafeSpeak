import { searchSongs } from "@/lib/itunes";
import { searchCountryFor } from "@/lib/song-types";

/**
 * GET /api/songs/search?q=...&locale=id
 * Searches Apple's Indonesian store (Taiwanese when the page is in Mandarin) for clean songs
 * with a preview. Cached on the server and at Vercel's edge to stay well inside Apple's limit.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = (params.get("q") ?? "").normalize("NFKC").trim();
  if ([...q].length < 2 || q.length > 80) return Response.json({ results: [] }, { status: 400 });
  const country = searchCountryFor(params.get("locale") ?? "");
  try {
    const results = await searchSongs(q, country, 5);
    return Response.json(
      { results },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } },
    );
  } catch (err) {
    console.error("song search failed", err instanceof Error ? err.message : "unknown");
    return Response.json({ results: [] }, { status: 502 });
  }
}
