import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Kotiya 2.0 code coverage (npm run test:coverage; Phase A, 2026-12-29). Only the engine in src/lib/kotiya: not Kotiya 1
// (src/lib/kotiya-*.ts), not the tests, the golden grid, the corruption fixtures, the test helpers or the scripts.
// In batches (each under about 3 minutes), then one merged report with the thresholds:
//   COVERAGE_SHARD=1 npx vitest run -c vitest.coverage.config.mts --coverage --shard=1/5 --reporter=blob   (and 2/5 to 5/5;
//   reports in .vitest/blob; COVERAGE_SHARD=1 skips the thresholds, a batch covers only part of the code)
//   npx vitest --merge-reports .vitest/blob -c vitest.coverage.config.mts --coverage
// `npm run test:coverage` runs it all in one go (about 10 minutes). Thresholds: the level measured on 2026-12-29 (a3281e5 + this
// commit; statements 97.6, branches 91.7, functions 97.6, lines 99.4 %), rounded down to the nearest 5 %
// (research/kotiya-2/wp0/10-wp1-evidence.md §10). Raise them when the measured level rises; never lower them to pass.
// The same alias, setup and time limit as vitest.config.mts (copied, like the other configs: tsc refuses an import of a .mts path).
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)), "server-only": fileURLToPath(new URL("./src/test/server-only.ts", import.meta.url)) } },
  test: {
    include: ["src/lib/kotiya/**/*.test.ts"],
    environment: "node",
    testTimeout: 30_000,
    setupFiles: ["src/test/setup.ts"],
    coverage: {
      provider: "v8",
      include: ["src/lib/kotiya/**/*.ts"],
      exclude: ["src/lib/kotiya/**/*.test.ts", "src/lib/kotiya/golden/**", "src/lib/kotiya/validate/corrupt/**", "src/lib/kotiya/testing/**"],
      reporter: ["text-summary", "json-summary", "text"],
      reportsDirectory: "coverage/kotiya",
      thresholds: process.env.COVERAGE_SHARD === "1" ? {} : { statements: 95, branches: 90, functions: 95, lines: 95 },
    },
  },
});
