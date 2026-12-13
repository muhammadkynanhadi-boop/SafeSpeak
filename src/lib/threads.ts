import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { decryptNote, encryptNote, hashCode } from "./secrets";

export type Sender = "reporter" | "staff";
export type ChatMessage = { id: number; sender: Sender; text: string; createdAt: string };

export type ReportRow = {
  id: string;
  created_at: string;
  school_id: string;
  type: string;
  zone_id: string | null;
  time_slot: string | null;
  channel: string | null;
  duration: string | null;
  setting: string | null;
  score: number | null;
  language: string;
  urgent: boolean;
  status: string;
  last_message_at: string | null;
  last_sender: Sender | null;
};

export const REPORT_COLUMNS =
  "id, created_at, school_id, type, zone_id, time_slot, channel, duration, setting, score, language, urgent, status, last_message_at, last_sender";

export async function findReportByCode(db: SupabaseClient, code: string): Promise<ReportRow | null> {
  const { data, error } = await db.from("reports").select(REPORT_COLUMNS).eq("code_hash", hashCode(code)).maybeSingle();
  if (error) throw new Error(`report lookup failed: ${error.code}`);
  return (data as ReportRow | null) ?? null;
}

export async function loadMessages(db: SupabaseClient, reportId: string): Promise<ChatMessage[]> {
  const { data, error } = await db
    .from("report_messages")
    .select("id, sender, body_encrypted, created_at")
    .eq("report_id", reportId)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw new Error(`message load failed: ${error.code}`);
  return (data as { id: number; sender: Sender; body_encrypted: string; created_at: string }[]).map((m) => ({
    id: m.id,
    sender: m.sender,
    text: decryptNote(m.body_encrypted),
    createdAt: m.created_at,
  }));
}

export async function addMessage(
  db: SupabaseClient,
  reportId: string,
  sender: Sender,
  text: string,
  staffUserId?: string,
): Promise<void> {
  const { error } = await db.from("report_messages").insert({
    report_id: reportId,
    sender,
    staff_user_id: staffUserId ?? null,
    body_encrypted: encryptNote(text),
  });
  if (error) throw new Error(`message insert failed: ${error.code}`);
}
