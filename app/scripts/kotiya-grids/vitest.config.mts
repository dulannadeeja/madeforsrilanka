import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// The grid runner (npm run grid:run): not part of npm test.
const app = fileURLToPath(new URL("../..", import.meta.url));
export default defineConfig({
  root: app,
  resolve: { alias: { "@": `${app}src`, "server-only": `${app}src/test/server-only.ts` } },
  test: { include: ["scripts/kotiya-grids/*.run.ts"], environment: "node", testTimeout: 3_600_000, setupFiles: ["src/test/setup.ts"] },
});
