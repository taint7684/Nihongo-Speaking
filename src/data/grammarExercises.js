import { grammarPoints } from "./grammarPoints.js";

function shuffle(array, seed = Date.now()) {
  const rng = mulberry32(seed);
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function mulberry32(a) {
  return function() {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const exerciseTypes = [
  { id: "multiple_choice", label: "Trắc nghiệm", description: "Chọn đáp án đúng" },
  { id: "fill_blank", label: "Điền từ/trợ từ", description: "Điền từ còn thiếu" },
  { id: "error_finding", label: "Tìm lỗi sai", description: "Chỉ ra từ/cụm sai" },
  { id: "transformation", label: "Viết lại câu", description: "Khẳng định↔Phủ định, Thường↔Lịch sự" },
  { id: "sentence_order", label: "Sắp xếp từ", description: "Sắp xếp thành câu đúng" },
  { id: "situation_to_sentence", label: "Tình huống→Câu", description: "Viết câu cho tình huống" },
];

function generateMultipleChoice(gp, sentences, lessonVocab) {
  const templates = [
    {
      question: `Chọn dạng đúng: "Tôi ___ sinh viên."`,
      correct: "です",
      options: ["だ", "です", "でした", "じゃありません"],
      explanation: "`です` là dạng lịch sự (polite) dùng trong giao tiếp hàng ngày. `だ` là dạng thường (plain)."
    },
    {
      question: `Phủ định của "田中さんは先生です" là:`,
      correct: "田中さんは先生じゃありません。",
      options: [
        "田中さんは先生じゃないです。",
        "田中さんは先生じゃありません。",
        "田中さんは先生ではありません。",
        "田中さんは先生ではないです。"
      ],
      explanation: "`じゃありません` là dạng nói chuyện phổ biến. `ではありません` trang trọng hơn. `じゃないです` ít dùng."
    },
    {
      question: `Hỏi "Đây là của ai?" bằng tiếng Nhật:`,
      correct: "これはだれのですか。",
      options: [
        "これはだれですか。",
        "これはだれのですか。",
        "だれこれはですか。",
        "これはなにのですか。"
      ],
      explanation: "`だれの` = của ai. `の` chỉ sở hữu. Câu hỏi thêm `ですか`."
    },
    {
      question: `Chọn trợ từ đúng: "図書館___勉強します。" (Học ở thư viện)`,
      correct: "で",
      options: ["に", "で", "へ", "を"],
      explanation: "Nơi diễn ra hành động (học, làm việc) dùng `で`. `に` dùng cho đích đến/thời điểm/tồn tại."
    },
    {
      question: `Động từ "食べる" thể ます quá khứ:`,
      correct: "食べました",
      options: ["食べます", "食べました", "食べません", "食べませんでした"],
      explanation: "`食べる` (nhóm 2) → `食べます` (hiện tại) → `食べました` (quá khứ)."
    }
  ];

  const selected = shuffle(templates, gp.id.length).slice(0, 3);
  return selected.map((t, i) => ({
    id: `${gp.id}-mc-${i}`,
    type: "multiple_choice",
    question: t.question,
    options: shuffle(t.options, gp.id.length + i),
    correct: t.correct,
    explanation: t.explanation,
    grammarPoint: gp.title
  }));
}

function generateFillBlank(gp, sentences) {
  const templates = [
    {
      sentence: "これは___本です。",
      answer: "私の",
      options: ["私", "私の", "私に", "私を"],
      explanation: "`の` chỉ sở hữu: 私の = của tôi."
    },
    {
      sentence: "田中さん___学生じゃありません。",
      answer: "は",
      options: ["が", "は", "を", "に"],
      explanation: "`は` chỉ chủ đề câu. Phủ định dùng `じゃありません`."
    },
    {
      sentence: "図書館___本を読みます。",
      answer: "で",
      options: ["に", "で", "へ", "を"],
      explanation: "Nơi đọc sách (hành động) dùng `で`."
    },
    {
      sentence: "朝ごはん___食べます。",
      answer: "を",
      options: ["が", "は", "を", "に"],
      explanation: "`食べます` là động từ tự → tận ngữ dùng `を`."
    },
    {
      sentence: "駅___行きます。",
      answer: "へ",
      options: ["に", "で", "へ", "を"],
      explanation: "Hướng di chuyển đến ga → `へ` (hoặc `に`)."
    }
  ];

  const selected = shuffle(templates, gp.id.length + 100).slice(0, 3);
  return selected.map((t, i) => ({
    id: `${gp.id}-fb-${i}`,
    type: "fill_blank",
    question: `Điền từ thích hợp: ${t.sentence}`,
    sentence: t.sentence,
    options: shuffle(t.options, gp.id.length + i + 100),
    correct: t.answer,
    explanation: t.explanation,
    grammarPoint: gp.title
  }));
}

function generateErrorFinding(gp) {
  const templates = [
    {
      wrong: "私は学生だです。",
      correct: "私は学生です。",
      error: "だです",
      fix: "です",
      explanation: "`だ` (plain) và `です` (polite) không dùng cùng lúc."
    },
    {
      wrong: "本は机の上にあります。",
      correct: "本は机の上にあります。",
      error: "(đúng)",
      fix: "(đúng)",
      explanation: "Câu này đúng ngữ pháp. `は` chỉ chủ đề 'sách', `に` chỉ nơi tồn tại."
    },
    {
      wrong: "図書館に勉強します。",
      correct: "図書館で勉強します。",
      error: "に",
      fix: "で",
      explanation: "Nơi làm việc/học tập dùng `で`, không phải `に`."
    },
    {
      wrong: "バスに行きます。",
      correct: "バスで行きます。",
      error: "に",
      fix: "で",
      explanation: "Phương tiện di chuyển dùng `で` (công cụ)."
    },
    {
      wrong: "コーヒーが飲みます。",
      correct: "コーヒーを飲みます。",
      error: "が",
      fix: "を",
      explanation: "`飲みます` động từ tự → tận ngữ dùng `を`."
    }
  ];

  const selected = shuffle(templates, gp.id.length + 200).slice(0, 3);
  return selected.map((t, i) => ({
    id: `${gp.id}-ef-${i}`,
    type: "error_finding",
    question: `Tìm lỗi sai trong câu: "${t.wrong}"`,
    sentence: t.wrong,
    correct: t.correct,
    errorPart: t.error,
    fix: t.fix,
    explanation: t.explanation,
    grammarPoint: gp.title
  }));
}

function generateTransformation(gp) {
  const templates = [
    {
      original: "田中さんは先生です。",
      target: "negative",
      correct: "田中さんは先生じゃありません。",
      explanation: "Khẳng định → Phủ định: `です` → `じゃありません` (hoặc `ではありません`)."
    },
    {
      original: "これは私の本です。",
      target: "question",
      correct: "これは私の本ですか。",
      explanation: "Khẳng định → Hỏi: thêm `か` ở cuối câu."
    },
    {
      original: "行きます。",
      target: "past",
      correct: "行きました。",
      explanation: "Hiện tại → Quá khứ: `ます` → `ました`."
    },
    {
      original: "食べません。",
      target: "past_negative",
      correct: "食べませんでした。",
      explanation: "Phủ định hiện tại → Phủ định quá khứ: `ません` → `ませんでした`."
    },
    {
      original: "学生です。",
      target: "plain",
      correct: "学生だ。",
      explanation: "Lịch sự (です) → Thường (だ)."
    }
  ];

  const selected = shuffle(templates, gp.id.length + 300).slice(0, 3);
  return selected.map((t, i) => ({
    id: `${gp.id}-tf-${i}`,
    type: "transformation",
    question: `Chuyển câu: "${t.original}" → ${t.target === "negative" ? "Phủ định" : t.target === "question" ? "Câu hỏi" : t.target === "past" ? "Quá khứ" : t.target === "past_negative" ? "Quá khứ phủ định" : "Thường"}`,
    original: t.original,
    targetType: t.target,
    correct: t.correct,
    explanation: t.explanation,
    grammarPoint: gp.title
  }));
}

function generateSentenceOrder(gp) {
  const templates = [
    { words: ["私", "は", "学生", "です", "。"], correct: "私は学生です。", vi: "Tôi là sinh viên." },
    { words: ["これ", "は", "私の", "本", "です", "。"], correct: "これは私の本です。", vi: "Đây là sách của tôi." },
    { words: ["図書館", "で", "本", "を", "読みます", "。"], correct: "図書館で本を読みます。", vi: "Đọc sách ở thư viện." },
    { words: ["朝", "ごはん", "を", "食べます", "。"], correct: "朝ごはんを食べます。", vi: "Ăn sáng." },
    { words: ["駅", "へ", "行きます", "。"], correct: "駅へ行きます。", vi: "Đi đến ga." }
  ];

  const selected = shuffle(templates, gp.id.length + 400).slice(0, 3);
  return selected.map((t, i) => ({
    id: `${gp.id}-so-${i}`,
    type: "sentence_order",
    question: `Sắp xếp thành câu đúng (${t.vi}):`,
    words: shuffle(t.words, gp.id.length + i + 400),
    correct: t.correct,
    explanation: `Thứ tự chuẩn: Chủ đề + は + (Tân ngữ + を) + (Nơi + で/に/へ) + Động từ.`,
    grammarPoint: gp.title
  }));
}

function generateSituationToSentence(gp, lesson) {
  const situations = [
    { situation: "Bạn muốn hỏi giá của món ăn trước mắt.", expected: "これはいくらですか。", hint: "Hỏi giá dùng `いくらですか`" },
    { situation: "Bạn muốn xin một ly nước.", expected: "水をください。 / 水をお願いします。", hint: "Xin vật dùng `をください/をお願いします`" },
    { situation: "Bạn nói: 'Tôi không ăn sáng.'", expected: "朝ごはんを食べません。", hint: "Phủ định thói quen dùng `ません`" },
    { situation: "Bạn nói: 'Hôm qua tôi đã xem phim.'", expected: "昨日、映画を見ました。", hint: "Quá khứ cụ thể dùng `ました`" },
    { situation: "Bạn muốn nói: 'Tôi học tiếng Nhật ở thư viện.'", expected: "図書館で日本語を勉強します。", hint: "Nơi học dùng `で`, đối tượng dùng `を`" }
  ];

  const selected = shuffle(situations, gp.id.length + 500 + lesson).slice(0, 2);
  return selected.map((s, i) => ({
    id: `${gp.id}-sts-${i}`,
    type: "situation_to_sentence",
    question: `Tình huống: ${s.situation}`,
    situation: s.situation,
    expected: s.expected,
    hint: s.hint,
    explanation: `Gợi ý: ${s.hint}`,
    grammarPoint: gp.title
  }));
}

export function generateExercisesForGrammarPoint(gp, lessonSentences = []) {
  const exercises = [
    ...generateMultipleChoice(gp, lessonSentences),
    ...generateFillBlank(gp, lessonSentences),
    ...generateErrorFinding(gp),
    ...generateTransformation(gp),
    ...generateSentenceOrder(gp),
    ...generateSituationToSentence(gp, gp.lesson)
  ];

  return shuffle(exercises, gp.id.length + 1000).slice(0, 8);
}

export function generateAllExercisesForLesson(lesson) {
  const points = grammarPoints.filter((gp) => gp.lesson === lesson);
  const allExercises = [];
  for (const gp of points) {
    allExercises.push(...generateExercisesForGrammarPoint(gp));
  }
  return shuffle(allExercises, lesson + 9999);
}