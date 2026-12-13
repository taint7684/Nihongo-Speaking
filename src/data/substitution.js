function sharedEdges(model, answer) {
  let prefix = 0;
  let suffix = 0;
  const limit = Math.min(model.length, answer.length);
  while (prefix < limit && model[prefix] === answer[prefix]) prefix += 1;
  while (suffix < limit - prefix && model.at(-1 - suffix) === answer.at(-1 - suffix)) suffix += 1;
  return { prefix, suffix };
}

export function createSubstitutionQuestions(sentences) {
  const candidates = sentences.flatMap((answer) => {
    const models = sentences.filter((model) =>
      model.id !== answer.id && model.grammar.some((tag) => answer.grammar.includes(tag)));
    const ranked = models.map((model) => {
      const { prefix, suffix } = sharedEdges(model.ja, answer.ja);
      return {
        model, answer, prefix, suffix,
        score: prefix + suffix - 2 * Math.abs(model.ja.length - answer.ja.length),
      };
    }).filter(({ prefix, suffix }) => prefix + suffix >= 3);
    return ranked.sort((left, right) => right.score - left.score).slice(0, 1);
  });
  const groups = new Map();
  for (const question of candidates) {
    const grammar = question.answer.grammar[0];
    if (!groups.has(grammar)) groups.set(grammar, []);
    groups.get(grammar).push(question);
  }
  const pool = [...groups.values()];
  const chosen = [];
  while (chosen.length < 10 && pool.some((group) => group.length)) {
    for (const group of pool) {
      if (group.length && chosen.length < 10) chosen.push(group.shift());
    }
  }
  return chosen;
}

export const SUBSTITUTION_PASS_SCORE = 8;
