import Dexie from "dexie";
import { createEmptyCard, fsrs, Rating } from "ts-fsrs";
import { studySentences as sentences, studySentenceIds } from "./curriculum.js";

const SESSION_SIZE = 10;
const PASS_SCORE = 8;
const MASTERY_REVIEW_DAYS = 7;
const scheduler = fsrs({ enable_fuzz: false });

export const studyDb = new Dexie("nihongo-speaking");

studyDb.version(1).stores({
  cards: "sentenceId, lesson, due",
  sessions: "++id, mode, lesson, status, startedAt, completedAt",
  lessons: "lesson, status, masteryDueAt",
});

studyDb.version(2).stores({
  cards: "sentenceId, lesson, due",
  sessions: "++id, mode, lesson, status, startedAt, completedAt",
  lessons: "lesson, status, masteryDueAt",
  syncMeta: "key",
});

export async function initializeStudyData(now = new Date()) {
  await studyDb.transaction("rw", studyDb.cards, studyDb.lessons, async () => {
    const knownSentenceIds = new Set(await studyDb.cards.toCollection().primaryKeys());
    const newCards = sentences
      .filter((sentence) => !knownSentenceIds.has(sentence.id))
      .map((sentence) => {
        const card = createEmptyCard(now);
        return {
          sentenceId: sentence.id,
          lesson: sentence.lesson,
          due: card.due,
          fsrs: card,
          lastReviewedAt: null,
        };
      });

    if (newCards.length > 0) await studyDb.cards.bulkAdd(newCards);

    for (const lesson of new Set(sentences.map((sentence) => sentence.lesson))) {
      if (!(await studyDb.lessons.get(lesson))) {
        await studyDb.lessons.add({
          lesson,
          status: "learning",
          bestScore: 0,
          passedAt: null,
          masteryDueAt: null,
          masteredAt: null,
        });
      }
    }
  });
}

function shuffled(items, random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export async function startSession(mode, lesson, now = new Date(), random = Math.random) {
  if (mode !== "lesson" && mode !== "review") {
    throw new Error(`Unknown study session mode: ${mode}`);
  }
  if (mode === "lesson" && !sentences.some((sentence) => sentence.lesson === lesson)) {
    throw new Error(`Unknown lesson: ${lesson}`);
  }

  return studyDb.transaction("rw", studyDb.cards, studyDb.sessions, async () => {
    const activeSession = await studyDb.sessions.where("status").equals("active").first();
    if (activeSession) return activeSession;

    const cards = await studyDb.cards.toArray();
    const eligibleCards = cards.filter((card) => studySentenceIds.has(card.sentenceId) && (
      mode === "lesson"
        ? card.lesson === lesson
        : card.due.getTime() <= now.getTime()
    ));
    if (eligibleCards.length === 0) return null;

    const questionIds = shuffled(eligibleCards, random)
      .slice(0, Math.min(SESSION_SIZE, eligibleCards.length))
      .map((card) => card.sentenceId);
    const session = {
      mode,
      lesson: mode === "lesson" ? lesson : null,
      questionIds,
      answers: [],
      currentIndex: 0,
      status: "active",
      startedAt: now,
      updatedAt: now,
      completedAt: null,
      outcome: null,
    };
    session.id = await studyDb.sessions.add(session);
    return session;
  });
}

export async function getActiveSession() {
  return (await studyDb.sessions.where("status").equals("active").first()) ?? null;
}

function nextLessonState(state, score, now) {
  const updated = { ...state, bestScore: Math.max(state.bestScore, score) };
  if (score < PASS_SCORE || state.status === "mastered") return updated;

  if (state.status === "learning") {
    updated.status = "passed";
    updated.passedAt = now;
    updated.masteryDueAt = new Date(now.getTime() + MASTERY_REVIEW_DAYS * 24 * 60 * 60 * 1000);
  } else if (state.status === "passed" && state.masteryDueAt <= now) {
    updated.status = "mastered";
    updated.masteredAt = now;
  }
  return updated;
}

export async function answerQuestion(sessionId, sentenceId, rating, now = new Date()) {
  if (![Rating.Again, Rating.Hard, Rating.Good, Rating.Easy].includes(rating)) {
    throw new Error(`Invalid FSRS rating: ${rating}`);
  }

  return studyDb.transaction(
    "rw",
    studyDb.cards,
    studyDb.sessions,
    studyDb.lessons,
    async () => {
      const session = await studyDb.sessions.get(sessionId);
      if (!session || session.status !== "active") {
        throw new Error("Study session is not active.");
      }
      if (session.questionIds[session.currentIndex] !== sentenceId) {
        throw new Error("Answer does not match the current study question.");
      }

      const storedCard = await studyDb.cards.get(sentenceId);
      if (!storedCard) throw new Error(`Study card not found: ${sentenceId}`);

      const { card: scheduledCard } = scheduler.next(storedCard.fsrs, now, rating);
      await studyDb.cards.put({
        ...storedCard,
        fsrs: scheduledCard,
        due: scheduledCard.due,
        lastReviewedAt: now,
      });

      const answers = [
        ...session.answers,
        { sentenceId, rating, correct: rating !== Rating.Again, answeredAt: now },
      ];
      const currentIndex = session.currentIndex + 1;
      const completed = currentIndex === session.questionIds.length;
      const score = answers.filter((answer) => answer.correct).length;
      let outcome = null;

      if (completed) {
        outcome = {
          score,
          total: answers.length,
          passed: session.mode === "lesson" ? score >= PASS_SCORE : null,
          lessonStatus: null,
        };
        if (session.mode === "lesson") {
          const lessonState = await studyDb.lessons.get(session.lesson);
          if (!lessonState) throw new Error(`Lesson progress not found: ${session.lesson}`);
          const updatedLesson = nextLessonState(lessonState, score, now);
          outcome.lessonStatus = updatedLesson.status;
          await studyDb.lessons.put(updatedLesson);
        }
      }

      const updatedSession = {
        ...session,
        answers,
        currentIndex,
        status: completed ? "completed" : "active",
        updatedAt: now,
        completedAt: completed ? now : null,
        outcome,
      };
      await studyDb.sessions.put(updatedSession);
      return updatedSession;
    },
  );
}

export async function getStudySnapshot(now = new Date()) {
  const [cards, lessonStates, completedSessions] = await Promise.all([
    studyDb.cards.toArray(),
    studyDb.lessons.orderBy("lesson").toArray(),
    studyDb.sessions.where("status").equals("completed").toArray(),
  ]);
  const recentSessions = [...completedSessions]
    .sort((left, right) => right.startedAt - left.startedAt)
    .slice(0, 5);
  const currentCards = cards.filter((card) => studySentenceIds.has(card.sentenceId));
  return {
    totalCards: currentCards.length,
    dueCount: currentCards.filter((card) => card.due.getTime() <= now.getTime()).length,
    lessonStates,
    completedSessions: completedSessions.length,
    recentSessions,
  };
}
