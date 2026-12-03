import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // PGlite (in-memory PostgreSQL for local work and CI) loads its own WebAssembly files.
  serverExternalPackages: ["@electric-sql/pglite"],
};

// Page text: src/i18n/request.ts reads messages/en.json.
export default createNextIntlPlugin()(nextConfig);
