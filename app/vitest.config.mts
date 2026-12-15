import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)), "server-only": fileURLToPath(new URL("./src/test/server-only.ts", import.meta.url)) } },
  // 30 s per test: tests that run thousands of answer sets take about 6 s on GitHub's test machine (default limit 5 s).
  test: { include: ["src/**/*.test.ts"], environment: "node", testTimeout: 30_000, setupFiles: ["src/test/setup.ts"] },
});
