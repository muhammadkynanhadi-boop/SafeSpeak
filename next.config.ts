import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // cacheComponents is intentionally off: the strict nonce-based CSP (Phase 5)
  // renders every page per request anyway, and next-intl is simpler without it.
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // Room for up to 3 shrunk photos (site.attachmentMax x site.attachmentMaxBytes) plus the form.
      // Stay under Vercel's 4.5 MB request limit.
      bodySizeLimit: "4mb",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
