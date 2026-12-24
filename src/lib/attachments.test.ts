import { createCipheriv, hkdfSync, randomBytes } from "node:crypto";
import sharp from "sharp";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const SECRET = "test-secret-that-is-long-enough-for-the-check-1234";
beforeAll(() => {
  process.env.SAFESPEAK_SECRET = SECRET;
});

const { prepareAttachments, isAttachmentName } = await import("./attachments");
const { decryptFile, decryptNote, encryptFile, encryptNote } = await import("./secrets");

/** A JPEG like one from a phone: GPS position, camera make and model, a date. */
async function phonePhoto() {
  return sharp({ create: { width: 3000, height: 2000, channels: 3, background: "#c33" } })
    .jpeg()
    .withExif({
      IFD0: { Make: "TestPhone", Model: "TP-1", Software: "TestOS", DateTime: "2026:12:24 10:00:00" },
      IFD3: { GPSLatitudeRef: "S", GPSLatitude: "6/1 12/1 30/1", GPSLongitudeRef: "E", GPSLongitude: "106/1 50/1 0/1" },
    })
    .toBuffer();
}

const asFile = (buf: Buffer, name = "photo.jpg", type = "image/jpeg") => new File([new Uint8Array(buf)], name, { type });

describe("prepareAttachments", () => {
  it("removes location and device metadata and shrinks the photo", async () => {
    const input = await phonePhoto();
    const before = await sharp(input).metadata();
    expect(before.exif).toBeDefined(); // the test photo really carries metadata

    // The browser normally shrinks first; here the server gets a small-enough original.
    const small = await sharp(input).resize(1000).jpeg().withExifMerge({}).toBuffer();
    expect((await sharp(small).metadata()).exif).toBeDefined();

    const res = await prepareAttachments([asFile(small)]);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    const out = await sharp(res.photos[0]).metadata();
    expect(out.format).toBe("jpeg");
    expect(out.exif).toBeUndefined();
    expect(out.icc).toBeUndefined();
    expect(out.xmp).toBeUndefined();
    expect(res.photos[0].includes(Buffer.from("TestPhone"))).toBe(false);
  });

  it("refuses files that are not images", async () => {
    const res = await prepareAttachments([asFile(Buffer.from("<script>alert(1)</script>"), "x.jpg")]);
    expect(res.ok).toBe(false);
  });

  it("refuses more than the allowed number of photos", async () => {
    const tiny = await sharp({ create: { width: 10, height: 10, channels: 3, background: "#fff" } }).png().toBuffer();
    const res = await prepareAttachments(Array.from({ length: 4 }, () => asFile(tiny, "a.png", "image/png")));
    expect(res.ok).toBe(false);
  });

  it("refuses files over the size limit", async () => {
    const res = await prepareAttachments([asFile(randomBytes(1_300_000))]);
    expect(res.ok).toBe(false);
  });
});

describe("encryption", () => {
  it("round-trips photos", () => {
    const data = randomBytes(5000);
    const stored = encryptFile(data);
    expect(stored.includes(data.subarray(0, 32))).toBe(false);
    expect(decryptFile(stored).equals(data)).toBe(true);
  });

  it("still reads notes stored before photos were added", () => {
    // Same format as the old encryptNote: base64(iv | tag | ciphertext) with the note key.
    const key = Buffer.from(hkdfSync("sha256", SECRET, "safespeak", "note-encryption", 32));
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const body = Buffer.concat([cipher.update("halo, ini catatan lama", "utf8"), cipher.final()]);
    const old = Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
    expect(decryptNote(old)).toBe("halo, ini catatan lama");
    expect(decryptNote(encryptNote("catatan baru"))).toBe("catatan baru");
  });
});

describe("isAttachmentName", () => {
  it("accepts only the names this server writes", () => {
    expect(isAttachmentName("0-123e4567-e89b-42d3-a456-426614174000.bin")).toBe(true);
    expect(isAttachmentName("../0-123e4567-e89b-42d3-a456-426614174000.bin")).toBe(false);
    expect(isAttachmentName("0-123e4567-e89b-42d3-a456-426614174000.bin/../x")).toBe(false);
  });
});
