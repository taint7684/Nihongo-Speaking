import { z } from "zod";
import { fsrs, createEmptyCard, Rating } from "ts-fsrs";
import settings from "../../config/fsrs.json" with { type: "json" };

export const guest = "00000000-0000-4000-8000-000000000000";
const uint = z.number().int().nonnegative();
const lesson = z.number().int().min(1).max(50);
const key = z
  .string()
  .min(1)
  .max(200)
  .refine((x) => !["__proto__", "constructor", "prototype"].includes(x));
const json = z.json();
const schemas = {
  my_info_changed: {
    fields: z.strictObject({
      name: z.string().max(80).optional(),
      country: z.string().max(80).optional(),
      hometown: z.string().max(80).optional(),
      age: z.number().int().min(0).max(130).nullable().optional(),
      job: z.string().max(80).optional(),
      company: z.string().max(80).optional(),
      hobbies: z.array(z.string().max(80)).max(12).optional(),
    }),
  },
  can_do_confirmed: {
    lessonId: lesson,
    canDoId: key,
    selfConfirmed: z.boolean(),
    recordingId: z.uuid().optional(),
    actor: z.literal("self").optional(),
  },
  skill_gym_attempt: {
    kind: z.enum([
      "aizuchi",
      "numbers",
      "register",
      "circumlocution",
      "substitution",
    ]),
  },
  lesson_step_done: { lesson, step: z.number().int().min(1).max(5) },
  reflex_attempt: {
    sentenceId: key,
    lesson,
    latencyMs: uint,
    grade: z.number().int().min(1).max(4),
    lifeline: z.boolean(),
    fluent: z.boolean().optional(),
    forgot: z.boolean().optional(),
  },
  grammar_mastery_change: { pointId: key, from: uint, to: uint },
  vocab_state_change: { wordId: key, state: key },
  preference_change: {
    key: z.enum([
      "theme",
      "dailyMinutes",
      "furigana",
      "currentLesson",
      "voice",
    ]),
    value: z.union([z.string(), z.boolean(), uint]),
  },
  notebook_add: { id: key, text: key },
  phrase_add: { id: key, text: key },
  youtube_clip_add: { id: key, url: key },
  legacy_snapshot: {
    table: z.enum(["cards", "sessions", "lessons", "workflows"]),
    key: key,
    row: json,
  },
  speaking_attempt: {
    taskType: key,
    topic: key,
    lesson,
    durationMs: uint,
    onsetMs: uint.nullable(),
    pauses3s: uint,
    morasPerMin: z.number().nonnegative().nullable(),
    engine: key,
    criterion: z.enum([
      "monologue",
      "interaction",
      "workplace",
      "fluency",
      "intelligibility",
      "naturalness",
    ]),
  },
  roleplay_attempt: {
    scriptId: key,
    tier: uint,
    hintsUsed: uint,
    goalDone: z.boolean(),
    turns: json,
  },
  model_viewed: { taskId: key, before: z.boolean() },
  reflex_check: {
    kind: z.union([z.literal(10), z.literal(50)]),
    ids: z.array(key),
    results: z.array(json),
    passed: z.boolean(),
  },
  conjugation_drill: {
    form: key,
    group: key,
    latencyMs: uint,
    correct: z.boolean(),
  },
  review_progress: {},
  session_done: {},
  shadow_attempt: {},
  grammar_attempt: {},
  feedback_viewed: {},
  retry_compare: {},
  lifeline_used: {},
  gate_evidence: {},
  listener_review: {},
  jlpt_selftest: {},
};
const validators = Object.fromEntries(
  Object.entries(schemas).map(([name, fields]) => [
    name,
    z.object({ v: z.literal(1), ...fields }).catchall(json),
  ]),
);
const envelope = z.strictObject({
  id: z.uuid(),
  profileId: z.uuid(),
  deviceId: z.uuid(),
  ts: uint.max(8640000000000000),
  type: z.enum(Object.keys(schemas)),
  payload: z.record(z.string(), json),
});
export function validate(event) {
  const out = envelope.parse(event);
  validators[out.type].parse(out.payload);
  if (
    out.type === "reflex_attempt" &&
    (out.payload.lifeline || out.payload.forgot) &&
    out.payload.grade !== Rating.Again
  )
    throw Error("Invalid grade");
  // Reject private binary material even if wrapped inside an imported payload.
  const checkFields = (value) => {
    if (value === null || typeof value !== "object") return;
    for (const [name, child] of Object.entries(value)) {
      if (
        /^(audio|blob|recording|audioData|access_token|refresh_token|apiKey|__proto__|constructor|prototype)$/i.test(
          name,
        )
      )
        throw Error("Unsupported event field");
      checkFields(child);
    }
  };
  checkFields(out.payload);
  if (out.type === "preference_change") {
    const { key: k, value: v } = out.payload;
    const valid = {
      theme: ["dark", "light"].includes(v),
      dailyMinutes: [0, 5, 10, 30, 60].includes(v),
      currentLesson: lesson.safeParse(v).success,
      furigana: typeof v === "boolean",
      voice: typeof v === "string",
    };
    if (!valid[k]) throw Error("Invalid preference");
  }
  return out;
}
export function threshold(n) {
  lesson.parse(n);
  const { firstMs, lesson25Ms, lastMs } = settings;
  return n <= 25
    ? firstMs + ((lesson25Ms - firstMs) * (n - 1)) / 24
    : lesson25Ms + ((lastMs - lesson25Ms) * (n - 25)) / 25;
}
export function grade({ lesson: n, latencyMs: ms, fluent, lifeline, forgot, selfSlow }) {
  const t = threshold(n);
  uint.parse(ms);
  if (lifeline || forgot || ms > 1.5 * t) return Rating.Again;
  if (selfSlow) return Rating.Hard;
  if (ms <= t * 0.5 && fluent) return Rating.Easy;
  return ms <= t ? Rating.Good : Rating.Hard;
}
export function makeEvent(profileId, deviceId, type, data, ts = Date.now()) {
  const payload = { ...data, v: 1 };
  if (type === "reflex_attempt") payload.grade = grade(payload);
  return validate({
    profileId,
    deviceId,
    type,
    payload,
    id: crypto.randomUUID(),
    ts,
  });
}
export function canonical(value) {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  return (
    "{" +
    Object.keys(value)
      .sort()
      .map((k) => JSON.stringify(k) + ":" + canonical(value[k]))
      .join(",") +
    "}"
  );
}
export async function digest(value) {
  const bytes = new TextEncoder().encode(canonical(value));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
export const v3Views = [
  "preferences",
  "sentences",
  "vocabulary",
  "grammarMastery",
  "notebook",
  "myPhrases",
  "youtubeClips",
  "lessonProgress",
];
export const views = [...v3Views, "myInfo", "lessonGate"];
export function replay(input) {
  const state = Object.fromEntries(views.map((k) => [k, {}]));
  state.legacy = { cards: {}, sessions: {}, lessons: {}, workflows: {} };
  state.history = [];
  const seen = new Map();
  const scheduler = fsrs({ enable_fuzz: false });
  for (const e of input
    .map(validate)
    .sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))) {
    if (e.profileId !== input[0].profileId) throw Error("Mixed profiles");
    if (seen.has(e.id)) {
      if (seen.get(e.id) !== canonical(e)) throw Error("Event conflict");
      continue;
    }
    seen.set(e.id, canonical(e));
    const p = e.payload;
    switch (e.type) {
      case "my_info_changed":
        Object.assign(state.myInfo, p.fields);
        break;
      case "can_do_confirmed":
        state.lessonGate[p.lessonId + ":" + p.canDoId] = {
          selfConfirmed: p.selfConfirmed,
          recordingId: p.recordingId ?? null,
          ts: e.ts,
        };
        break;
      case "lesson_step_done": {
        const steps = (state.lessonProgress[p.lesson] ??= []);
        if (!steps.includes(p.step)) steps.push(p.step);
        steps.sort((a, b) => a - b);
        break;
      }
      case "vocab_state_change":
        state.vocabulary[p.wordId] = p.state;
        if (!p.review) break; /* falls through */
      case "conjugation_drill":
      case "reflex_attempt": {
        const cardKey =
          e.type === "reflex_attempt"
            ? (p.courseVersion === 3 ? "v3:" : "") + p.sentenceId
            : e.type === "conjugation_drill"
              ? "form:" + p.form + p.group
              : "word:" + p.wordId;
        const at = new Date(e.ts);
        const card = state.sentences[cardKey] ?? createEmptyCard(at);
        state.sentences[cardKey] = scheduler.next(
          card,
          at,
          e.type === "reflex_attempt"
            ? p.grade
            : p.correct
              ? Rating.Good
              : Rating.Again,
        ).card;
        break;
      }
      case "preference_change":
        state.preferences[p.key] = p.value;
        break;
      case "grammar_mastery_change":
        state.grammarMastery[p.pointId] = p.to;
        break;

      case "notebook_add":
        state.notebook[e.id] = p;
        break;
      case "phrase_add":
        state.myPhrases[e.id] = p;
        break;
      case "youtube_clip_add":
        state.youtubeClips[e.id] = p;
        break;
      case "legacy_snapshot":
        state.legacy[p.table][e.deviceId + ":" + p.key] = p.row;
        if (p.table === "cards" && p.row?.fsrs?.reps) {
          const card = p.row.fsrs;
          const prev = state.sentences[p.key];
          // Earlier clients kept only a snapshot. Retain every snapshot, seed
          // subsequent reviews with the most complete available schedule.
          if (
            !prev ||
            card.reps > prev.reps ||
            (card.reps === prev.reps &&
              Date.parse(card.last_review) > Number(prev.last_review))
          ) {
            state.sentences[p.key] = {
              ...card,
              due: new Date(card.due),
              last_review: new Date(card.last_review),
            };
          }
        }
        if (
          p.table === "workflows" &&
          lesson.safeParse(p.row?.lesson).success
        ) {
          const steps = (state.lessonProgress[p.row.lesson] ??= []);
          for (const [step, field] of [
            [1, "shadowingCompletedAt"],
            [2, "substitutionCompletedAt"],
            [4, "roleplayCompletedAt"],
          ]) {
            if (p.row[field] && !steps.includes(step)) steps.push(step);
          }
          steps.sort((a, b) => a - b);
        }
        break;
    }
    state.history.push({ id: e.id, ts: e.ts, type: e.type, payload: p });
  }
  // Convert FSRS dates to UTC before hashing or persisting views.
  return JSON.parse(JSON.stringify(state));
}
