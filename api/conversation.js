import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { parseFeedback } from "../src/lib/course.js";
import { validSpeech } from "../src/lib/speech-pcm.js";
const schema = z
  .object({
    lesson: z.number().int().min(1).max(50).optional(),
    history: z
      .array(
        z.object({
          prompt: z.string().max(300),
          text: z.string().max(400),
          reply: z.string().max(300).optional(),
        }),
      )
      .max(4)
      .optional(),
    mode: z.enum(["free", "mission", "coach"]),
    prompt: z.string().max(300),
    text: z.string().trim().min(1).max(400),
  })
  .strict();
const env = process.env;
import { instructions } from "../prompts/conversation.v1.js";
const paused = new Map();
async function complete(input, signal) {
  const providers = [
    [
      "groq",
      env.GROQ_API_KEY,
      env.GROQ_MODEL,
      "https://api.groq.com/openai/v1/chat/completions",
    ],
    [
      "gemini",
      env.GEMINI_API_KEY,
      env.GEMINI_MODEL,
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    ],
    [
      "openrouter",
      env.OPENROUTER_API_KEY,
      env.OPENROUTER_MODEL?.endsWith(":free") ? env.OPENROUTER_MODEL : null,
      "https://openrouter.ai/api/v1/chat/completions",
    ],
  ];
  for (const [name, key, model, url] of providers) {
    if (!key || !model || paused.get(name) > Date.now() || signal.aborted)
      continue;
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          authorization: "Bearer " + key,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model,
          max_tokens: 480,
          messages: [
            { role: "system", content: instructions(input.mode) },
            { role: "user", content: JSON.stringify(input) },
          ],
        }),
        signal: AbortSignal.any([signal, AbortSignal.timeout(3500)]),
      });
      if (response.ok) {
        const raw = (await response.json()).choices?.[0]?.message?.content;
        const valid = parseFeedback(raw);
        if (valid?.model_answers) return JSON.stringify(valid);
      }
    } catch {
      /* fail over without logging private input */
    }
    paused.set(name, Date.now() + 30000);
  }
  return null;
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const fail = (status) =>
    res.status(status).json({
      error:
        status === 403
          ? "owner_only"
          : status === 429
            ? "budget"
            : "unavailable",
    });
  if (req.method !== "POST") return fail(405);
  const token = req.headers.authorization?.match(/^Bearer ([^ ]+)$/)?.[1];
  if (
    !token ||
    !env.NIHONGO_AI_USER_ID ||
    !env.SUPABASE_SERVICE_ROLE_KEY ||
    !env.SUPABASE_URL
  )
    return fail(403);
  try {
    const client = createClient(
      env.SUPABASE_URL,
      env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const {
      data: { user },
    } = await client.auth.getUser(token);
    if (!user || user.is_anonymous || user.id !== env.NIHONGO_AI_USER_ID)
      return fail(403);
    const mime = req.headers["content-type"]?.split(";")[0];
    const audio = mime === "audio/wav" || mime === "application/octet-stream";
    const data = audio ? null : schema.safeParse(req.body);
    if (
      audio
        ? !Buffer.isBuffer(req.body) || !validSpeech(req.body)
        : mime !== "application/json" || !data.success
    )
      return fail(400);
    const network_hash = createHash("sha256")
      .update(
        req.headers["x-vercel-forwarded-for"] ||
          req.socket.remoteAddress ||
          "local",
      )
      .digest("hex");
    const quota = await client.rpc("reserve_nihongo", {
      owner_id: user.id,
      network_hash,
    });
    if (quota.error) return fail(503);
    if (quota.data !== true) return fail(429);
    const signal = AbortSignal.timeout(8000);
    if (audio) {
      if (!env.GROQ_API_KEY) return fail(503);
      const form = new FormData();
      form.set("model", "whisper-large-v3-turbo");
      form.set("language", "ja");
      form.set(
        "file",
        new Blob([req.body], { type: "audio/wav" }),
        "speech.wav",
      );
      const r = await fetch(
        "https://api.groq.com/openai/v1/audio/transcriptions",
        {
          method: "POST",
          headers: { authorization: "Bearer " + env.GROQ_API_KEY },
          body: form,
          signal,
        },
      );
      if (!r.ok) return fail(r.status === 429 ? 429 : 503);
      const { text } = await r.json();
      if(typeof text!=="string" || !text.trim()) return fail(503);
      return res.status(200).json({ text: text.trim() });
    }
    const reply = await complete(data.data, signal);
    return reply ? res.status(200).json({ reply }) : fail(503);
  } catch {
    return fail(503);
  }
}
