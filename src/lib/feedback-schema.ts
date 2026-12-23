import { z } from "zod";
import { site } from "@/config/site";
import { locales } from "@/i18n/routing";

export const feedbackSources = ["page", "after_report"] as const;
export type FeedbackSource = (typeof feedbackSources)[number];

/** Kritik dan saran: an optional 1-5 rating of the website and a required message. */
export const feedbackSchema = z.object({
  source: z.enum(feedbackSources),
  rating: z.number().int().min(1).max(5).optional(),
  message: z.string().trim().min(1).max(site.feedbackMaxLength),
  language: z.enum(locales),
});

export type FeedbackInput = z.infer<typeof feedbackSchema>;

export type FeedbackError = "empty" | "tooLong";

/** The one message-box error to show, or undefined when only other fields failed. */
export function feedbackError(error: z.ZodError): FeedbackError | undefined {
  const issue = error.issues.find((i) => i.path[0] === "message");
  if (!issue) return undefined;
  return issue.code === "too_big" ? "tooLong" : "empty";
}
