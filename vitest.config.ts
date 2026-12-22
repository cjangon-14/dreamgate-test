import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: { include: ["tests/**/*.test.ts"], env: { PGLITE_DIR: "memory://", DATABASE_URL: "", SESSION_SECRET: "test-secret-that-is-at-least-32-characters" } },
});
