"use server";

import type { Status } from "@/config/site";
import { underLimit } from "@/lib/rate-limit";
import { followUpCodeSchema } from "@/lib/report-schema";
import { hasSecret } from "@/lib/secrets";
import { getServerSupabase } from "@/lib/supabase-server";
import { findReportByCode } from "@/lib/threads";

export type StatusResult =
  | { ok: true; status: Status; createdAt: string; schoolId: string }
  | { ok: false; error: "invalid" | "notFound" | "error" | "tooMany" };

/**
 * The follow-up code is the reporter's only key, so every call checks it again.
 * Wrong codes count towards a per-connection limit to stop guessing.
 */
export async function checkStatus(code: string): Promise<StatusResult> {
  try {
    const parsed = followUpCodeSchema.safeParse(code);
    if (!parsed.success) return { ok: false, error: "invalid" };
    const db = getServerSupabase();
    if (!db || !hasSecret()) return { ok: false, error: "notFound" };
    const report = await findReportByCode(db, parsed.data);
    if (!report) {
      return { ok: false, error: (await underLimit("badCode")) ? "notFound" : "tooMany" };
    }
    return { ok: true, status: report.status as Status, createdAt: report.created_at, schoolId: report.school_id };
  } catch (err) {
    console.error("checkStatus failed", err instanceof Error ? err.message : "unknown");
    return { ok: false, error: "error" };
  }
}
