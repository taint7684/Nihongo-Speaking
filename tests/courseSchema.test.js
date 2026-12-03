import assert from "node:assert/strict";
import test from "node:test";
import {
  assertRegister,
  references,
  REGISTER_VALUES,
  sentences,
} from "../src/data/courseContent.js";

test("register enum includes polite and humble and validates current course content", () => {
  assert.deepEqual(REGISTER_VALUES, ["polite", "humble"]);
  assert.equal(assertRegister("humble"), "humble");
  assert.throws(() => assertRegister("casual"), /Unknown register/);

  for (const item of [...sentences, ...references]) {
    assert.ok(REGISTER_VALUES.includes(item.register));
  }
});
