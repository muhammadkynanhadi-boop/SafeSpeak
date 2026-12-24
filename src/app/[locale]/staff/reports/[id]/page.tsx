import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { z } from "zod";
import { Link } from "@/i18n/navigation";
import { site } from "@/config/site";
import { getSchool, schoolTimeZone } from "@/content/schools";
import { getZones } from "@/lib/data";
import { formatDateTime, pick, pickL10n } from "@/lib/localize";
import { auditView, canSee, requireStaff } from "@/lib/staff-auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { loadMessages, REPORT_COLUMNS, type ReportRow } from "@/lib/threads";
import { listAttachments } from "@/lib/attachments";
import { AlertIcon, MailIcon } from "@/components/icons";
import { DeleteReportButton, StatusPicker } from "@/components/staff/ReportControls";
import { PrintButton } from "@/components/staff/PrintReport";
import { ReportLetter } from "@/components/staff/ReportLetter";
import { AttachmentGallery } from "@/components/staff/AttachmentGallery";

export async function generateMetadata({ params }: PageProps<"/[locale]/staff/reports/[id]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "staff" });
  return { title: t("reportTitle") };
}

export default async function StaffReportPage({ params }: PageProps<"/[locale]/staff/reports/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const staff = await requireStaff(locale);
  if (!z.uuid().safeParse(id).success) notFound();

  const db = getServerSupabase()!;
  const { data } = await db.from("reports").select(REPORT_COLUMNS).eq("id", id).maybeSingle();
  const report = data as ReportRow | null;
  // Reports from another school look exactly like reports that do not exist.
  if (!report || !canSee(staff, report.school_id)) notFound();

  await auditView(staff, id);

  const [messages, attachmentNames, zones, t, tr, ts, tm] = await Promise.all([
    loadMessages(db, id),
    listAttachments(db, id),
    getZones(),
    getTranslations("staff"),
    getTranslations("report"),
    getTranslations("status"),
    getTranslations("meta"),
  ]);
  const school = getSchool(report.school_id);
  const schoolName = school ? pickL10n(school.name, locale) : report.school_id;
  const zone = zones.find((z) => z.id === report.zone_id);
  // Only the reporter's own note is shown; there is no chat any more.
  const notes = messages.filter((m) => m.sender === "reporter");
  // In the school's time zone, to the second (the server runs in UTC).
  const time = (iso: string) => formatDateTime(iso, locale, schoolTimeZone(report.school_id));

  const facts: [string, string | null][] = [
    [t("factSchool"), schoolName],
    [t("factType"), tr(`type.${report.type}`)],
    [t("factSent"), time(report.created_at)],
    [t("factSetting"), report.setting ? tr(`setting.${report.setting}`) : null],
    [t("factZone"), zone ? pick(zone, "name", locale) : null],
    [t("factTime"), report.time_slot ? tr(`time.${report.time_slot}`) : null],
    [t("factChannel"), report.channel ? tr(`channel.${report.channel}`) : null],
    [t("factDuration"), report.duration ? tr(`duration.${report.duration}`) : null],
    [t("factScore"), report.score ? `${report.score} / 5 · ${tr(`scale.${report.score}`)}` : null],
  ];
  // "Send with Gmail": opens Gmail's compose window to the school. Only a link to this report goes in
  // the email, never the note or photos, because a school's general inbox may be read by many people.
  const schoolEmail = school?.email;
  const gmailHref = schoolEmail
    ? `https://mail.google.com/mail/?${new URLSearchParams({
        view: "cm",
        fs: "1",
        to: schoolEmail,
        su: t("gmailSubject", { id: report.id }),
        body: t("gmailBody", { url: `${site.url}/${locale}/staff/reports/${report.id}`, name: staff.displayName }),
      })}`
    : null;
  const attachmentUrls = attachmentNames.map((name) => `/api/staff/reports/${report.id}/attachments/${name}`);
  // Suggested file name for "Save as PDF", e.g. SafeSpeak-report-1a2b3c4d-2026-12-24.
  const pdfName = `SafeSpeak-report-${report.id.slice(0, 8)}-${report.created_at.slice(0, 10)}`;

  return (
    <>
      <ReportLetter
        siteName={tm("siteName")}
        title={t("reportTitle")}
        confidential={t("printConfidential")}
        idLabel={t("factId")}
        reportId={report.id}
        stampTemplate={t("printedBy", { name: staff.displayName, date: "{date}" })}
        fileName={pdfName}
        urgentNote={report.urgent ? t("urgentNote") : null}
        factsTitle={t("factsTitle")}
        facts={[...facts.filter((f): f is [string, string] => !!f[1]), [t("statusTitle"), ts(report.status)]]}
        threadTitle={t("threadTitle")}
        threadHint={t("threadHint")}
        notes={notes.map((m) => ({ id: m.id, text: m.text, time: time(m.createdAt) }))}
        emptyText={t("threadEmpty")}
        attachmentsTitle={t("attachmentsTitle")}
        attachmentUrls={attachmentUrls}
        attachmentAlt={t("attachmentAlt", { n: "{n}" })}
      />

      {/* What staff see on screen; the printout above replaces it in the PDF. */}
      <div className="print:hidden">
        <p className="pt-8">
          <Link href="/staff" className="inline-flex min-h-11 items-center font-bold">
            ← {t("backToInbox")}
          </Link>
        </p>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-4xl font-bold">{t("reportTitle")}</h1>
          <div className="flex flex-wrap items-start gap-3">
            <PrintButton label={t("downloadPdf")} hint={t("downloadPdfHint")} />
            {gmailHref && schoolEmail && (
              <div className="flex flex-col items-start gap-1 sm:items-end">
                <a
                  href={gmailHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  aria-label={t("gmailLabel", { email: schoolEmail })}
                  aria-describedby="gmail-hint"
                >
                  <MailIcon />
                  <span>{t("gmail")}</span>
                </a>
                <p id="gmail-hint" className="max-w-56 text-sm text-muted sm:text-right">
                  {t("gmailHint", { email: schoolEmail })}
                </p>
              </div>
            )}
            <DeleteReportButton reportId={report.id} label={t("deleteLabel", { report: `${tr(`type.${report.type}`)} · ${time(report.created_at)}` })} afterHref="/staff" />
          </div>
        </div>

        {report.urgent && (
          <p className="callout callout-danger mt-6 flex gap-3 font-bold">
            <AlertIcon className="mt-1 flex-none text-danger" size={22} />
            {t("urgentNote")}
          </p>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_2fr]">
          <aside className="flex flex-col gap-6">
            <section className="card" aria-labelledby="facts-title">
              <h2 id="facts-title" className="text-xl font-bold">
                {t("factsTitle")}
              </h2>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                {facts
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-muted">{k}</dt>
                      <dd className="font-bold">{v}</dd>
                    </div>
                  ))}
              </dl>
            </section>
            <section className="card" aria-labelledby="status-title">
              <h2 id="status-title" className="text-xl font-bold">
                {t("statusTitle")}
              </h2>
              <p className="mt-1 text-muted">{t("statusHint")}</p>
              <StatusPicker reportId={report.id} current={report.status} labels={{
                received: ts("received"),
                reviewing: ts("reviewing"),
                action_taken: ts("action_taken"),
                closed: ts("closed"),
              }} />
            </section>
          </aside>

          <div className="flex flex-col gap-6">
            <section className="card" aria-labelledby="note-title">
              <h2 id="note-title" className="text-xl font-bold">
                {t("threadTitle")}
              </h2>
              <p className="mt-1 text-muted">{t("threadHint")}</p>
              {notes.length === 0 ? (
                <p className="mt-4 text-muted">{t("threadEmpty")}</p>
              ) : (
                <ol className="mt-4 flex flex-col gap-3" aria-label={t("threadTitle")}>
                  {notes.map((m) => (
                    <li key={m.id} className="flex flex-col items-start">
                      <div className="w-full rounded-2xl border border-border bg-surface-2 px-4 py-3">
                        <p className="whitespace-pre-line break-words">{m.text}</p>
                      </div>
                      <p className="mt-1 px-1 text-sm text-muted">{time(m.createdAt)}</p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
            {attachmentUrls.length > 0 && (
              <AttachmentGallery
                urls={attachmentUrls}
                labels={{
                  title: t("attachmentsTitle"),
                  hint: t("attachmentsHint"),
                  show: t("attachmentsShow"),
                  hide: t("attachmentsHide"),
                  open: t("attachmentOpen", { n: "{n}" }),
                  alt: t("attachmentAlt", { n: "{n}" }),
                }}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
