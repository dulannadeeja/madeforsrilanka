import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Tests for the mutation run (npm run test:mutation, stryker.config.mjs): only the checker's own tests.
// The same alias, setup and time limit as vitest.config.mts (copied; mergeConfig would join the include lists).
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)), "server-only": fileURLToPath(new URL("./src/test/server-only.ts", import.meta.url)) } },
  test: { include: ["src/lib/kotiya/validate/**/*.test.ts"], environment: "node", testTimeout: 30_000, setupFiles: ["src/test/setup.ts"], env: { DATABASE_URL: "" } },
});
