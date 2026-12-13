import type { Metadata } from "next";

/**
 * Staff pages depend on the visitor's sign-in cookies, so they must render per request.
 * Without this, a build that runs before the Supabase variables are set (for example a
 * first Vercel deploy) would prerender /staff as a fixed redirect and /staff/login as
 * "not connected", and keep serving those until the next build.
 */
export const dynamic = "force-dynamic";

/** Staff pages are private: keep them out of search engines and history-friendly previews. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function StaffLayout({ children }: LayoutProps<"/[locale]/staff">) {
  return <div className="container-page pb-10">{children}</div>;
}
