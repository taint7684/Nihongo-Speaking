import { getSupabaseClient } from "../../data/supabaseClient.js";
import { checkAIAvailability, recordAIRequest } from "../../data/aiBudget.js";

export async function requestPracticeReply({ consent, mode, lesson, context, cue, text }, signal) {
  if (consent !== true || signal.aborted || globalThis.navigator?.onLine === false) return null;

  const availability = checkAIAvailability();
  if (!availability.available) {
    console.warn("AI request blocked:", availability.reason);
    return null;
  }

  const controller = new AbortController();
  const deadline = controller.signal;
  const cancel = () => controller.abort();
  signal.addEventListener("abort", cancel, { once: true });
  const timer = setTimeout(cancel, 12000);
  const aborted = new Promise((resolve) => {
    deadline.addEventListener("abort", () => resolve(null), { once: true });
  });

  try {
    const client = getSupabaseClient();
    const answered = async () => {
      const { data } = await client.auth.getSession();
      const token = data?.session?.access_token;
      if (!token || deadline.aborted) return null;
      const { data: result, error } = await client.functions.invoke("gemini-practice", {
        headers: { Authorization: `Bearer ${token}` },
        body: { consent, mode, lesson, context, cue, text },
        signal: deadline,
      });
      return !error && typeof result?.reply === "string" ? result.reply.trim() || null : null;
    };
    const reply = await Promise.race([answered(), aborted]);
    recordAIRequest(!!reply);
    return reply;
  } catch {
    recordAIRequest(false);
    return null;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
  }
}

export function getAIStatus() {
  return checkAIAvailability();
}
