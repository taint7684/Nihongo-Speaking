import { conversationDev } from "./scripts/conversation-dev.js";
import { coursePlugin } from "./scripts/course-data.js";
import {runtimeBatchPlugin} from "./scripts/runtime-batch.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { audioAssets } from "./scripts/audio-assets.js";

export default defineConfig(({ mode }) => ({
  cacheDir: mode === "e2e" ? "node_modules/.vite-e2e" : "node_modules/.vite",
  plugins: [audioAssets(), react(), runtimeBatchPlugin(), coursePlugin(), conversationDev()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    json: { namedExports: true },
  },
}));
