import { loadEnv } from "vite";
import handler from "../api/conversation.js";
export function conversationDev() {
  return {
    name: "nihongo-conversation",
    configureServer(server) {
      if (server.config.mode !== "e2e") {
        const values = loadEnv(server.config.mode, server.config.root, [
          "SUPABASE_",
          "NIHONGO_AI_",
          "GROQ_",
          "GEMINI_",
          "OPENROUTER_",
        ]);
        for (const [name, value] of Object.entries(values))
          process.env[name] ??= value;
      }
      server.middlewares.use("/api/conversation", async (req, res) => {
        res.status = (n) => {
          res.statusCode = n;
          return res;
        };
        res.json = (obj) => {
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(obj));
        };
        try {
          const chunks = [];
          let size = 0;
          for await (const chunk of req) {
            size += chunk.length;
            if (size > 2000000) return res.status(413).json({ error: "size" });
            chunks.push(chunk);
          }
          const raw = Buffer.concat(chunks);
          req.body = req.headers["content-type"]?.startsWith("application/json")
            ? JSON.parse(raw.toString())
            : raw;
          await handler(req, res);
        } catch {
          res.status(400).json({ error: "invalid" });
        }
      });
    },
  };
}
