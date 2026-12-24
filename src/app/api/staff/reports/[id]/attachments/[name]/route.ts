import { z } from "zod";
import { loadAttachment } from "@/lib/attachments";
import { auditView, canSee, getStaff } from "@/lib/staff-auth";
import { getServerSupabase } from "@/lib/supabase-server";

/**
 * One photo from a report, for signed-in staff of that report's school (admins: any school).
 * Anything else answers 404, so it cannot be used to learn which reports exist.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/staff/reports/[id]/attachments/[name]">) {
  const { id, name } = await ctx.params;
  const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });

  const staff = await getStaff();
  if (!staff || !z.uuid().safeParse(id).success) return notFound();
  const db = getServerSupabase();
  if (!db) return notFound();
  const { data: report } = await db.from("reports").select("school_id").eq("id", id).maybeSingle();
  if (!report || !canSee(staff, report.school_id as string)) return notFound();

  const photo = await loadAttachment(db, id, name);
  if (!photo) return notFound();
  // Opening a photo counts as viewing the report (logged once per 30 minutes per person).
  await auditView(staff, id);

  return new Response(new Uint8Array(photo), {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(photo.length),
      "Content-Disposition": 'inline; filename="lampiran.jpg"',
      // Never kept on a shared school computer's disk.
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
      "Referrer-Policy": "no-referrer",
    },
  });
}
