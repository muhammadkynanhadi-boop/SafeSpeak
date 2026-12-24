"use server";

import { hasLocale } from "next-intl";
import { statuses, type Status } from "@/config/site";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { deleteAttachments } from "@/lib/attachments";
import { audit, authConfigured, canSee, createAuthClient, getStaff } from "@/lib/staff-auth";
import { getServerSupabase } from "@/lib/supabase-server";

export type SignInState = { error?: "invalid" | "notStaff" | "notConnected" | "error" };
export type StaffActionResult = { ok: true } | { ok: false; error: "forbidden" | "error" };

function localeOf(value: unknown): string {
  return typeof value === "string" && hasLocale(routing.locales, value) ? value : routing.defaultLocale;
}

export async function signIn(_prev: SignInState, form: FormData): Promise<SignInState> {
  const locale = localeOf(form.get("locale"));
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!authConfigured()) return { error: "notConnected" };
  if (!email || !password) return { error: "invalid" };

  const auth = await createAuthClient();
  const { data, error } = await auth.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "invalid" };

  // A login alone is not enough: the account must be on the staff list.
  const db = getServerSupabase();
  const { data: row } = db
    ? await db.from("staff").select("role, school_id, display_name").eq("user_id", data.user.id).maybeSingle()
    : { data: null };
  if (!row) {
    await auth.auth.signOut();
    return { error: "notStaff" };
  }
  try {
    await audit(
      {
        userId: data.user.id,
        email: data.user.email ?? "",
        role: row.role,
        schoolId: row.school_id,
        displayName: row.display_name,
      },
      "sign_in",
    );
  } catch {
    await auth.auth.signOut();
    return { error: "error" };
  }
  redirect({ href: "/staff", locale });
  return {};
}

export async function signOut(form: FormData): Promise<void> {
  const locale = localeOf(form.get("locale"));
  if (authConfigured()) {
    const auth = await createAuthClient();
    await auth.auth.signOut();
  }
  redirect({ href: "/staff/login", locale });
}

/**
 * Loads the report's school and checks the signed-in staff member may see it.
 * Returns null (not a redirect) so callers inside try/catch answer "forbidden".
 */
async function authorise(reportId: string) {
  const staff = await getStaff();
  const db = getServerSupabase();
  if (!staff || !db) return null;
  const { data } = await db.from("reports").select("id, school_id, status").eq("id", reportId).maybeSingle();
  if (!data || !canSee(staff, data.school_id as string)) return null;
  return { staff, db, report: data as { id: string; school_id: string; status: Status } };
}

export async function setReportStatus(reportId: string, status: string): Promise<StaffActionResult> {
  if (!(statuses as readonly string[]).includes(status)) return { ok: false, error: "error" };
  try {
    const ctx = await authorise(reportId);
    if (!ctx) return { ok: false, error: "forbidden" };
    await audit(ctx.staff, "set_status", reportId, status);
    const { error } = await ctx.db.from("reports").update({ status }).eq("id", reportId);
    if (error) throw new Error(error.code);
    return { ok: true };
  } catch (err) {
    console.error("setReportStatus failed", err instanceof Error ? err.message : "unknown");
    return { ok: false, error: "error" };
  }
}

/**
 * Deletes a report for good: its photos, notes and the report itself. The reporter's
 * follow-up code stops working. Any staff member of the report's school may do this.
 *
 * The audit entry is written first (if it cannot be written, nothing is deleted). The log has
 * no "delete" action, so it is recorded as set_status "deleted"; once the report is gone its
 * report_id becomes null, so the id and school are kept in the detail text.
 */
export async function deleteReport(reportId: string): Promise<StaffActionResult> {
  try {
    const ctx = await authorise(reportId);
    if (!ctx) return { ok: false, error: "forbidden" };
    await audit(ctx.staff, "set_status", reportId, `deleted report ${reportId} (${ctx.report.school_id})`);
    await deleteAttachments(ctx.db, [reportId]);
    const { error } = await ctx.db.from("reports").delete().eq("id", reportId); // notes go with it (on delete cascade)
    if (error) throw new Error(error.code);
    return { ok: true };
  } catch (err) {
    console.error("deleteReport failed", err instanceof Error ? err.message : "unknown");
    return { ok: false, error: "error" };
  }
}
