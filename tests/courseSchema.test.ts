import { test, expect } from "vitest";
import {
  assertRegister,
  references,
  REGISTER_VALUES,
  sentences,
} from "../src/data/courseContent.js";

test("register enum includes polite and humble and validates current course content", () => {
  expect(REGISTER_VALUES).toEqual(["polite", "humble"]);
  expect(assertRegister("humble")).toBe("humble");
  expect(() => assertRegister("casual")).toThrow(/Unknown register/);

  for (const item of [...sentences, ...references]) {
    expect(REGISTER_VALUES).toContain(item.register);
  }
});
