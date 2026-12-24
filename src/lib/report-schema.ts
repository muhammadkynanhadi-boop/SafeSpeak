import { z } from "zod";
import { channels, durations, schoolIds, settings, site, timeSlots } from "@/config/site";
import { locales } from "@/i18n/routing";

/**
 * One schema shared by the browser (instant feedback) and the server (the real check).
 * Score is always "higher = worse": 1 = a little unsafe/serious, 5 = extremely.
 */
const score = z.coerce.number().int().min(1).max(5);
const note = z.string().trim().max(site.noteMaxLength).optional().default("");
const zoneId = z.string().min(1).max(64);

const base = {
  schoolId: z.enum(schoolIds),
  language: z.enum(locales),
  note,
};

export const reportSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("place"),
    zoneId,
    timeSlot: z.enum(timeSlots),
    score,
    ...base,
  }),
  z.object({
    type: z.literal("online"),
    channel: z.enum(channels),
    duration: z.enum(durations),
    score,
    ...base,
  }),
  z.object({
    type: z.literal("harassment"),
    setting: z.enum(settings),
    zoneId: zoneId.optional(),
    channel: z.enum(channels).optional(),
    timeSlot: z.enum(timeSlots).optional(),
    score,
    ...base,
  }),
  z.object({
    type: z.literal("other"),
    zoneId: zoneId.optional(),
    timeSlot: z.enum(timeSlots).optional(),
    ...base,
    note: z.string().trim().min(1).max(site.noteMaxLength),
  }),
]);

export type ReportInput = z.infer<typeof reportSchema>;

/** Field names the form shows errors for, mapped to translation keys under report.errors. */
export type FieldErrors = Partial<
  Record<"schoolId" | "type" | "zoneId" | "timeSlot" | "score" | "channel" | "duration" | "setting" | "note" | "attachments", string>
>;

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const field = (issue.path[0] ?? "type") as keyof FieldErrors;
    if (out[field]) continue;
    if (field === "note") {
      out.note = issue.code === "too_big" ? "noteTooLong" : "noteRequired";
    } else if (field === "zoneId") {
      out.zoneId = "zone";
    } else {
      out[field] = "required";
    }
  }
  return out;
}

export const followUpCodeSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z]{2,12}(?:-[a-z]{2,12}){3}-\d{4}$/);

/** One chat message, from a reporter or from staff. */
export const messageSchema = z.string().trim().min(1).max(site.messageMaxLength);
