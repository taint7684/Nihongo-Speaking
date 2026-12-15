// @vitest-environment node
import { expect, test, afterEach, vi } from "vitest";
import handler from "../api/conversation.js";
import {encodeSpeech} from "../src/lib/speech-pcm.js";
const { getUser, rpc } = vi.hoisted(() => ({ getUser: vi.fn(), rpc: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ auth: { getUser }, rpc }),
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
  vi.resetModules();
});
async function call({
  owner = true,
  quota = true,
  body = { mode: "coach", prompt: "こんにちは", text: "はい" },
  mime = "application/json",
} = {}) {
  for (const k of [
    "SUPABASE_URL",
    "NIHONGO_AI_USER_ID",
    "SUPABASE_SERVICE_ROLE_KEY",
    "GROQ_API_KEY",
    "GROQ_MODEL",
  ])
    vi.stubEnv(k, "mock");
  for (const k of ["OPENROUTER_API_KEY", "GEMINI_API_KEY"]) vi.stubEnv(k, "");
  getUser.mockResolvedValue({
    data: { user: { id: owner ? "mock" : "other" } },
  });
  rpc.mockResolvedValue({ data: quota });
  const res = {
    setHeader() {},
    status(s) {
      this.code = s;
      return this;
    },
    json(v) {
      this.body = v;
    },
  };
  await handler(
    {
      method: "POST",
      headers: { authorization: "Bearer mock", "content-type": mime },
      socket: { remoteAddress: "local" },
      body,
    },
    res,
  );
  return res;
}
test("nonowner, malformed sound, exhausted budget never reach providers", async () => {
  const provider = vi.fn();
  vi.stubGlobal("fetch", provider);
  expect((await call({ owner: false })).code).toBe(403);
  expect((await call({ body: Buffer.from("x"), mime: "audio/wav" })).code).toBe(
    400,
  );
  expect(rpc).not.toHaveBeenCalled();
  expect((await call({ quota: false })).code).toBe(429);
  expect(provider).not.toHaveBeenCalled();
});
test("WAV giữ nguyên byte qua đường truyền nhị phân và không nhận bản chép rỗng", async () => {
  const body=Buffer.from(encodeSpeech(new Float32Array([0.7,-0.9,0.12])));
  const mime="application/octet-stream";
  const provider=vi.fn().mockResolvedValueOnce(Response.json({text:" はい "}))
    .mockResolvedValueOnce(Response.json({text:"   "}));
  vi.stubGlobal("fetch",provider);
  expect((await call({body,mime})).body).toEqual({text:"はい"});
  const file=provider.mock.calls[0][1].body.get("file");
  expect(file.type).toBe("audio/wav");
  expect(Buffer.from(await file.arrayBuffer())).toEqual(body);
  expect((await call({body,mime})).code).toBe(503);
  expect((await call({body:Buffer.from("bad"),mime})).code).toBe(400);
  expect(provider).toHaveBeenCalledTimes(2);
});
test("a single completion carries both answers", async () => {
  const provider = vi
    .fn()
    .mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [
          {
            message: {
              content: JSON.stringify({
                corrected_text: "はい",
                model_answers: ["はい", "ええ"],
              }),
            },
          },
        ],
      }),
    });
  vi.stubGlobal("fetch", provider);
  expect((await call()).code).toBe(200);
  expect(provider).toHaveBeenCalledTimes(1);
});
test("timeout closes the circuit and preserves local fallback", async () => {
  const provider = vi
    .fn()
    .mockRejectedValue(new DOMException("timeout", "TimeoutError"));
  vi.stubGlobal("fetch", provider);
  expect((await call()).code).toBe(503);
  expect((await call()).code).toBe(503);
  expect(provider).toHaveBeenCalledTimes(1);
});
