import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSchool, schools, schoolTimeZone } from "@/content/schools";
import { getZones } from "@/lib/data";
import { formatDateTime, pick, pickL10n } from "@/lib/localize";
import { requireStaff } from "@/lib/staff-auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { REPORT_COLUMNS, type ReportRow } from "@/lib/threads";
import { AlertIcon } from "@/components/icons";
import { SignOutButton } from "@/components/staff/SignOutButton";
import { DeleteReportButton, DismissButton } from "@/components/staff/ReportControls";

export async function generateMetadata({ params }: PageProps<"/[locale]/staff">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "staff" });
  return { title: t("inboxTitle") };
}

export default async function StaffInboxPage({ params, searchParams }: PageProps<"/[locale]/staff">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const staff = await requireStaff(locale);
  const t = await getTranslations("staff");
  const tr = await getTranslations("report");
  const ts = await getTranslations("status");
  const sp = await searchParams;
  const showAll = sp.show === "all";

  // Staff are always limited to their own school; admins may filter.
  const schoolFilter = staff.role === "admin" ? (typeof sp.school === "string" && getSchool(sp.school)?.id) || null : staff.schoolId;

  const db = getServerSupabase();
  let query = db!
    .from("reports")
    .select(REPORT_COLUMNS)
    .order("last_message_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(200);
  if (schoolFilter) query = query.eq("school_id", schoolFilter);
  if (!showAll) query = query.neq("status", "closed");

  // Totals for the summary row: counted in the database, not limited to the 200 listed below.
  const countReports = () => {
    const q = db!.from("reports").select("id", { count: "exact", head: true });
    return schoolFilter ? q.eq("school_id", schoolFilter) : q;
  };
  const [{ data, error }, zones, totalRes, openRes, urgentRes] = await Promise.all([
    query,
    getZones(),
    countReports(),
    countReports().neq("status", "closed"),
    countReports().eq("urgent", true).neq("status", "closed"),
  ]);
  const totals = [
    { label: t("totalReports"), value: totalRes.count },
    { label: t("totalOpen"), value: openRes.count },
    { label: t("totalUrgent"), value: urgentRes.count },
  ];
  const reports = (data ?? []) as ReportRow[];
  const zoneName = Object.fromEntries(zones.map((z) => [z.id, pick(z, "name", locale)]));
  const schoolName = (id: string) => {
    const s = getSchool(id);
    return s ? pickL10n(s.name, locale) : id;
  };
  const filterHref = (next: { school?: string | null; show?: string | null }) => {
    const query: Record<string, string> = {};
    const school = next.school === undefined ? (staff.role === "admin" ? schoolFilter : null) : next.school;
    const show = next.show === undefined ? (showAll ? "all" : null) : next.show;
    if (school) query.school = school;
    if (show) query.show = show;
    return { pathname: "/staff" as const, query };
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 pt-10 pb-6 sm:pt-14">
        <div>
          <h1 className="text-4xl font-bold">{t("inboxTitle")}</h1>
          <p className="mt-2 text-lg text-muted">
            {t("signedInAs", {
              name: staff.displayName,
              scope: staff.schoolId ? schoolName(staff.schoolId) : t("allSchools"),
            })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/staff/songs" className="btn btn-secondary">
            {t("songsTitle")}
          </Link>
          {staff.role === "admin" && (
            <Link href="/staff/feedback" className="btn btn-secondary">
              {t("feedbackTitle")}
            </Link>
          )}
          <SignOutButton />
        </div>
      </div>

      <section aria-labelledby="totals-title" className="mb-8">
        <h2 id="totals-title" className="sr-only">
          {t("totalsTitle")}
        </h2>
        <dl className="grid gap-3 sm:grid-cols-3">
          {totals.map((s) => (
            <div key={s.label} className="card">
              <dt className="text-base text-muted">{s.label}</dt>
              <dd className="mt-1 text-4xl font-bold tabular-nums">{s.value ?? "–"}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-base text-muted">{t("totalsNote")}</p>
      </section>

      <div className="mb-6 flex flex-wrap gap-2">
        {staff.role === "admin" && (
          <>
            <Link href={filterHref({ school: null })} aria-current={!schoolFilter ? "page" : undefined} className="chip">
              {t("allSchools")}
            </Link>
            {schools.map((s) => (
              <Link key={s.id} href={filterHref({ school: s.id })} aria-current={schoolFilter === s.id ? "page" : undefined} className="chip">
                {pickL10n(s.name, locale)}
              </Link>
            ))}
            <span className="mx-2 border-l border-border" aria-hidden="true" />
          </>
        )}
        <Link href={filterHref({ show: null })} aria-current={!showAll ? "page" : undefined} className="chip">
          {t("filterOpen")}
        </Link>
        <Link href={filterHref({ show: "all" })} aria-current={showAll ? "page" : undefined} className="chip">
          {t("filterAll")}
        </Link>
      </div>

      {error && <p className="callout callout-danger">{t("loadError")}</p>}
      {!error && reports.length === 0 && <p className="text-muted">{t("inboxEmpty")}</p>}

      <ul className="flex flex-col gap-3">
        {reports.map((r) => {
          // Names the report in the buttons' accessible names, e.g. "Dismiss report: Online · 24 Dec 2026".
          const sentAt = formatDateTime(r.created_at, locale, schoolTimeZone(r.school_id));
          const reportName = `${tr(`type.${r.type}`)} · ${sentAt}`;
          return (
            <li key={r.id} className="card flex flex-col gap-3 hover:border-brand sm:flex-row sm:items-center sm:justify-between">
              <Link href={`/staff/reports/${r.id}`} className="flex-1 no-underline">
                <p className="flex flex-wrap items-center gap-2 text-lg font-bold text-text">
                  {r.urgent && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-danger-soft px-2 text-base text-danger">
                      <AlertIcon size={18} />
                      {t("urgent")}
                    </span>
                  )}
                  {tr(`type.${r.type}`)}
                  {r.zone_id && <span className="font-normal text-muted">· {zoneName[r.zone_id] ?? r.zone_id}</span>}
                </p>
                <p className="text-base text-muted">
                  {staff.role === "admin" && `${schoolName(r.school_id)} · `}
                  {t("sentOn", { date: sentAt })}
                </p>
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-surface-2 px-2 text-text">{ts(r.status)}</span>
                {r.status !== "closed" && <DismissButton reportId={r.id} label={t("dismissLabel", { report: reportName })} />}
                <DeleteReportButton reportId={r.id} label={t("deleteLabel", { report: reportName })} />
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
