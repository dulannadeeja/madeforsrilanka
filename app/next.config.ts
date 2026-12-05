import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // PGlite (in-memory PostgreSQL for local work and CI) loads its own WebAssembly files.
  serverExternalPackages: ["@electric-sql/pglite"],
  // Photos as AVIF where the browser takes it (about half the size of JPEG), else WebP (step 8.2: speed).
  images: { formats: ["image/avif", "image/webp"] },
  // The map file and its fonts change rarely: browsers keep them a day instead of asking again on every visit.
  async headers() {
    return [{ source: "/map/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }] }];
  },
};

// Page text: src/i18n/request.ts reads messages/en.json.
export default createNextIntlPlugin()(nextConfig);
