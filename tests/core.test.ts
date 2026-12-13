// @vitest-environment node
import "fake-indexeddb/auto";
import { expect, test } from "vitest";
import Dexie from "dexie";
import { captureWorkflows } from "../src/lib/store.js";
import {
  grade,
  threshold,
  replay,
  digest,
  makeEvent,
  guest,
} from "../src/lib/events.js";
import {
  openStore,
  append,
  readEvents,
  mergeGuest,
  receive,
} from "../src/lib/store.js";
import { synchronize } from "../src/lib/sync.js";
import { dump, restore, packAudio, unpackAudio } from "../src/lib/backup.js";

const device = crypto.randomUUID(),
  user = crypto.randomUUID();
const db = () => openStore(crypto.randomUUID());
const review = (latencyMs = 3000) => ({
  sentenceId: "R-0001",
  lesson: 1,
  latencyMs,
  fluent: true,
  lifeline: false,
});
test("FSRS biên, nội suy, phao và chưa nhớ", () => {
  expect([1, 13, 25, 50].map(threshold)).toEqual([5000, 4500, 4000, 3000]);
  expect(
    [2500, 2501, 5000, 5001, 7500, 7501].map((n) => grade(review(n))),
  ).toEqual([4, 3, 3, 2, 2, 1]);
  expect(grade({ ...review(0), fluent: false })).toBe(3);
  expect(grade({ ...review(1), lifeline: true })).toBe(1);
  expect(grade({ ...review(1), forgot: true })).toBe(1);
  expect(() => grade(review(-1))).toThrow();
});
test("replay không phụ thuộc thứ tự, gộp bước và chống trùng", async () => {
  const a = makeEvent(user, device, "reflex_attempt", review(), 1000);
  const b = makeEvent(user, device, "reflex_attempt", review(8000), 1000);
  const c = makeEvent(
    user,
    device,
    "lesson_step_done",
    { lesson: 1, step: 3 },
    2000,
  );
  const d = makeEvent(
    user,
    device,
    "lesson_step_done",
    { lesson: 1, step: 1 },
    3000,
  );
  const before = JSON.stringify([a, b, c, d]);
  const state = replay([a, b, c, d]);
  expect(replay([d, c, a, b, a])).toEqual(state);
  expect(state.sentences["R-0001"].reps).toBe(2);
  expect(state.lessonProgress[1]).toEqual([1, 3]);
  expect(JSON.stringify([a, b, c, d])).toBe(before);
  expect(await digest({ a: { x: 1, y: 2 } })).toBe(
    await digest({ a: { y: 2, x: 1 } }),
  );
  expect(await digest({ a: { x: 1 } })).not.toBe(await digest({ a: { x: 2 } }));
  expect(() => replay([a, { ...b, id: a.id }])).toThrow();
});
test("nâng cấp v2 giữ lịch cũ và không tạo bản sao khi mở lại", async () => {
  const name = crypto.randomUUID(),
    old = new Dexie(name);
  old.version(2).stores({
    cards: "sentenceId, lesson, due",
    sessions: "++id, mode, lesson, status, startedAt, completedAt",
    lessons: "lesson, status, masteryDueAt",
    syncMeta: "key",
  });
  await old.table("lessons").add({ lesson: 1, status: "passed" });
  old.close();
  const store = openStore(name);
  expect(await store.table("lessons").count()).toBe(1);
  const before = await readEvents(store, guest);
  expect(before.length).toBeGreaterThan(0);
  store.close();
  expect(await readEvents(openStore(name), guest)).toEqual(before);
});
test("outbox thử lại, gộp khách và đồng bộ hai DB qua cursor [MOCK]", async () => {
  const a = db(),
    b = db(),
    cloud = new Map();
  const remote = {
    push: async (rows) => {
      for (const row of rows) cloud.set(row.id, row);
    },
    pull: async (cursor) =>
      Array.from(cloud.values())
        .map((event, i) => ({ event, cursor: i + 1 }))
        .slice(cursor, cursor + 1),
  };
  await append(a, guest, "reflex_attempt", review());
  expect(await readEvents(a, user)).toHaveLength(0);
  await mergeGuest(a, user);
  await mergeGuest(a, user);
  await append(b, user, "grammar_mastery_change", {
    pointId: "g",
    from: 0,
    to: 1,
  });
  await expect(
    synchronize(a, user, {
      ...remote,
      push: async () => {
        throw Error("offline");
      },
    }),
  ).rejects.toThrow();
  expect(await a.table("outbox").where("profileId").equals(user).count()).toBe(
    1,
  );
  await synchronize(a, user, remote);
  await synchronize(b, user, remote);
  await synchronize(a, user, remote);
  expect(await readEvents(a, user)).toHaveLength(2);
  expect(await digest(replay(await readEvents(a, user)))).toBe(
    await digest(replay(await readEvents(b, user))),
  );
  expect((await a.table("syncStates").get(user)).cursor).toBe(2);
  await expect(
    receive(a, user, [{ event: (await readEvents(a, guest))[0], cursor: 3 }]),
  ).rejects.toThrow();
  expect((await a.table("syncStates").get(user)).cursor).toBe(2);
});
test("kiểm toàn vẹn, không nhập khác tài khoản, tách audio khỏi JSON", async () => {
  const a = db(),
    b = db();
  await append(a, user, "preference_change", {
    key: "dailyMinutes",
    value: 10,
  });
  const id = crypto.randomUUID();
  await a.table("recordings").add({
    id,
    profileId: user,
    blob: new Blob(["sample"], { type: "audio/webm" }),
  });
  const file = await dump(a, user);
  expect(JSON.stringify(file)).not.toContain("sample");
  await expect(restore(b, guest, file, true)).rejects.toThrow();
  const corrupt = structuredClone(file);
  corrupt.parts.events[0].payload.value = 60;
  await expect(restore(b, user, corrupt, true)).rejects.toThrow();
  expect(await readEvents(b, user)).toHaveLength(0);
  const zip = await packAudio(a, user);
  expect(await unpackAudio(b, user, zip)).toBe(1);
  expect(await unpackAudio(b, user, zip)).toBe(0);
  expect(await (await b.table("recordings").get([user, id])).blob.text()).toBe(
    "sample",
  );
});

test("replay lịch sử khác múi giờ theo thời điểm UTC và không cho audio vào event", () => {
  const e = makeEvent(
    user,
    device,
    "reflex_attempt",
    review(1900),
    Date.UTC(2026, 2, 7, 23),
  );
  const state = replay([e]);
  expect(state.sentences["R-0001"].due).toMatch(/Z$/);
  expect(() =>
    makeEvent(user, device, "feedback_viewed", { nested: { audio: "sample" } }),
  ).toThrow();
});
test("không ghi đè sự kiện có cùng UUID và không bỏ qua cursor bị thiếu", async () => {
  const store = db();
  const first = await append(store, user, "lesson_step_done", {
    lesson: 2,
    step: 2,
  });
  const other = makeEvent(user, device, "lesson_step_done", {
    lesson: 2,
    step: 1,
  });
  await expect(
    receive(store, user, [{ cursor: 2, event: other }]),
  ).rejects.toThrow();
  await expect(
    receive(store, user, [
      { cursor: 1, event: other },
      { cursor: 2, event: { ...first, payload: { v: 1, lesson: 3, step: 1 } } },
    ]),
  ).rejects.toThrow();
  expect(await readEvents(store, user)).toEqual([first]);
  expect(await store.table("syncStates").get(user)).toBeUndefined();
});
test("khôi phục không sao chép cursor của máy xuất và giữ sự kiện cục bộ", async () => {
  const a = db(),
    b = db();
  const linked = makeEvent(user, device, "lesson_step_done", {
    lesson: 2,
    step: 1,
  });
  await receive(a, user, [{ event: linked, cursor: 1 }]);
  await append(b, user, "lesson_step_done", { lesson: 2, step: 3 });
  const file = await dump(a, user);
  await restore(b, user, file, true);
  expect((await b.table("lessonProgress").get([user, "2"])).value).toEqual([
    1, 3,
  ]);
  expect(await b.table("syncStates").get(user)).toBeUndefined();
  expect(await b.table("outbox").count()).toBe(2);
});

test("giữ lịch ôn v2 và chụp đúng một lần công việc cũ vào khách", async () => {
  const name = crypto.randomUUID();
  const v2 = new Dexie(name);
  v2.version(2).stores({
    cards: "sentenceId, lesson, due",
    sessions: "++id, mode, lesson, status, startedAt, completedAt",
    lessons: "lesson, status, masteryDueAt",
    syncMeta: "key",
  });
  const schedule = replay([
    makeEvent(guest, device, "reflex_attempt", review(), 1000),
  ]).sentences["R-0001"];
  await v2
    .table("cards")
    .add({ sentenceId: "R-0001", lesson: 1, fsrs: schedule });
  v2.close();
  const migrated = openStore(name);
  expect(
    (await migrated.table("sentences").get([guest, "R-0001"])).value.due,
  ).toEqual(schedule.due);
  const old = new Dexie(crypto.randomUUID());
  old.version(1).stores({ workflows: "lesson" });
  await old
    .table("workflows")
    .add({ lesson: 1, shadowingCompletedAt: new Date(500) });
  await captureWorkflows(migrated, old.name);
  await captureWorkflows(migrated, old.name);
  const rows = await readEvents(migrated, guest);
  expect(rows).toHaveLength(2);
  expect(replay(rows).lessonProgress[1]).toEqual([1]);
  expect(await readEvents(migrated, user)).toHaveLength(0);
  await append(migrated, guest, "reflex_attempt", review());
  expect(
    (await migrated.table("sentences").get([guest, "R-0001"])).value.reps,
  ).toBe(2);
  await old.delete();
  await migrated.delete();
});
