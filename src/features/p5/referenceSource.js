import referenceHandover from "../../../content/references/all-50-references.json";
import { createP5References } from "./referenceAdapter.js";

export const p5References = createP5References(referenceHandover.references);

export function getP5Reference(lesson) {
  return p5References.find((reference) => reference.lesson === lesson);
}
