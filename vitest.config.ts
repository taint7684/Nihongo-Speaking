import { defineConfig } from "vitest/config";
import { coursePlugin } from "./scripts/course-data.js";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react(), coursePlugin()],
  test: {
    environment: "jsdom",
    include: [
      "tests/**/*.test.js",
      "tests/**/*.test.ts",
      "tests/**/*.test.tsx",
    ],
    setupFiles: "./tests/setup.ts",
    globals: true,
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    json: { namedExports: true },
  },
});
