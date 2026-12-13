import { conversationDev } from "./scripts/conversation-dev.js";
import { coursePlugin } from "./scripts/course-data.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig(({ mode }) => ({
  cacheDir: mode === "e2e" ? "node_modules/.vite-e2e" : "node_modules/.vite",
  plugins: [react(), coursePlugin(), conversationDev()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    json: { namedExports: true },
  },
}));
