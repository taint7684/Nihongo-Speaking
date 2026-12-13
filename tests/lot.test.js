import { test, expect } from "vitest";
import { ordinal, coverage } from "../src/lib/lot";
test("fixed ordinals do not depend on file order", () => {
  expect(ordinal(1, 1)).toBe("R-0001");
  expect(ordinal(50, 20)).toBe("R-1000");
  expect(() => ordinal(3, 21)).toThrow();
});
test("empty or partial files and unapproved batches never count as completion", () => {
  expect(coverage([], []).complete).toBe(false);
  const rows = Array.from({ length: 50 }, (_, i) => ({
    lesson: i + 1,
    files: 8,
    cards: 20,
  }));
  expect(coverage(rows, []).complete).toBe(false);
  expect(coverage(rows, Array(10).fill(true)).complete).toBe(true);
  expect(
    coverage([...rows.slice(1), rows[1]], Array(10).fill(true)).complete,
  ).toBe(false);
});
