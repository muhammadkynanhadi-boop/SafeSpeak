import "server-only";
import { randomUUID } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { site } from "@/config/site";
import { decryptFile, encryptFile } from "./secrets";

/**
 * Photos attached to a report.
 *
 * Privacy:
 *   * Every photo is decoded and re-encoded here as a plain JPEG. That drops all metadata
 *     (GPS location, camera and phone model, dates, editing software), whatever the browser
 *     sent, and anything that is not a real image is refused.
 *   * The JPEG is encrypted with a key derived from SAFESPEAK_SECRET before it leaves the server.
 *   * The bucket is private: only this server (service-role key) can read it. Staff see photos
 *     through /api/staff/reports/[id]/attachments/[name], which checks their school.
 *
 * Files live at report-attachments/<report id>/<n>-<random>.bin. The bucket is created on
 * first use, so there is no SQL to run. /api/cron/attachments deletes them after
 * site.noteRetentionMonths, like notes.
 */
export const ATTACHMENT_BUCKET = "report-attachments";

/** <n>-<uuid>.bin, where n keeps the reporter's order. */
const NAME = /^[0-9]-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.bin$/;

export function isAttachmentName(name: string): boolean {
  return NAME.test(name);
}

export type PrepareResult = { ok: true; photos: Buffer[] } | { ok: false };

/** Checks and cleans the uploaded files. Nothing is stored yet. */
export async function prepareAttachments(files: File[]): Promise<PrepareResult> {
  if (files.length > site.attachmentMax) return { ok: false };
  const photos: Buffer[] = [];
  for (const file of files) {
    if (file.size === 0 || file.size > site.attachmentMaxBytes) return { ok: false };
    try {
      const input = Buffer.from(await file.arrayBuffer());
      const jpeg = await sharp(input, { limitInputPixels: 40_000_000, failOn: "error" })
        .rotate() // apply the EXIF orientation before the EXIF is dropped
        .resize(site.attachmentMaxPixels, site.attachmentMaxPixels, { fit: "inside", withoutEnlargement: true })
        .flatten({ background: "#ffffff" })
        .jpeg({ quality: 82 })
        .toBuffer(); // sharp keeps no metadata unless asked to
      photos.push(jpeg);
    } catch {
      return { ok: false };
    }
  }
  return { ok: true, photos };
}

async function upload(db: SupabaseClient, path: string, body: Buffer) {
  return db.storage.from(ATTACHMENT_BUCKET).upload(path, body, { contentType: "application/octet-stream", upsert: false });
}

/** Encrypts and stores the photos. If one fails, the ones already stored are removed and it throws. */
export async function saveAttachments(db: SupabaseClient, reportId: string, photos: Buffer[]): Promise<void> {
  const saved: string[] = [];
  try {
    for (const [i, photo] of photos.entries()) {
      const path = `${reportId}/${i}-${randomUUID()}.bin`;
      const body = encryptFile(photo);
      let { error } = await upload(db, path, body);
      if (error) {
        // First photo ever: the private bucket does not exist yet.
        await db.storage.createBucket(ATTACHMENT_BUCKET, { public: false });
        ({ error } = await upload(db, path, body));
      }
      if (error) throw new Error(`attachment upload failed: ${error.message}`);
      saved.push(path);
    }
  } catch (err) {
    if (saved.length) await db.storage.from(ATTACHMENT_BUCKET).remove(saved);
    throw err;
  }
}

/** File names of a report's photos, in the reporter's order. Empty when there are none. */
export async function listAttachments(db: SupabaseClient, reportId: string): Promise<string[]> {
  const { data, error } = await db.storage
    .from(ATTACHMENT_BUCKET)
    .list(reportId, { limit: 20, sortBy: { column: "name", order: "asc" } });
  if (error || !data) return [];
  return data.map((f) => f.name).filter(isAttachmentName);
}

/** The decrypted JPEG, or null if it does not exist. */
export async function loadAttachment(db: SupabaseClient, reportId: string, name: string): Promise<Buffer | null> {
  if (!isAttachmentName(name)) return null;
  const { data, error } = await db.storage.from(ATTACHMENT_BUCKET).download(`${reportId}/${name}`);
  if (error || !data) return null;
  return decryptFile(Buffer.from(await data.arrayBuffer()));
}

/** Removes every photo of the given reports. */
export async function deleteAttachments(db: SupabaseClient, reportIds: string[]): Promise<number> {
  let removed = 0;
  for (const id of reportIds) {
    const names = await listAttachments(db, id);
    if (!names.length) continue;
    const { error } = await db.storage.from(ATTACHMENT_BUCKET).remove(names.map((n) => `${id}/${n}`));
    if (error) throw new Error(`attachment delete failed: ${error.message}`);
    removed += names.length;
  }
  return removed;
}
