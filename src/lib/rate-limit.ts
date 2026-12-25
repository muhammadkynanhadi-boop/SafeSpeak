import "server-only";
import { headers } from "next/headers";
import { rateKey } from "./secrets";
import { getServerSupabase } from "./supabase-server";

/** Per connection, per hour. */
export const limits = {
  /** New reports. */
  submit: 5,
  /** Follow-up codes that did not match a report: stops guessing codes. */
  badCode: 20,
  /** Chat messages from reporters. */
  message: 60,
  /** Feedback (kritik dan saran) messages. */
  feedback: 10,
  /** Songs left on the Songs page. */
  song: 3,
} as const;

/**
 * Counts one hit and says whether the connection is still under the limit.
 * If the database cannot be reached, the request is allowed (and logged).
 */
export async function underLimit(bucket: keyof typeof limits): Promise<boolean> {
  const db = getServerSupabase();
  if (!db) return true;
  const h = await headers();
  const connection = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const { data, error } = await db.rpc("hit_rate_limit", {
    p_key: rateKey(connection),
    p_bucket: bucket,
    p_max: limits[bucket],
  });
  if (error) {
    console.error("rate limit check failed", error.code);
    return true;
  }
  return data === true;
}
