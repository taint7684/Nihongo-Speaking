import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { toHiragana } from "wanakana";
import { ordinal } from "../src/lib/lot.js";
import {
  checkProgression,
  validateBatch,
  validateFrames,
} from "./validate-v3.js";
const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const frames = json("config/v3/curriculum.json");
const number = Number(process.argv[2] ?? 1);
if (!Number.isInteger(number) || number < 1 || number > 10)
  throw Error("Lô 1–10");
const pad = (n) => String(n).padStart(2, "0");
const suffix = pad(number),
  offset = (number - 1) * 5;
const previous = Array.from({ length: number - 1 }, (_, i) =>
  json("content/v3/lot-" + pad(i + 1) + ".json"),
).flat();
const batch =
  number === 1
    ? json("content/v3/source-01.json")
    : readFileSync("content/v3/source-" + suffix + ".txt", "utf8")
        .trim()
        .split(/\r?\n\s*\r?\n/)
        .map((block) => {
          const [header, ...rows] = block.trim().split(/\r?\n/);
          const [scene, tip, map] = header.split("|");
          const cards = rows.slice(0, 20).map((row) => row.split("|"));
          if (rows.length !== 23 || cards.some((c) => c.length < 3))
            throw Error(scene + " số dòng " + rows.length);
          const reflex = cards.map((c) => c.slice(0, 3));
          const conversation = cards.slice(0, 4).flatMap(([q, a, vi]) => [
            [q, vi],
            [a, vi],
          ]);
          const speaking = cards
            .slice(0, 5)
            .map(([q, a, vi, expanded]) => [q, a, expanded, vi, tip]);
          return {
            scene,
            tip,
            canDoMap: map.split(",").map(Number),
            reflex,
            conversation,
            speaking,
            incidents: reflex.slice(7, 9),
            patterns: rows.slice(20).map((row) => row.split("|")),
            shadowing: [
              conversation.map((c) => c[0]).join(""),
              speaking
                .slice(2)
                .map((s) => s[0] + s[2])
                .join(""),
            ],
          };
        });
const partner =
  number === 1
    ? json("content/v3/partners-01.json")
    : batch.map((b) => b.reflex.slice(0, 4));
const path = "content/v3/lot-" + suffix + ".json";
if (
  existsSync("content/v3/lot-" + suffix + ".sha256") ||
  (existsSync(path) && readFileSync(path, "utf8").includes('"approved"'))
)
  throw Error("Không ghi đè bản đã duyệt");
const status = { version: 3, review_status: "auto_checked" };
const tokens = (ja) =>
  Array.from(
    new Intl.Segmenter("ja", { granularity: "word" }).segment(ja),
    ({ segment }) => ({ ja: segment, kana: toHiragana(segment) }),
  );
const sentence = (ja, vi) => ({
  ja,
  vi,
  kana: toHiragana(ja),
  tokens: tokens(ja),
  audio: { kind: "tts", lang: "ja-JP" },
  ...status,
});
const scene = ["初対面", "おみやげ", "食堂", "会議の時間", "週末の旅行"];
const tips = [
  "Dùng tên và さん khi nói với người khác.",
  "Chọn từ chỉ vật theo vị trí người nghe.",
  "Nhắc lại giá để tránh hiểu nhầm.",
  "Phân biệt しちじ với いちじ.",
  "Nói ngày và phương tiện trước động từ.",
];
const pair = (row, n, index) => {
  const [partner, ja, vi] = row;
  return {
    id: "L" + n + "-" + index,
    partner,
    expects: [ja],
    target: "L" + n,
    vi,
    hints: [
      tokens(ja).find((t) => t.ja.length >= 2)?.ja || ja[0],
      toHiragana(ja).match(/^.[ゃゅょ]?/u)[0],
      ja,
    ],
    onMiss: "すみません、もういちどおねがいします。",
    next: index + 1,
    question: sentence(partner, vi),
    answer: sentence(ja, vi),
  };
};
const lessons = batch.map((raw, i) => {
  const lesson = offset + i + 1,
    f = frames[lesson - 1];
  if (offset) {
    scene[i] = raw.scene;
    tips[i] = raw.tip;
    if (
      f.canDo.length !== raw.canDoMap.length ||
      raw.canDoMap.some((x) => !Number.isInteger(x) || x < 1 || x > 20)
    )
      throw Error("canDo " + lesson);
  }
  const reflex = raw.reflex.map(([cue, ja, vi], j) => {
    const group = j < 9 ? "A" : j < 17 ? "B" : "C",
      intent = { A: "Nghe và đáp", B: "Chủ động nói", C: "Giữ nhịp" }[group];
    const short = ja.replace(/[。！？]$/u, "");
    return {
      ...sentence(ja, vi),
      id: ordinal(lesson, j + 1),
      lesson,
      group,
      cue,
      situation_ja: cue,
      situation: f.goal,
      intent,
      function: vi,
      variants: [short],
      native_checked: false,
      frequencyTier: group === "C" ? 1 : 2,
      frequencySource: "Chờ người duyệt",
      register: "teinei",
      nativeNote: vi + " · " + tips[i],
      lengthNote:
        short.length > 12 ? "Tách nhịp tại dấu câu hoặc sau chủ đề." : "",
      patterns: f.introduces,
      chunks: [ja],
    };
  });
  const D1 = raw.conversation.map(([ja, vi], j) => ({
    ...sentence(ja, vi),
    speaker: j % 2 ? "Bạn" : "Đối tác",
    intent: vi,
  }));
  const D2 = raw.speaking
    .slice(2)
    .map((r, j) => pair(r.slice(0, 2).concat(r[3]), lesson, j));
  const D4 = raw.incidents.map((r, j) => pair(r, lesson, j));
  const bridge = i
    ? batch[i - 1].reflex.slice(0, 3)
    : offset
      ? previous
          .at(-1)
          .reflex.slice(0, 3)
          .map((c) => [c.cue, c.ja, c.vi])
      : [
          ["おはようございます。", "おはようございます。", "Chào buổi sáng"],
          ["こんにちは。", "こんにちは。", "Chào ban ngày"],
          ["こんばんは。", "こんばんは。", "Chào buổi tối"],
        ];
  const nodes = [
    ...bridge.map((r, j) => pair(r, lesson - 1, j)),
    ...partner[i].map((r, j) => pair(r, lesson, j + 3)),
  ];
  nodes.at(-1).next = null;
  const roleplays = [1, 2, 3].map((tier) => ({
    tier,
    scriptId: "v3-L" + lesson + "T" + tier,
    goal_vi: f.goal,
    goal_ja: scene[i],
    bridge: nodes[0],
    nodes,
    incidents: D4,
    recycles: bridge.map((r) => r[1]),
    ...status,
  }));
  const patternCards = raw.patterns.map(
    ([formula, list, wrong, right, why]) => {
      const drill = list.split(",").map((cue) => ({
        cue,
        ja: formula.replace("N", cue).replaceAll(" ", "") + "。",
      }));
      return {
        formula,
        examples: drill.slice(0, 3).map((x) => x.ja),
        vnErrors: [{ wrong, right, why }],
        drill,
        ...status,
      };
    },
  );
  const speaking = raw.speaking.map(([prompt, easy, natural, vi, why], j) => ({
    id: "v3-S" + lesson + "-" + j,
    prompt,
    easy,
    natural,
    vi,
    why: [why],
    fit: sentence(easy, vi),
    expanded: sentence(natural, why),
    source: "authored",
    ...status,
  }));
  return {
    ...f,
    ...(offset ? { canDoMap: raw.canDoMap } : {}),
    ...status,
    situation_ja: scene[i],
    reflex,
    dialogues: {
      D1,
      D2,
      D4,
      ...(lesson >= 20
        ? { D3: raw.reflex.slice(5, 7).map((r, j) => pair(r, lesson, j)) }
        : {}),
      guide: {
        what_to_learn: f.goal,
        how_to_communicate: f.canDo
          .slice(0, 3)
          .map((c) => c.action)
          .join(" → "),
        tips: raw.tip,
      },
    },
    roleplays,
    patternCards,
    speaking,
    shadowing: raw.shadowing.map((ja) => sentence(ja, f.goal)),
    pictures: json(
      lesson === 50
        ? "content/v3/picture-50.json"
        : "content/lessons/" + pad(lesson) + "/pictures.json",
    ),
  };
});
validateFrames(frames);
validateBatch(frames, lessons, number);
checkProgression([...previous, ...lessons]);
writeFileSync(path, JSON.stringify(lessons, null, 2) + "\n");
const review = lessons.flatMap((l) => [
  "## " + l.lesson + " · " + l.goal,
  ...l.canDo.map((c) => "- " + c.action),
  "D1",
  ...l.dialogues.D1.map((t) => t.speaker + " · " + t.ja + " / " + t.vi),
  "D2 và D4",
  ...[...l.dialogues.D2, ...(l.dialogues.D3 ?? []), ...l.dialogues.D4].map(
    (t) => t.partner + " → " + t.expects[0],
  ),
  "Nhập vai",
  ...l.roleplays.map(
    (r) =>
      "T" +
      r.tier +
      " · " +
      r.nodes.map((t) => t.partner + " → " + t.expects[0]).join(" / "),
  ),
  "Phản xạ",
  ...l.reflex.map(
    (c) =>
      c.id +
      " " +
      c.group +
      " · " +
      c.cue +
      " → " +
      c.ja +
      " / " +
      c.vi +
      " · □ thường dùng □ sửa",
  ),
  "Thẻ mẫu",
  ...l.patternCards.map(
    (p) =>
      p.formula +
      " · " +
      p.drill.map((d) => d.ja).join(" / ") +
      " · " +
      p.vnErrors.map((e) => e.wrong + " → " + e.right + " · " + e.why),
  ),
  "Đề nói",
  ...l.speaking.map(
    (s) => s.prompt + " → " + s.easy + " / " + s.natural + " · " + s.why[0],
  ),
  "Nhại",
  ...l.shadowing.map((t) => t.ja),
  "Nhận xét, mức lịch sự, chỗ chưa tự nhiên và cách sửa ___________________",
]);
writeFileSync(
  "audit/v3/REVIEW-" + suffix + ".md",
  [
    "# Lô " + number + " · Chưa duyệt bản xứ",
    "Kiểm từng câu và ghi mã cần sửa. Giáo viên và chủ dự án ghi quyết định, ngày và bằng chứng riêng.",
    ...review,
  ].join("\n\n") + "\n",
);
