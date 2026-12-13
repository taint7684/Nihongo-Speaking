import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import scope from "../data/grammar-scope.json" with { type: "json" };
import { lessonCatalog, references, sentences } from "../src/data/curriculum.js";
import { createP5References } from "../src/features/p5/referenceAdapter.js";
import { getScenePhoto } from "../src/features/p5/scenePhotos.js";
import { getReferenceAudio, getSentenceAudio } from "../src/data/voicevox.js";

const batchName = (first) => [first, first + 4]
  .map((lesson) => `L${String(lesson).padStart(2, "0")}`).join("-") + ".json";
const expectedBatches = Array.from({ length: 10 }, (_, index) => batchName(1 + index * 5));
assert.deepEqual(readdirSync(new URL("../data/sentences/", import.meta.url)).sort(), expectedBatches);
assert.equal(sentences.length, 1000);
assert.equal(new Set(sentences.map(({ id }) => id)).size, 1000);
assert.equal(lessonCatalog.length, 51);
assert.equal(scope.lessons.length, 50);
assert.equal(createP5References(references).length, 50);

const normalize = (text) => text.normalize("NFKC").replace(/\s+/gu, "");
const referenceLines = new Set(references.flatMap(({ script }) => script.flatMap(({ ja }) =>
  (ja.match(/[^。？！!?]+[。？！!?]/gu) ?? [ja]).map(normalize),
)));
const originals = new Set();
const fields = ["id", "lesson", "level", "ja", "kana", "vi", "situation_ja", "register", "grammar", "chunks", "audio", "review_status"];
const registers = new Set(["polite", "casual", "honorific", "humble"]);

for (const [index, lessonScope] of scope.lessons.entries()) {
  const lesson = index + 1;
  const reference = references[index];
  assert.equal(lessonScope.lesson, lesson);
  assert.equal(reference.id, lessonScope.reference_id);
  assert.deepEqual(reference.target_grammar, lessonScope.target_grammar);
  const rows = sentences.slice(index * 20, index * 20 + 20);
  const usedGrammar = new Set(rows.flatMap(({ grammar }) => grammar));
  const allowed = new Set([...lessonScope.target_grammar, ...(lessonScope.practice_variants ?? [])]);
  for (const tag of lessonScope.target_grammar) assert.ok(usedGrammar.has(tag), `Lesson ${lesson}: ${tag}`);

  for (const [row, sentence] of rows.entries()) {
    const id = `L${String(lesson).padStart(2, "0")}-${String(row + 1).padStart(3, "0")}`;
    assert.deepEqual(Object.keys(sentence).sort(), [...fields].sort(), id);
    assert.equal(sentence.id, id);
    assert.equal(sentence.lesson, lesson, id);
    assert.equal(sentence.level, lesson <= 25 ? "N5" : "N4", id);
    assert.ok(registers.has(sentence.register), id);
    assert.equal(sentence.review_status, "draft", id);
    assert.deepEqual(sentence.audio, {
      kind: "voicevox",
      url: sentence.audio.url ? `/audio/${id}.mp3` : "",
    }, id);
    assert.ok(sentence.ja.trim() && sentence.vi.trim() && sentence.situation_ja.trim(), id);
    assert.match(sentence.kana, /^[\p{Script=Hiragana}ー、。「」？！?!]+$/u, id);
    assert.ok(sentence.grammar.length && sentence.grammar.every((tag) => allowed.has(tag)), id);
    assert.ok(sentence.chunks.length && sentence.chunks.every((chunk) => chunk && sentence.ja.includes(chunk)), id);
    const original = normalize(sentence.ja);
    assert.ok(!originals.has(original), `${id}: duplicate sentence`);
    assert.ok(!referenceLines.has(original), `${id}: duplicates Reference text`);
    originals.add(original);
  }
}

console.log("P7: 1,000 sentences in 10 batches, 20 per lesson, and 50 References with guides validated.");

if (process.argv.includes("--media")) {
  const scenes = new Set();
  const files = new Set();
  function checkAudio(asset) {
    assert.ok(asset.endsWith(".mp3") && !files.has(asset), asset);
    assert.ok(statSync(new URL(`../public${asset}`, import.meta.url)).size > 512, asset);
    files.add(asset);
  }

  for (const reference of references) {
    const scene = getScenePhoto(reference.lesson);
    const photo = scene.style.backgroundImage.match(/"(\/scenes\/[^"]+)"/u)?.[1];
    assert.ok(photo && statSync(new URL(`../public${photo}`, import.meta.url)).size > 512);
    scenes.add(`${photo} ${scene.style.backgroundPosition}`);
    const expectedClips = reference.script.flatMap(({ ja }) =>
      (ja.match(/[^。！？!?]+[。！？!?]*/gu) ?? []).filter((text) => text.trim()),
    );
    const clips = getReferenceAudio(reference);
    assert.equal(clips.length, expectedClips.length, reference.id);
    clips.forEach(({ url }) => checkAudio(url));
  }
  sentences.forEach((sentence) => checkAudio(getSentenceAudio(sentence)));
  assert.equal(scenes.size, 50);
  console.log(`Media: 50 distinct scenes and ${files.size.toLocaleString("en-US")} VOICEVOX clips validated.`);
}
