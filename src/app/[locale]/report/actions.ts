"use server";

import { OTHER_ZONE } from "@/config/site";
import { prepareAttachments, saveAttachments } from "@/lib/attachments";
import { getZones } from "@/lib/data";
import { generateFollowUpCode } from "@/lib/follow-up-code";
import { underLimit } from "@/lib/rate-limit";
import { redact } from "@/lib/redact";
import { reportSchema, toFieldErrors, type FieldErrors } from "@/lib/report-schema";
import { hashCode, hasSecret } from "@/lib/secrets";
import { getServerSupabase } from "@/lib/supabase-server";
import { addMessage } from "@/lib/threads";
import { detectUrgent } from "@/lib/urgent";

export type SubmitResult =
  | { ok: true; code: string; urgent: boolean; schoolId: string }
  | { ok: false; error: "validation"; fieldErrors: FieldErrors }
  | { ok: false; error: "notConnected" | "generic" | "tooMany" | "challenge"; urgent: boolean };

/** Postgres unique_violation: the follow-up code is already taken, so try another. */
const UNIQUE_VIOLATION = "23505";

/**
 * @param input  the report fields (checked again here with the shared schema)
 * @param files  optional FormData with up to site.attachmentMax photos under "attachments"
 */
export async function submitReport(input: unknown, files?: FormData): Promise<SubmitResult> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "validation", fieldErrors: toFieldErrors(parsed.error) };
  }
  const report = parsed.data;
  const urgent = report.type === "harassment" || detectUrgent(report.note).urgent;

  // Only known zones are stored; "somewhere else on campus" is stored as no zone.
  let zoneId: string | null = null;
  if ("zoneId" in report && report.zoneId && report.zoneId !== OTHER_ZONE) {
    const zones = await getZones();
    if (!zones.some((z) => z.id === report.zoneId)) {
      return { ok: false, error: "validation", fieldErrors: { zoneId: "zone" } };
    }
    zoneId = report.zoneId;
  }

  const db = getServerSupabase();
  if (!db || !hasSecret()) return { ok: false, error: "notConnected", urgent };
  if (!(await underLimit("submit"))) return { ok: false, error: "tooMany", urgent };

  // Photos are cleaned (metadata removed) before anything is stored.
  const uploads = (files?.getAll("attachments") ?? []).filter((f): f is File => f instanceof File);
  const prepared = await prepareAttachments(uploads);
  if (!prepared.ok) return { ok: false, error: "validation", fieldErrors: { attachments: "attachments" } };

  const row = {
    school_id: report.schoolId,
    type: report.type,
    zone_id: zoneId,
    time_slot: "timeSlot" in report ? (report.timeSlot ?? null) : null,
    channel: "channel" in report ? (report.channel ?? null) : null,
    duration: "duration" in report ? report.duration : null,
    setting: "setting" in report ? report.setting : null,
    score: "score" in report ? report.score : null,
    language: report.language,
    urgent,
  };

  try {
    for (let attempt = 0; attempt < 3; attempt++) {
      const code = generateFollowUpCode();
      const { data, error } = await db
        .from("reports")
        .insert({ ...row, code_hash: hashCode(code) })
        .select("id")
        .single();
      if (error) {
        if (error.code === UNIQUE_VIOLATION) continue;
        console.error("submitReport insert failed", error.code);
        break;
      }
      // The note and photos are kept for the school's staff. If either fails, nothing is kept.
      try {
        if (report.note) await addMessage(db, data.id as string, "reporter", redact(report.note));
        if (prepared.photos.length) await saveAttachments(db, data.id as string, prepared.photos);
      } catch (err) {
        await db.from("reports").delete().eq("id", data.id);
        throw err;
      }
      return { ok: true, code, urgent, schoolId: report.schoolId };
    }
  } catch (err) {
    console.error("submitReport failed", err instanceof Error ? err.message : "unknown");
  }
  return { ok: false, error: "generic", urgent };
}
