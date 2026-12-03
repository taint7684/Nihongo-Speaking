import Dexie from "dexie";

const MIN_LESSON = 1;
const MAX_LESSON = 50;
const MAX_SPEAKING_LEVEL = 4;

export const p5Db = new Dexie("nihongo-speaking-p5");
p5Db.version(1).stores({ workflows: "lesson" });

function assertLesson(lesson) {
  if (!Number.isInteger(lesson) || lesson < MIN_LESSON || lesson > MAX_LESSON) {
    throw new Error(`Unknown P5 lesson: ${lesson}`);
  }
}

function assertSpeakingLevel(level) {
  if (!Number.isInteger(level) || level < 1 || level > MAX_SPEAKING_LEVEL) {
    throw new Error(`Unknown free-talk level: ${level}`);
  }
}

function normalizeWorkflow(workflow, lesson) {
  return {
    lesson,
    roleplayCompletedAt: workflow?.roleplayCompletedAt ?? null,
    completedSpeakingLevels: [...new Set(workflow?.completedSpeakingLevels ?? [])]
      .filter((level) => Number.isInteger(level) && level >= 1 && level <= MAX_SPEAKING_LEVEL)
      .sort((left, right) => left - right),
    updatedAt: workflow?.updatedAt ?? null,
  };
}

async function updateWorkflow(lesson, update) {
  assertLesson(lesson);
  return p5Db.transaction("rw", p5Db.workflows, async () => {
    const current = normalizeWorkflow(await p5Db.workflows.get(lesson), lesson);
    const next = normalizeWorkflow(
      { ...current, ...update(current), updatedAt: new Date() },
      lesson,
    );
    await p5Db.workflows.put(next);
    return next;
  });
}

export async function getLessonWorkflow(lesson) {
  assertLesson(lesson);
  return normalizeWorkflow(await p5Db.workflows.get(lesson), lesson);
}

export async function getAllLessonWorkflows() {
  const workflows = await p5Db.workflows.toArray();
  const byLesson = new Map(workflows.map((workflow) => [workflow.lesson, workflow]));
  return Array.from({ length: MAX_LESSON }, (_unused, index) => {
    const lesson = index + MIN_LESSON;
    return normalizeWorkflow(byLesson.get(lesson), lesson);
  });
}

export function isStepFourComplete(workflow) {
  return Boolean(workflow.roleplayCompletedAt);
}

export function isStepFiveComplete(workflow) {
  return workflow.completedSpeakingLevels.length === MAX_SPEAKING_LEVEL;
}

export async function markRoleplayComplete(lesson) {
  return updateWorkflow(lesson, (current) => ({
    roleplayCompletedAt: current.roleplayCompletedAt ?? new Date(),
  }));
}

export async function markSpeakingLevelComplete(lesson, level) {
  assertSpeakingLevel(level);
  return updateWorkflow(lesson, (current) => ({
    completedSpeakingLevels: [...current.completedSpeakingLevels, level],
  }));
}
