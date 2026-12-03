const REGISTER_VALUES = new Set(["polite", "casual", "honorific", "humble"]);
const REFERENCE_TYPES = new Set(["dialogue", "model_phrase", "short_speech"]);

function assertReference(reference) {
  const script = Array.isArray(reference.script) ? reference.script : [];
  const expectedLength = reference.ref_type === "dialogue"
    ? script.length >= 4 && script.length <= 8
    : reference.ref_type === "model_phrase"
      ? script.length >= 3 && script.length <= 5
      : reference.ref_type === "short_speech"
        ? script.length >= 3 && script.length <= 5
        : false;

  if (
    !reference.id ||
    !Number.isInteger(reference.lesson) ||
    !reference.situation_ja ||
    !REGISTER_VALUES.has(reference.register) ||
    !REFERENCE_TYPES.has(reference.ref_type) ||
    !Array.isArray(reference.script) ||
    !expectedLength ||
    !reference.guide?.what_to_learn ||
    !reference.guide?.how_to_communicate ||
    !reference.guide?.tips ||
    !Array.isArray(reference.target_grammar)
  ) {
    throw new Error(`Invalid Reference schema for lesson ${reference.lesson ?? "unknown"}.`);
  }

  for (const [index, turn] of reference.script.entries()) {
    if (!turn.ja || !turn.furigana || !turn.vi || !turn.speaker) {
      throw new Error(`Invalid Reference turn ${index + 1} in ${reference.id}.`);
    }
  }
}

export function createP5References(references) {
  if (!Array.isArray(references) || references.length !== 50) {
    throw new Error("P5 requires one real Reference for each of lessons 1–50.");
  }

  const lessons = new Set();
  for (const reference of references) {
    assertReference(reference);
    if (reference.lesson < 1 || reference.lesson > 50 || lessons.has(reference.lesson)) {
      throw new Error(`Duplicate or out-of-range Reference lesson: ${reference.lesson}.`);
    }
    lessons.add(reference.lesson);
  }
  if (lessons.size !== 50) throw new Error("P5 Reference lessons must cover 1–50.");

  return [...references]
    .sort((left, right) => left.lesson - right.lesson)
    .map((reference) => ({
      ...reference,
      displayTitle: `Bài ${reference.lesson} · ${reference.situation_ja}`,
      script: reference.script.map((turn) => ({ ...turn, kana: turn.furigana })),
      roleplay: {
        mission: `Hãy đáp lời trong tình huống: ${reference.situation_ja}`,
        turns: reference.script
          .filter((_turn, index) => index % 2 === 0 && index + 1 < reference.script.length)
          .map((turn, index) => {
            const scriptIndex = index * 2;
            const expectedResponse = reference.script[scriptIndex + 1];
            const nextCue = reference.script[scriptIndex + 2];
            return {
              npcJa: turn.ja,
              npcKana: turn.furigana,
              hintJa: expectedResponse.ja,
              hintKana: expectedResponse.furigana,
              branches: {
                understood: {
                  label: "Người đối diện đã hiểu",
                  nextNpcJa: nextCue?.ja ?? "分かりました。ありがとうございます。",
                  nextNpcKana: nextCue?.furigana ?? "わかりました。ありがとうございます。",
                },
                repeat: {
                  label: "Người đối diện cần nghe lại",
                  nextNpcJa: "すみません、もう一度お願いします。",
                  nextNpcKana: "すみません、もういちどおねがいします。",
                },
              },
            };
          }),
      },
      freeTalk: {
        sceneDescription: reference.situation_ja,
        levels: [
          {
            title: "Tả",
            promptJa: "この場面を説明してください。",
            promptKana: "このばめんをせつめいしてください。",
            promptVi: `Hãy mô tả tình huống: ${reference.situation_ja}.`,
            task: "Nói ai đang ở đâu và chuyện gì đang diễn ra.",
          },
          {
            title: "Ý kiến",
            promptJa: "この場面で、あなたならどうしますか。",
            promptKana: "このばめんで、あなたならどうしますか。",
            promptVi: "Bạn sẽ nói hoặc làm gì trong tình huống này?",
            task: "Nêu lựa chọn và giải thích một lý do.",
          },
          {
            title: "Kể chuyện",
            promptJa: "この会話の前と後に、何がありましたか。",
            promptKana: "このかいわのまえとあとに、なにがありましたか。",
            promptVi: "Hãy kể điều có thể xảy ra trước và sau hội thoại.",
            task: `Tham khảo trình tự giao tiếp: ${reference.guide.how_to_communicate}`,
          },
          {
            title: "Dạy lại",
            promptJa: "この会話で大切な表現を説明してください。",
            promptKana: "このかいわでたいせつなひょうげんをせつめいしてください。",
            promptVi: "Hãy dạy lại một cách nói quan trọng trong tình huống này.",
            task: `Gợi nhớ mục tiêu: ${reference.guide.what_to_learn}`,
          },
        ],
      },
    }));
}
