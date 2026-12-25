import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { getApprovedSongs } from "@/lib/songs";

/**
 * GET /api/songs?locale=en
 * The public list: approved student songs only, never pending or rejected ones. With a locale,
 * only notes written on that language's page (the team's starter playlist is not included).
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get("locale");
  const songs = await getApprovedSongs(locale && hasLocale(routing.locales, locale) ? locale : undefined);
  return Response.json({ songs }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
