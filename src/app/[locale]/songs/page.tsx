import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getContacts } from "@/lib/data";
import { getWallSongs } from "@/lib/songs";
import { QuickNumbers } from "@/components/QuickNumbers";
import { SongsView } from "@/components/songs/SongsView";

/** Approved songs change when a teacher checks them, so render per request. */
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/[locale]/songs">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "songs" });
  return { title: t("title"), description: t("heading") };
}

export default async function SongsPage({ params }: PageProps<"/[locale]/songs">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [songs, contacts] = await Promise.all([getWallSongs(locale), getContacts()]);

  // Same urgent numbers as the report form, the visitor's likely country first.
  const country = locale === "id" ? "ID" : "TW";
  const urgent = contacts
    .filter((c) => c.kind === "emergency" || ["id-sapa-129", "tw-113"].includes(c.id))
    .sort((a, b) => Number(b.country === country) - Number(a.country === country));

  return <SongsView initialSongs={songs} urgentNumbers={<QuickNumbers contacts={urgent} />} />;
}
