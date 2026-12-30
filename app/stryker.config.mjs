// Mutation testing of the Kotiya 2.0 checker (npm run test:mutation). Stryker changes the checker code on purpose and
// reruns its tests; a "survived" mutant is a change no test noticed. Opt-in: not part of `npm run check`.
// A run takes about 3 to 6 seconds for each mutant on 4 cores, so keep a run small (under about 3 minutes): some lines of
// one file, e.g. `npm run test:mutation -- --mutate src/lib/kotiya/validate/count.ts:30-39`. A run of the whole checker
// (rules.ts and result.ts too) takes far longer.
/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
const config = {
  testRunner: "vitest",
  plugins: ["@stryker-mutator/vitest-runner"],
  vitest: { configFile: "vitest.mutation.config.mts" },
  mutate: ["src/lib/kotiya/validate/**/*.ts", "!src/lib/kotiya/validate/**/*.test.ts", "!src/lib/kotiya/validate/corrupt/**"],
  coverageAnalysis: "perTest",
  // A test run of one mutant can take long (the database is seeded in beforeAll, outside the measured test time). With
  // the default 5 s margin, mutants that nothing catches were reported as "timeout" (counted as caught) on 2026-12-29.
  timeoutMS: 60_000,
  reporters: ["html", "clear-text", "json", "progress"],
  htmlReporter: { fileName: "reports/mutation/mutation.html" },
  jsonReporter: { fileName: "reports/mutation/mutation.json" },
  ignorePatterns: ["/.next", "/coverage", "/.vitest", "/sweep-report"],
};

export default config;
