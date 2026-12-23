"use server";

import { feedbackError, feedbackSchema, type FeedbackError } from "@/lib/feedback-schema";
import { underLimit } from "@/lib/rate-limit";
import { redact } from "@/lib/redact";
import { encryptNote, hasSecret } from "@/lib/secrets";
import { getServerSupabase } from "@/lib/supabase-server";

export type FeedbackResult =
  | { ok: true }
  | { ok: false; error: FeedbackError | "notConnected" | "tooMany" | "generic" };

/** Stores anonymous feedback. It is never linked to a report or to the sender. */
export async function submitFeedback(input: unknown): Promise<FeedbackResult> {
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: feedbackError(parsed.error) ?? "generic" };
  }
  const feedback = parsed.data;

  const db = getServerSupabase();
  if (!db || !hasSecret()) return { ok: false, error: "notConnected" };
  if (!(await underLimit("feedback"))) return { ok: false, error: "tooMany" };

  const { error } = await db.from("feedback").insert({
    source: feedback.source,
    rating: feedback.rating ?? null,
    language: feedback.language,
    body_encrypted: encryptNote(redact(feedback.message)),
  });
  if (error) {
    console.error("submitFeedback insert failed", error.code);
    return { ok: false, error: "generic" };
  }
  return { ok: true };
}
