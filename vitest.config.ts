import path from "node:path";

import react from "@vitejs/plugin-react";
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    include: ["**/*.test.{ts,tsx}"],
    exclude: [...configDefaults.exclude, ".next", "e2e", ".claude/**"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./") },
  },
});
