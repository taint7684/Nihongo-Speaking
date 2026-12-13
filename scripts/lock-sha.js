import { batch } from "./validate-lot.js";
import { writeFileSync, existsSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { data, prefix, fingerprints, validDecision } from "./lot-state.js";
const hashes = fingerprints(batch);
const review = data(prefix(batch) + ".approval.json");
assert(validDecision(review, hashes), "Cần hai lượt duyệt đúng phiên bản");
const lock = prefix(batch) + ".sha256";
if (existsSync(lock))
  assert.equal(readFileSync(lock, "utf8").trim(), hashes.sha256);
else writeFileSync(lock, hashes.sha256 + "\n", { flag: "wx" });
console.log("Đã khóa vùng phản xạ Lô", batch);
