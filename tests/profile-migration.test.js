// @vitest-environment node
import "fake-indexeddb/auto";
import Dexie from "dexie";
import { expect, test } from "vitest";
import { digest, guest, makeEvent, replay } from "../src/lib/events.js";
import {
  openStore,
  append,
  readEvents,
  saveRecording,
} from "../src/lib/store.js";
import { dump, restore } from "../src/lib/backup.js";
const oldViews = [
  "preferences",
  "sentences",
  "vocabulary",
  "grammarMastery",
  "notebook",
  "myPhrases",
  "youtubeClips",
  "lessonProgress",
];
test("Mở lại DB v3, nạp JSON v3 hai lần và đồng bộ dữ liệu v4 không lẫn âm thanh", async () => {
  const name = crypto.randomUUID(),
    old = new Dexie(name),
    db = openStore(name),
    target = openStore(crypto.randomUUID());
  const event = makeEvent(guest, crypto.randomUUID(), "lesson_step_done", {
    lesson: 2,
    step: 1,
  });
  old
    .version(3)
    .stores({
      cards: "sentenceId, lesson, due",
      sessions: "++id, mode, lesson, status, startedAt, completedAt",
      lessons: "lesson, status, masteryDueAt",
      syncMeta: "key",
      events: "[profileId+id], profileId, [profileId+ts]",
      outbox: "[profileId+id], profileId",
      syncStates: "profileId",
      recordings: "[profileId+id], profileId",
      ...Object.fromEntries(
        oldViews.map((k) => [k, "[profileId+key], profileId"]),
      ),
    });
  try {
    await old.table("events").add(event);
    old.close();
    await db.open();
    expect(db.verno).toBe(4);
    expect(await readEvents(db, guest)).toEqual([event]);
    const parts = {
      events: [event],
      outbox: [],
      syncStates: [],
      syncMeta: [{ key: "profile", value: guest }],
      cards: [],
      sessions: [],
      lessons: [],
      ...Object.fromEntries(
        oldViews.map((k) => [k, k === "lessonProgress" ? { 2: [1] } : {}]),
      ),
    };
    const manifest = {
      schemaVersion: 3,
      profileId: guest,
      eventCount: 1,
      createdAt: new Date().toISOString(),
      hashes: {},
    };
    for (const [k, v] of Object.entries(parts))
      manifest.hashes[k] = await digest(v);
    const backup = {
      manifest: { ...manifest, sha256: await digest({ manifest, parts }) },
      parts,
    };
    expect((await restore(target, guest, backup, true)).added).toBe(1);
    expect((await restore(target, guest, backup, true)).added).toBe(0);
    await append(db, guest, "my_info_changed", {
      fields: { name: "ラン", country: "ベトナム" },
    });
    await append(db, guest, "can_do_confirmed", {
      lessonId: 1,
      canDoId: "intro",
      selfConfirmed: true,
    });
    await append(db, guest, "skill_gym_attempt", { kind: "substitution" });
    await expect(
      append(db, guest, "my_info_changed", { fields: { age: -1 } }),
    ).rejects.toThrow();
    await expect(
      append(db, guest, "can_do_confirmed", {
        lessonId: 1,
        canDoId: "intro",
        selfConfirmed: true,
        actor: "ai",
      }),
    ).rejects.toThrow();
    const user = crypto.randomUUID();
    await saveRecording(db, user, new Blob(["local"], { type: "audio/webm" }), {
      lesson: 1,
      taskType: "speaking",
      topic: "自分",
      durationMs: 900,
      onsetMs: null,
      pauses3s: 0,
      morasPerMin: null,
      engine: "recorder",
      criterion: "fluency",
    });
    expect(await db.recordings.count()).toBe(1);
    expect(await db.outbox.count()).toBe(1);
    expect((await readEvents(db, user))[0].payload.recordingId).toBe(
      (await db.recordings.toArray())[0].id,
    );
    expect(JSON.stringify(await dump(db, user))).not.toContain("audio/webm");
    const file = await dump(db, guest);
    expect(file.manifest.schemaVersion).toBe(4);
    await restore(target, guest, file, true);
    expect((await restore(target, guest, file, true)).added).toBe(0);
    expect(await target.myInfo.count()).toBe(2);
    expect(await target.lessonGate.count()).toBe(1);
    expect(await digest(replay(await readEvents(target, guest)))).toBe(
      await digest(replay(await readEvents(db, guest))),
    );
    target.close();
    await target.open();
    expect(await target.lessonGate.count()).toBe(1);
  } finally {
    old.close();
    await db.delete();
    await target.delete();
  }
});
