import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { formatDate } from "@/lib/localize";
import { decryptNote } from "@/lib/secrets";
import { requireStaff } from "@/lib/staff-auth";
import { getServerSupabase } from "@/lib/supabase-server";
import { SignOutButton } from "@/components/staff/SignOutButton";

type FeedbackRow = { id: number; created_at: string; source: string; rating: number | null; language: string; body_encrypted: string };

export async function generateMetadata({ params }: PageProps<"/[locale]/staff/feedback">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "staff" });
  return { title: t("feedbackTitle") };
}

/** Kritik dan saran about the website. Admins only: feedback is not tied to a school. */
export default async function StaffFeedbackPage({ params }: PageProps<"/[locale]/staff/feedback">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const staff = await requireStaff(locale);
  if (staff.role !== "admin") redirect({ href: "/staff", locale });
  const t = await getTranslations("staff");
  const tf = await getTranslations("feedback");

  const db = getServerSupabase();
  const { data, error, count } = await db!
    .from("feedback")
    .select("id, created_at, source, rating, language, body_encrypted", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = ((data ?? []) as FeedbackRow[]).map((r) => {
    let text: string | null;
    try {
      text = decryptNote(r.body_encrypted);
    } catch {
      text = null;
    }
    return { ...r, text };
  });

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 pt-10 pb-6 sm:pt-14">
        <div>
          <Link href="/staff" className="text-base">
            ← {t("backToInbox")}
          </Link>
          <h1 className="mt-2 text-4xl font-bold">{t("feedbackTitle")}</h1>
          {!error && <p className="mt-2 text-lg text-muted">{t("feedbackCount", { count: count ?? rows.length })}</p>}
        </div>
        <SignOutButton />
      </div>

      {error && <p className="callout callout-danger">{t("feedbackLoadError")}</p>}
      {!error && rows.length === 0 && <p className="text-muted">{t("feedbackEmpty")}</p>}

      <ul className="flex flex-col gap-3">
        {rows.map((r) => (
          <li key={r.id} className="card">
            <p className="flex flex-wrap items-center gap-2 text-base text-muted">
              <span>{t("sentOn", { date: formatDate(r.created_at, locale) })}</span>
              <span aria-hidden="true">·</span>
              <span>{r.source === "after_report" ? t("feedbackFromReport") : t("feedbackFromPage")}</span>
              <span aria-hidden="true">·</span>
              <span className="uppercase">{r.language}</span>
              {r.rating !== null && (
                <span className="rounded-md bg-surface-2 px-2 font-bold text-text">
                  {t("feedbackRating", { rating: r.rating, word: tf(`rating.${r.rating}`) })}
                </span>
              )}
            </p>
            <p className="mt-2 text-lg whitespace-pre-wrap">{r.text ?? <span className="text-muted">{t("feedbackUnreadable")}</span>}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
