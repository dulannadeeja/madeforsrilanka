import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // The Kotiya 2.0 engine: at most 120 characters a line, comments too (Phase B item 6, 2026-12-29; builder, to confirm
  // with Dulan). Rule texts and messages (strings) may be longer. Prettier formats the code (npm run format).
  {
    files: ["src/lib/kotiya/**/*.ts"],
    ignores: ["src/lib/kotiya/**/*.test.ts", "src/lib/kotiya/golden/**", "src/lib/kotiya/validate/corrupt/**", "src/lib/kotiya/testing/**"],
    rules: {
      "max-len": ["error", { code: 120, ignoreStrings: true, ignoreTemplateLiterals: true, ignoreRegExpLiterals: true, ignoreUrls: true }],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Left behind by an interrupted mutation run (stryker.config.mjs):
    ".stryker-tmp/**",
    // Copied from node_modules on install (map worker), not our code:
    "public/maplibre-gl-worker.mjs",
  ]),
]);

export default eslintConfig;
