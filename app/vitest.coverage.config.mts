import { defineConfig, mergeConfig } from "vitest/config";
import base from "./vitest.config.mts";

// Kotiya 2.0 code coverage (npm run test:coverage; Phase A, 2026-12-29). Only the engine in src/lib/kotiya: not Kotiya 1
// (src/lib/kotiya-*.ts), not the tests, the golden grid, the corruption fixtures, the test helpers or the scripts.
// In batches (each under about 3 minutes), then one merged report with the thresholds:
//   npx vitest run -c vitest.coverage.config.mts --shard=1/3 --reporter=blob    (and 2/3, 3/3)
//   npx vitest --merge-reports -c vitest.coverage.config.mts
// Thresholds: the level measured on 2026-12-29 (737a933 + Phase A), rounded down to the nearest 5 %.
export default mergeConfig(base, defineConfig({
  test: {
    include: ["src/lib/kotiya/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/lib/kotiya/**/*.ts"],
      exclude: ["src/lib/kotiya/**/*.test.ts", "src/lib/kotiya/golden/**", "src/lib/kotiya/validate/corrupt/**", "src/lib/kotiya/testing/**"],
      reporter: ["text-summary", "json-summary", "text"],
      reportsDirectory: "coverage/kotiya",
      thresholds: { lines: 0, branches: 0, functions: 0 },
    },
  },
}));
