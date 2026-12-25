import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { schoolTimeZone } from "@/content/schools";
import { formatDateTime } from "@/lib/localize";
import { SONG_COLUMNS, type SongRow } from "@/lib/songs";
import { requireStaff } from "@/lib/staff-auth";
import { getServerSupabase } from "@/lib/supabase-server";
import type { SongStatus } from "@/lib/song-types";
import { AlertIcon } from "@/components/icons";
import { SignOutButton } from "@/components/staff/SignOutButton";
import { StaffSongList } from "@/components/staff/StaffSongList";

export async function generateMetadata({ params }: PageProps<"/[locale]/staff/songs">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "staff" });
  return { title: t("songsTitle") };
}

const tabs: SongStatus[] = ["pending", "approved", "rejected"];

/** Songs left on the public Songs page. Every signed-in staff member can check them. */
export default async function StaffSongsPage({ params, searchParams }: PageProps<"/[locale]/staff/songs">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const staff = await requireStaff(locale);
  const timeZone = staff.schoolId ? schoolTimeZone(staff.schoolId) : "Asia/Jakarta";
  const t = await getTranslations("staff");
  const sp = await searchParams;
  const show: SongStatus = tabs.includes(sp.show as SongStatus) ? (sp.show as SongStatus) : "pending";

  const db = getServerSupabase();
  const [{ data, error }, pendingRes] = await Promise.all([
    db!
      .from("songs")
      .select(SONG_COLUMNS)
      .eq("status", show)
      // Urgent notes first, then the oldest waiting song, so nothing waits forever.
      .order("urgent", { ascending: false })
      .order("created_at", { ascending: show === "pending" })
      .limit(200),
    db!.from("songs").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  const rows = ((data ?? []) as SongRow[]).map((r) => ({
    id: Number(r.id),
    title: r.title,
    artist: r.artist,
    artwork: r.artwork_url,
    preview: r.preview_url,
    url: r.track_url,
    note: r.note,
    language: r.language,
    status: r.status,
    urgent: r.urgent,
    sentAt: formatDateTime(r.created_at, locale, timeZone),
  }));

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 pt-10 pb-6 sm:pt-14">
        <div>
          <Link href="/staff" className="text-base">
            ← {t("backToInbox")}
          </Link>
          <h1 className="mt-2 text-4xl font-bold">{t("songsTitle")}</h1>
          <p className="mt-2 max-w-2xl text-lg text-muted">{t("songsLead")}</p>
        </div>
        <SignOutButton />
      </div>

      <p className="callout callout-warn mb-6 flex gap-3">
        <AlertIcon className="mt-1 flex-none" size={20} />
        <span>{t("songsUrgentNote")}</span>
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab}
            href={{ pathname: "/staff/songs", query: tab === "pending" ? {} : { show: tab } }}
            aria-current={show === tab ? "page" : undefined}
            className="chip"
          >
            {t(`songsTab.${tab}`)}
            {tab === "pending" && pendingRes.count ? ` (${pendingRes.count})` : ""}
          </Link>
        ))}
      </div>

      {error && <p className="callout callout-danger">{t("songsLoadError")}</p>}
      {!error && rows.length === 0 && <p className="text-muted">{t("songsEmpty")}</p>}
      {!error && rows.length > 0 && <StaffSongList songs={rows} />}
    </>
  );
}
