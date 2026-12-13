export const components = [
  "dialogues",
  "roleplays",
  "reflex",
  "vocab",
  "grammar",
  "pictures",
  "reading",
  "speaking",
];
export function ordinal(lesson, index) {
  if (
    !Number.isInteger(lesson) ||
    lesson < 1 ||
    lesson > 50 ||
    !Number.isInteger(index) ||
    index < 1 ||
    index > 20
  )
    throw Error("Invalid ordinal");
  return "R-" + String((lesson - 1) * 20 + index).padStart(4, "0");
}
export function coverage(rows, verified) {
  const full = rows.filter(
    (r, i) =>
      r.lesson === i + 1 && r.files === components.length && r.cards === 20,
  );
  const locked = verified.filter(Boolean).length;
  return {
    lessons: full.length,
    cards: full.length * 20,
    locked,
    complete:
      rows.length === 50 &&
      full.length === 50 &&
      verified.length === 10 &&
      locked === 10,
  };
}
