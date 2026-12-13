import { createServerClient } from "@supabase/ssr";
import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

/** /zh-TW/staff, /id/staff/reports/... : only staff pages ever get auth cookies. */
const STAFF_PATH = /^\/[^/]+\/staff(?:\/|$)/;

export default async function proxy(request: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey || !STAFF_PATH.test(request.nextUrl.pathname)) return intl(request);

  // Refresh the staff session before rendering. New cookies go onto the request first,
  // so the page sees them (next-intl forwards the request headers), then onto the response.
  let toSet: { name: string; value: string; options: Record<string, unknown> }[] = [];
  let cacheHeaders: Record<string, string> = {};
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies, headers) {
        cookies.forEach(({ name, value }) => request.cookies.set(name, value));
        toSet = cookies;
        cacheHeaders = headers;
      },
    },
  });
  await supabase.auth.getUser();

  const response = intl(request);
  toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
  Object.entries(cacheHeaders).forEach(([key, value]) => response.headers.set(key, value));
  return response;
}

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
