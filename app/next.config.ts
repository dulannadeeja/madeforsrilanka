import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite (in-memory PostgreSQL for local work and CI) loads its own WebAssembly files.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
