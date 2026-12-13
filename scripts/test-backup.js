#!/usr/bin/env node
// npm run test:backup — backup roundtrip + State Hash.
// Kiểm tra tương thích dữ liệu v2. thiết bị A hoàn thành một lượt → xuất bản ghi → xóa DB thiết bị B → nhập → State Hash phải bằng nhau.
// Nhập 2 lần → không nhân đôi. Kiểm tra v3 trong backup-roundtrip.js.
import "fake-indexeddb/auto";
import { buildSyncRecords, mergeSyncRecords } from "../src/data/syncMerge.js";
import {
  answerQuestion,
  initializeStudyData,
  startSession,
  studyDb,
} from "../src/data/studyStore.js";
import { canonical } from "../src/lib/events.js";
import { createHash } from "node:crypto";

function stateHash(obj) {
  const stable = canonical(JSON.parse(JSON.stringify(obj)));
  return createHash("sha256").update(stable).digest("hex");
}

async function snapshot() {
  const [sessions, lessons, cards] = await Promise.all([
    studyDb.sessions.toArray(),
    studyDb.lessons.toArray(),
    studyDb.cards.toArray(),
  ]);
  // Transport-only fields differ between devices. Compare the original session IDs.
  const portable = sessions.map(
    ({ sourceDeviceId, syncUpdatedAt, id, ...rest }) => ({
      ...rest,
      id: String(id).replace(/^sync:device-a:/, ""),
    }),
  );
  return { sessions: portable, lessons, cards };
}

async function main() {
  const start = new Date("2026-03-01T00:00:00.000Z");

  // Thiết bị A: khởi tạo + hoàn thành một lượt bài 1
  await studyDb.delete();
  await studyDb.open();
  await initializeStudyData(start);
  const session = await startSession("lesson", 1, start, () => 0);
  let done = session;
  for (const id of session.questionIds) {
    done = await answerQuestion(done.id, id, 2, start); // Rating.Hard = 2
  }
  const hashA = stateHash(await snapshot());

  // Xuất bản ghi (export)
  const records = await buildSyncRecords("learner-1", "device-a");

  // Thiết bị B: xóa DB, khởi tạo trống, rồi nhập bản ghi từ A
  await studyDb.delete();
  await studyDb.open();
  await initializeStudyData(start);
  const hashBEmpty = stateHash(await snapshot());

  const first = await mergeSyncRecords(records, {
    userId: "learner-1",
    deviceId: "device-b",
  });
  const hashBAfter = stateHash(await snapshot());

  // Nhập lại lần 2 → idempotent, hash không đổi
  const second = await mergeSyncRecords(records, {
    userId: "learner-1",
    deviceId: "device-b",
  });
  const hashBAfter2 = stateHash(await snapshot());

  console.log(`hashA (tạo mẫu)=${hashA.slice(0, 12)}...`);
  console.log(`hashBEmpty (trống)=${hashBEmpty.slice(0, 12)}...`);
  console.log(`hashBAfter (nhập lần 1)=${hashBAfter.slice(0, 12)}...`);
  console.log(`hashBAfter2 (nhập lần 2)=${hashBAfter2.slice(0, 12)}...`);
  console.log(
    `importedSessions(lần1)=${first.importedSessions} (lần2)=${second.importedSessions}`,
  );

  let ok = hashBEmpty !== hashA;
  if (first.importedSessions !== 1) {
    ok = false;
    console.error("FAIL: lần 1 nhập 1 session");
  }
  if (second.importedSessions !== 0) {
    ok = false;
    console.error("FAIL: lần 2 nhập 0 (idempotent)");
  }
  if (hashA !== hashBAfter) {
    ok = false;
    console.error("FAIL: State Hash thiết bị B sau nhập phải bằng thiết bị A");
  }
  if (hashBAfter !== hashBAfter2) {
    ok = false;
    console.error("FAIL: nhập lại không thay đổi hash");
  }

  await studyDb.close();
  if (!ok) process.exit(1);
  console.log("OK: backup roundtrip + State Hash bằng nhau và idempotent");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
