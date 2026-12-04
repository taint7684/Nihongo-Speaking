import { lessonCatalog as legacyCatalog, sentences as legacySentences } from "./courseContent.js";
import handover from "../../content/references/all-50-references.json" with { type: "json" };
import batch1 from "../../data/sentences/L01-L05.json" with { type: "json" };
import batch2 from "../../data/sentences/L06-L10.json" with { type: "json" };
import batch3 from "../../data/sentences/L11-L15.json" with { type: "json" };
import batch4 from "../../data/sentences/L16-L20.json" with { type: "json" };
import batch5 from "../../data/sentences/L21-L25.json" with { type: "json" };
import batch6 from "../../data/sentences/L26-L30.json" with { type: "json" };
import batch7 from "../../data/sentences/L31-L35.json" with { type: "json" };
import batch8 from "../../data/sentences/L36-L40.json" with { type: "json" };
import batch9 from "../../data/sentences/L41-L45.json" with { type: "json" };
import batch10 from "../../data/sentences/L46-L50.json" with { type: "json" };

export const sentences = [batch1, batch2, batch3, batch4, batch5, batch6, batch7, batch8, batch9, batch10].flat();

export const references = handover.references.map((reference) => ({
  ...reference,
  script: reference.script.map((line) => ({ ...line, kana: line.furigana })),
}));

export const lessonCatalog = [
  legacyCatalog[0],
  ...references.map(({ lesson, situation_ja, target_grammar }) => ({
    lesson,
    title: situation_ja,
    subtitle: target_grammar.join(" · "),
    sentenceCount: 20,
  })),
];

// The first five P2 lessons used the same content IDs for different sentences.
// Keep their stored IDs resolvable without reusing their schedules for the new text.
export const studySentences = sentences.map((sentence) => sentence.lesson <= 5
  ? { ...sentence, id: `p7:${sentence.id}` }
  : sentence);
export const studySentenceIds = new Set(studySentences.map(({ id }) => id));
export const sentenceByStudyId = new Map(
  [...legacySentences, ...studySentences].map((sentence) => [sentence.id, sentence]),
);
