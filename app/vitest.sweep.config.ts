import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// The big answer sweep (npm run sweep): every answer Kotiya can get. Not part of npm test; runs weekly on GitHub.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)), "server-only": fileURLToPath(new URL("./src/test/server-only.ts", import.meta.url)) } },
  test: { include: ["src/**/*.sweep.ts"], environment: "node", testTimeout: 24 * 3600_000, setupFiles: ["src/test/setup.ts"] },
});
