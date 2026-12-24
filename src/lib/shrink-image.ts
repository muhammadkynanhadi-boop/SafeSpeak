import { site } from "@/config/site";

export type ShrinkResult = { ok: true; blob: Blob } | { ok: false; error: "fileUnsupported" | "fileTooBig" };

/**
 * Redraws a photo on a canvas and saves it as a JPEG no larger than site.attachmentMaxPixels.
 * This keeps uploads small (Vercel accepts at most 4.5 MB per request) and already drops the
 * photo's metadata in the browser. The server cleans every photo again, so this is not the
 * only safeguard (see src/lib/attachments.ts).
 */
export async function shrinkImage(file: File): Promise<ShrinkResult> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return { ok: false, error: "fileUnsupported" };
  }
  const scale = Math.min(1, site.attachmentMaxPixels / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return { ok: false, error: "fileUnsupported" };
  }
  ctx.fillStyle = "#ffffff"; // transparent PNGs get a white background
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const quality of [0.82, 0.7, 0.55]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (!blob) return { ok: false, error: "fileUnsupported" };
    if (blob.size <= site.attachmentMaxBytes) return { ok: true, blob };
  }
  return { ok: false, error: "fileTooBig" };
}
