import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { components } from "../src/lib/lot.js";
export const prefix = (n) => "config/lot-" + n;
export const pathFor = (lesson, key) =>
  "content/lessons/" + String(lesson).padStart(2, "0") + "/" + key + ".json";
export const data = (path) => JSON.parse(readFileSync(path, "utf8"));
export function fingerprints(n) {
  if (!Number.isInteger(n) || n < 1 || n > 10) throw Error("Lô 1–10");
  const cards = createHash("sha256"),
    all = createHash("sha256");
  all.update(
    JSON.stringify(data("config/curriculum.json").slice(n * 5 - 5, n * 5)),
  );
  for (let i = n * 5 - 4; i <= n * 5; i++)
    for (const key of components) {
      const value = JSON.stringify(data(pathFor(i, key)));
      all.update(value);
      if (key === "reflex") cards.update(value);
    }
  return { sha256: cards.digest("hex"), bundle: all.digest("hex") };
}
export function verified(n) {
  const p = prefix(n);
  if (!existsSync(p + ".sha256") || !existsSync(p + ".approval.json"))
    return false;
  const decision = data(p + ".approval.json"),
    hash = fingerprints(n);
  return (
    validDecision(decision, hash) &&
    hash.sha256 === readFileSync(p + ".sha256", "utf8").trim()
  );
}
export function validDecision(review, hash) {
  return (
    review.sha256 === hash.sha256 &&
    review.bundle === hash.bundle &&
    ["teacher", "owner"].every(
      (role) =>
        review[role]?.decision === "approved" &&
        /^\d{4}-\d{2}-\d{2}$/.test(review[role].date) &&
        typeof review[role].evidence === "string" &&
        review[role].evidence.trim(),
    )
  );
}
