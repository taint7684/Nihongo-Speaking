import "fake-indexeddb/auto";
import assert from "node:assert/strict";
import { openStore, append, readEvents } from "../src/lib/store.js";
import { dump, restore } from "../src/lib/backup.js";
import { digest, replay } from "../src/lib/events.js";

const p = crypto.randomUUID(),
  db = openStore("backup-test-" + crypto.randomUUID());
const snapshot = async () => digest(replay(await readEvents(db, p)));
try {
  await append(db, p, "lesson_step_done", { lesson: 1, step: 2 });
  await append(db, p, "reflex_attempt", {
    lesson: 1,
    sentenceId: "R-0001",
    latencyMs: 2600,
    lifeline: false,
  });
  await append(db, p, "grammar_mastery_change", {
    pointId: "g01",
    from: 0,
    to: 1,
  });
  await append(db, p, "vocab_state_change", { wordId: "v01", state: "known" });
  await append(db, p, "preference_change", { key: "theme", value: "dark" });
  const before = await snapshot();
  const file = JSON.parse(JSON.stringify(await dump(db, p)));
  await db.delete();
  await db.open();
  assert.notEqual(await snapshot(), before);
  assert.equal((await restore(db, p, file)).added, 5);
  assert.equal(await db.events.count(), 0);
  assert.equal((await restore(db, p, file, true)).added, 5);
  assert.equal(await snapshot(), before);
  assert.equal((await restore(db, p, file, true)).duplicate, 5);
  assert.equal(await db.events.count(), 5);
  assert.equal(await db.outbox.count(), 5);
  assert.equal(await snapshot(), before);
  assert.equal((await db.sentences.get([p, "R-0001"])).value.reps, 1);
  console.log(
    "[MOCK] JSON → xóa DB thử → nhập hai lần, 5 sự kiện duy nhất. State Hash",
    before,
  );
} finally {
  await db.delete();
}
