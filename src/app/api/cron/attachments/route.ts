import { site } from "@/config/site";
import { deleteAttachments } from "@/lib/attachments";
import { getServerSupabase } from "@/lib/supabase-server";

/**
 * Deletes photos of reports older than site.noteRetentionMonths, like notes.
 * Vercel Cron calls this every night (vercel.json). With CRON_SECRET set in Vercel, only
 * Vercel's own call (Authorization: Bearer <CRON_SECRET>) is accepted. Without it the route
 * still runs: it can only delete what is already past its retention time.
 *
 * Only reports that crossed the line in the last 31 days are checked, which keeps each run
 * small and still catches up after missed nights.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const db = getServerSupabase();
  if (!db) return Response.json({ ok: false, error: "notConnected" }, { status: 503 });

  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - site.noteRetentionMonths);
  const from = new Date(cutoff.getTime() - 31 * 24 * 60 * 60 * 1000);

  const { data, error } = await db
    .from("reports")
    .select("id")
    .lt("created_at", cutoff.toISOString())
    .gte("created_at", from.toISOString())
    .limit(1000);
  if (error) return Response.json({ ok: false, error: error.code }, { status: 500 });

  try {
    const removed = await deleteAttachments(db, (data ?? []).map((r) => r.id as string));
    return Response.json({ ok: true, removed });
  } catch (err) {
    console.error("attachment cleanup failed", err instanceof Error ? err.message : "unknown");
    return Response.json({ ok: false }, { status: 500 });
  }
}
