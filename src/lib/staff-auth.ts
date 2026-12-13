import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { SchoolId } from "@/config/site";
import { redirect } from "@/i18n/navigation";
import { getServerSupabase } from "./supabase-server";

export type StaffMember = {
  userId: string;
  email: string;
  role: "admin" | "staff";
  /** null for admins, who see every school. */
  schoolId: SchoolId | null;
  displayName: string;
};

export type AuditAction = "view_report" | "reply" | "set_status" | "sign_in";

export function authConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/** Supabase Auth client bound to this request's cookies. Used only for signing staff in and out. */
export async function createAuthClient() {
  const store = await cookies();
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Components cannot set cookies; src/proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

/**
 * The signed-in staff member, or null. A valid login is not enough: the account must
 * also have a row in the staff table, which only an admin can add.
 */
export const getStaff = cache(async (): Promise<StaffMember | null> => {
  if (!authConfigured()) return null;
  const auth = await createAuthClient();
  const {
    data: { user },
  } = await auth.auth.getUser();
  if (!user) return null;
  const db = getServerSupabase();
  if (!db) return null;
  const { data } = await db.from("staff").select("role, school_id, display_name").eq("user_id", user.id).maybeSingle();
  if (!data) return null;
  return {
    userId: user.id,
    email: user.email ?? "",
    role: data.role as StaffMember["role"],
    schoolId: (data.school_id as SchoolId | null) ?? null,
    displayName: data.display_name as string,
  };
});

/** Use at the top of every staff page and action. Sends everyone else to the sign-in page. */
export async function requireStaff(locale: string): Promise<StaffMember> {
  const staff = await getStaff();
  if (!staff) redirect({ href: "/staff/login", locale });
  return staff as StaffMember;
}

/** Admins see every school; staff only their own. */
export function canSee(staff: StaffMember, schoolId: string): boolean {
  return staff.role === "admin" || staff.schoolId === schoolId;
}

/** A repeat view by the same person within this window is not logged again (the page reloads to show new messages). */
const VIEW_LOG_WINDOW_MS = 30 * 60 * 1000;

/** Logs that staff opened a report, at most once per person per report per window. */
export async function auditView(staff: StaffMember, reportId: string): Promise<void> {
  const db = getServerSupabase();
  if (!db) throw new Error("database not configured");
  const since = new Date(Date.now() - VIEW_LOG_WINDOW_MS).toISOString();
  const { data, error } = await db
    .from("staff_audit_log")
    .select("id")
    .eq("user_id", staff.userId)
    .eq("report_id", reportId)
    .eq("action", "view_report")
    .gte("at", since)
    .limit(1);
  if (error) throw new Error(`audit log read failed: ${error.code}`);
  if (!data.length) await audit(staff, "view_report", reportId);
}

/** Every staff look at a report is logged. If the log cannot be written, the action does not happen. */
export async function audit(staff: StaffMember, action: AuditAction, reportId?: string, detail?: string): Promise<void> {
  const db = getServerSupabase();
  if (!db) throw new Error("database not configured");
  const { error } = await db
    .from("staff_audit_log")
    .insert({ user_id: staff.userId, action, report_id: reportId ?? null, detail: detail ?? null });
  if (error) throw new Error(`audit log write failed: ${error.code}`);
}
