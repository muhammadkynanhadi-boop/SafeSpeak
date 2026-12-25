"use server";

import { revalidatePath } from "next/cache";
import { getStaff } from "@/lib/staff-auth";
import { getServerSupabase } from "@/lib/supabase-server";
import type { SongStatus } from "@/lib/song-types";

export type SongActionResult = { ok: true } | { ok: false; error: "forbidden" | "error" };

const reviewable: SongStatus[] = ["approved", "rejected", "pending"];

/** Every signed-in staff member may check songs: they are not tied to a school. */
async function allowed(): Promise<boolean> {
  return (await getStaff()) !== null;
}

function refreshWall() {
  // The public wall renders per request, but clear any cached copy of every language anyway.
  revalidatePath("/[locale]/songs", "page");
  revalidatePath("/[locale]/staff/songs", "page");
}

export async function setSongStatus(id: number, status: string): Promise<SongActionResult> {
  if (!(await allowed())) return { ok: false, error: "forbidden" };
  if (!Number.isSafeInteger(id) || !reviewable.includes(status as SongStatus)) return { ok: false, error: "error" };
  const db = getServerSupabase();
  if (!db) return { ok: false, error: "error" };
  const { error } = await db
    .from("songs")
    .update({ status, reviewed_at: status === "pending" ? null : new Date().toISOString() })
    .eq("id", id);
  if (error) {
    console.error("setSongStatus failed", error.code);
    return { ok: false, error: "error" };
  }
  refreshWall();
  return { ok: true };
}

export async function deleteSong(id: number): Promise<SongActionResult> {
  if (!(await allowed())) return { ok: false, error: "forbidden" };
  if (!Number.isSafeInteger(id)) return { ok: false, error: "error" };
  const db = getServerSupabase();
  if (!db) return { ok: false, error: "error" };
  const { error } = await db.from("songs").delete().eq("id", id);
  if (error) {
    console.error("deleteSong failed", error.code);
    return { ok: false, error: "error" };
  }
  refreshWall();
  return { ok: true };
}
