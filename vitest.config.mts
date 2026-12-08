import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Reuse the "@/*" alias from tsconfig.json instead of repeating it here.
    tsconfigPaths: true,
  },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
