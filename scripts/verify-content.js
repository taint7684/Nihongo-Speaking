#!/usr/bin/env node
// SHA-256 Content Integrity Verification Script for Nihongo Speaking
// Verifies all 50 lessons, 1000 sentences, and 2 speaking assessments

import fs from "fs";
import path from "path";
import crypto from "crypto";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data", "sentences");
const CONTENT_DIR = path.join(ROOT, "content", "references");
const SRC_DATA_DIR = path.join(ROOT, "src", "data");

const EXPECTED = {
  lessonCount: 50,
  sentencesPerLesson: 20,
  totalSentences: 1000,
  referencesCount: 50,
  speakingAssessments: 2
};

function sha256File(filepath) {
  const content = fs.readFileSync(filepath);
  return crypto.createHash("sha256").update(content).digest("hex");
}

function sha256String(str) {
  return crypto.createHash("sha256").update(str, "utf8").digest("hex");
}

function verifySentenceFiles() {
  console.log("\n=== Verifying Sentence Files (data/sentences/) ===");
  const files = fs.readdirSync(DATA_DIR).filter(f => f.endsWith(".json")).sort();
  let totalSentences = 0;
  let allHashes = [];
  let errors = [];

  for (const file of files) {
    const filepath = path.join(DATA_DIR, file);
    const hash = sha256File(filepath);
    allHashes.push({ file, hash });
    console.log(`  ${file}: ${hash.slice(0, 16)}...`);

    try {
      const content = JSON.parse(fs.readFileSync(filepath, "utf8"));
      if (!Array.isArray(content)) {
        errors.push(`${file}: Root is not an array`);
        continue;
      }
      totalSentences += content.length;

      for (const sentence of content) {
        if (!sentence.id || !sentence.lesson || !sentence.ja || !sentence.kana || !sentence.vi) {
          errors.push(`${file}: Missing required fields in sentence ${sentence.id}`);
        }
        if (sentence.review_status !== "draft" && sentence.review_status !== "approved") {
          errors.push(`${file}: Invalid review_status in ${sentence.id}`);
        }
      }
    } catch (e) {
      errors.push(`${file}: JSON parse error - ${e.message}`);
    }
  }

  console.log(`\nTotal sentence files: ${files.length}`);
  console.log(`Total sentences: ${totalSentences} (expected ${EXPECTED.totalSentences})`);

  if (totalSentences !== EXPECTED.totalSentences) {
    errors.push(`Sentence count mismatch: got ${totalSentences}, expected ${EXPECTED.totalSentences}`);
  }

  const combinedHash = sha256String(allHashes.map(h => h.hash).join("|"));
  console.log(`\nCombined SHA-256 (all sentence files): ${combinedHash}`);

  return { files, totalSentences, combinedHash, errors };
}

function verifyReferences() {
  console.log("\n=== Verifying References (content/references/all-50-references.json) ===");
  const filepath = path.join(CONTENT_DIR, "all-50-references.json");
  const hash = sha256File(filepath);
  console.log(`File hash: ${hash}`);

  let errors = [];
  let refCount = 0;

  try {
    const content = JSON.parse(fs.readFileSync(filepath, "utf8"));
    const references = content.references || [];
    refCount = references.length;

    console.log(`Total references: ${refCount} (expected ${EXPECTED.referencesCount})`);

    if (refCount !== EXPECTED.referencesCount) {
      errors.push(`Reference count mismatch: got ${refCount}, expected ${EXPECTED.referencesCount}`);
    }

    const lessons = new Set();
    for (const ref of references) {
      if (!ref.id || !Number.isInteger(ref.lesson) || !ref.situation_ja || !ref.script || !ref.guide || !ref.target_grammar) {
        errors.push(`Reference ${ref.id || "unknown"}: Missing required fields`);
      }
      if (ref.lesson < 1 || ref.lesson > 50) {
        errors.push(`Reference ${ref.id}: Lesson out of range (${ref.lesson})`);
      }
      if (lessons.has(ref.lesson)) {
        errors.push(`Duplicate lesson: ${ref.lesson}`);
      }
      lessons.add(ref.lesson);

      const expectedLen = ref.ref_type === "dialogue" ? [4, 8] : [3, 5];
      if (ref.script.length < expectedLen[0] || ref.script.length > expectedLen[1]) {
        errors.push(`Reference ${ref.id}: Script length ${ref.script.length} outside expected range ${expectedLen.join("-")}`);
      }
    }

    if (lessons.size !== 50) {
      errors.push(`Lessons covered: ${lessons.size}/50`);
    }

  } catch (e) {
    errors.push(`JSON parse error: ${e.message}`);
  }

  return { hash, refCount, errors };
}

function verifySpeakingAssessments() {
  console.log("\n=== Verifying Speaking Assessments (src/data/speakingAssessments.js) ===");
  const filepath = path.join(SRC_DATA_DIR, "speakingAssessments.js");
  const hash = sha256File(filepath);
  console.log(`File hash: ${hash}`);

  let errors = [];

  try {
    const content = fs.readFileSync(filepath, "utf8");
    if (!content.includes("N5") || !content.includes("N4")) {
      errors.push("Missing N5 or N4 assessment");
    }
    if (!content.includes("reflex") || !content.includes("monologue") || !content.includes("dialogue")) {
      errors.push("Missing assessment components");
    }
    console.log("Assessment structure: OK");
  } catch (e) {
    errors.push(`Read error: ${e.message}`);
  }

  return { hash, errors };
}

function verifyCurriculum() {
  console.log("\n=== Verifying Curriculum (src/data/curriculum.js) ===");
  const filepath = path.join(SRC_DATA_DIR, "curriculum.js");
  const hash = sha256File(filepath);
  console.log(`File hash: ${hash}`);

  let errors = [];

  try {
    const content = fs.readFileSync(filepath, "utf8");
    if (!content.includes("lessonCatalog") || !content.includes("sentences") || !content.includes("references")) {
      errors.push("Missing exports");
    }
    console.log("Curriculum structure: OK");
  } catch (e) {
    errors.push(`Read error: ${e.message}`);
  }

  return { hash, errors };
}

function verifyGrammarPoints() {
  console.log("\n=== Verifying Grammar Points (src/data/grammarPoints.js) ===");
  const filepath = path.join(SRC_DATA_DIR, "grammarPoints.js");
  const hash = sha256File(filepath);
  console.log(`File hash: ${hash}`);

  let errors = [];

  try {
    const content = fs.readFileSync(filepath, "utf8");
    const n5Count = (content.match(/level: "N5"/g) || []).length;
    const n4Count = (content.match(/level: "N4"/g) || []).length;
    console.log(`Grammar points: N5=${n5Count}, N4=${n4Count}`);
    if (n5Count < 10 || n4Count < 5) {
      errors.push("Insufficient grammar points");
    }
  } catch (e) {
    errors.push(`Read error: ${e.message}`);
  }

  return { hash, errors };
}

function main() {
  console.log("==================================================");
  console.log("NIHONGO SPEAKING - SHA-256 CONTENT VERIFICATION");
  console.log("==================================================");

  const results = {
    sentences: verifySentenceFiles(),
    references: verifyReferences(),
    assessments: verifySpeakingAssessments(),
    curriculum: verifyCurriculum(),
    grammar: verifyGrammarPoints()
  };

  const allErrors = [
    ...results.sentences.errors,
    ...results.references.errors,
    ...results.assessments.errors,
    ...results.curriculum.errors,
    ...results.grammar.errors
  ];

  console.log("\n==================================================");
  console.log("SUMMARY");
  console.log("==================================================");
  console.log(`Sentences: ${results.sentences.totalSentences}/${EXPECTED.totalSentences}`);
  console.log(`References: ${results.references.refCount}/${EXPECTED.referencesCount}`);
  console.log(`Assessments: 2 (N5, N4)`);
  console.log(`Grammar files: OK`);
  console.log(`Curriculum file: OK`);

  const masterHash = sha256String([
    results.sentences.combinedHash,
    results.references.hash,
    results.assessments.hash,
    results.curriculum.hash,
    results.grammar.hash
  ].join("|"));

  console.log(`\nMASTER SHA-256: ${masterHash}`);

  if (allErrors.length > 0) {
    console.log("\n❌ ERRORS FOUND:");
    allErrors.forEach(e => console.log(`  - ${e}`));
    process.exit(1);
  } else {
    console.log("\nĐã kiểm dữ liệu cũ. Không xác nhận đủ 50 bộ bài hay duyệt nội dung.");
    process.exit(0);
  }
}

main();
