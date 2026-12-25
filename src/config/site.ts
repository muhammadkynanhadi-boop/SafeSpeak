/**
 * Campus-specific settings. Change these before launch.
 * Values marked PLACEHOLDER were not provided yet.
 */
export const site = {
  name: "SafeSpeak",
  /** Shown in the footer. The schools themselves are listed in src/content/schools.ts. */
  campusName: "SMA Labschool Jakarta & National Feng-Hsin Senior High School",
  /**
   * Production domain. Set NEXT_PUBLIC_SITE_URL in the environment; on Vercel it falls back
   * to the project's production domain, which Vercel provides automatically.
   */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://safespeak.example"),
  /** Free-text notes are deleted automatically after this many months. */
  noteRetentionMonths: 12,
  /** Minimum age to submit a report. Younger visitors are shown support contacts instead. */
  minimumAge: 18,
  /** A map cell or chart bar is shown only when it has at least this many reports. */
  minimumGroupSize: 5,
  /** Maximum length of a free-text note. */
  noteMaxLength: 500,
  /** Maximum length of one chat message. */
  messageMaxLength: 1000,
  /** Maximum length of one feedback message (kritik dan saran). */
  feedbackMaxLength: 1000,
  /** SafeSpeak's Instagram account, linked in the footer. */
  instagram: { handle: "safespeak_", url: "https://www.instagram.com/safespeak_/" },
  /** Photos a reporter can attach to one report. They are deleted after noteRetentionMonths too. */
  attachmentMax: 3,
  /** Longest side of an attached photo, in pixels, after it is shrunk. */
  attachmentMaxPixels: 2048,
  /** Largest photo the server accepts, in bytes, after the browser has shrunk it. */
  attachmentMaxBytes: 1_200_000,
  /** Longest note someone can leave with a song on the Songs page. */
  songNoteMaxLength: 90,
  /** New songs are refused while this many are still waiting for a teacher (stops a flood). */
  songPendingMax: 300,
  /**
   * Show the SafeSpeak team's starter playlist (src/content/starter-playlist.ts) on the Songs page,
   * labelled as picked by the team. Turn off once students have left enough songs.
   */
  starterPlaylist: true,
} as const;

/** Schools that receive reports. Keep in step with the check constraints in supabase/migrations. */
export const schoolIds = ["labschool-jakarta", "fenghsin"] as const;
export type SchoolId = (typeof schoolIds)[number];

/** Zone value for "somewhere else on campus"; stored as no zone. */
export const OTHER_ZONE = "__other";

export const reportTypes = ["place", "online", "harassment", "other"] as const;
export type ReportType = (typeof reportTypes)[number];

/** Time of day slots. Late night starts at 23:00 because perceived safety drops sharply after then (Chang, 2019). */
export const timeSlots = ["morning", "afternoon", "evening", "late_night"] as const;
export type TimeSlot = (typeof timeSlots)[number];

export const channels = ["group_chat", "social_media", "online_game", "class_platform", "other"] as const;
export type Channel = (typeof channels)[number];

export const durations = ["once", "days", "weeks", "months", "ongoing"] as const;
export type Duration = (typeof durations)[number];

export const statuses = ["received", "reviewing", "action_taken", "closed"] as const;
export type Status = (typeof statuses)[number];

/** Harassment reports can say where it happened without naming a zone. */
export const settings = ["campus", "online", "unsure"] as const;
export type Setting = (typeof settings)[number];
