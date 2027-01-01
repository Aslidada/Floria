import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DISCIPLINES,
  MASTERY_CONCEPTS,
  MASTERY_QUIZ_QUESTIONS,
  PRODUCTION_CODE_PATTERNS,
  type DisciplineId,
  type DisciplineMeta,
} from './engineeringMasteryData';
import {
  computeMasteryProgress,
  computeQuizScore,
  filterMasteryConcepts,
  groupConceptsByDiscipline,
  toggleLearnedConcept,
} from './engineeringMasteryLogic';

const ROOT_DIR = process.cwd();

test('Engineering Mastery curriculum has exact 32 concepts (4 per 8 disciplines), 4 code patterns, and 12 quiz scenarios', () => {
  assert.equal(DISCIPLINES.length, 8);
  assert.equal(MASTERY_CONCEPTS.length, 32);
  assert.equal(PRODUCTION_CODE_PATTERNS.length, 4);
  assert.equal(MASTERY_QUIZ_QUESTIONS.length, 12);

  const seenConceptIds = new Set<string>();
  const countsByDiscipline = new Map<DisciplineId, number>();

  for (const concept of MASTERY_CONCEPTS) {
    assert.ok(!seenConceptIds.has(concept.id), `Duplicate concept id: ${concept.id}`);
    seenConceptIds.add(concept.id);

    countsByDiscipline.set(
      concept.disciplineId,
      (countsByDiscipline.get(concept.disciplineId) ?? 0) + 1,
    );

    assert.ok(concept.title.trim().length > 5);
    assert.ok(concept.ruleOfThumb.trim().length > 15);
    assert.ok(concept.summary.trim().length > 30);
    assert.ok(concept.inApp.trim().length > 20);
    assert.ok(concept.tradeoff.trim().length > 20);
    assert.ok(concept.nextLevelGap.trim().length > 20);
    assert.ok(concept.inspectFiles.length >= 1, `${concept.id} must list inspectFiles`);

    // Summary must remain plain English without inline repo file paths
    assert.doesNotMatch(
      concept.summary,
      /\b(src\/|scripts\/|public\/|\.tsx\b|\.ts\b)/,
      `${concept.id} summary should not contain inline file paths`,
    );

    // Every Inspect file listed must exist on disk in this repo
    for (const relPath of concept.inspectFiles) {
      const absPath = path.join(ROOT_DIR, relPath);
      assert.ok(
        fs.existsSync(absPath),
        `Concept "${concept.id}" references missing file: ${relPath}`,
      );
    }
  }

  for (const discipline of DISCIPLINES) {
    assert.equal(
      countsByDiscipline.get(discipline.id),
      4,
      `Discipline "${discipline.label}" must have exactly 4 concepts`,
    );
  }
});

test('Production code patterns and quiz scenarios are structurally valid and grounded in real repo files', () => {
  const seenPatternIds = new Set<string>();
  for (const pattern of PRODUCTION_CODE_PATTERNS) {
    assert.ok(!seenPatternIds.has(pattern.id));
    seenPatternIds.add(pattern.id);
    assert.ok(pattern.code.trim().length > 40);
    assert.ok(pattern.annotations.length >= 2);
    assert.ok(
      fs.existsSync(path.join(ROOT_DIR, pattern.filePath)),
      `Code pattern "${pattern.id}" references missing file: ${pattern.filePath}`,
    );
  }

  const seenQuizIds = new Set<string>();
  for (const q of MASTERY_QUIZ_QUESTIONS) {
    assert.ok(!seenQuizIds.has(q.id));
    seenQuizIds.add(q.id);
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4, `Quiz "${q.id}" options must be distinct`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
    assert.ok(q.why.trim().length > 30);
  }
});

test('Filtering matches discipline, text, tradeoffs, gaps, and exact filenames in Inspect footer', () => {
  const lookup = new Map<DisciplineId, DisciplineMeta>(DISCIPLINES.map((d) => [d.id, d]));

  // Discipline filter
  const securityOnly = filterMasteryConcepts(MASTERY_CONCEPTS, 'cybersecurity', '', lookup);
  assert.equal(securityOnly.length, 4);
  assert.ok(securityOnly.every((c) => c.disciplineId === 'cybersecurity'));

  // Exact filename search (Inspect strip)
  const vercelMatches = filterMasteryConcepts(MASTERY_CONCEPTS, 'all', 'vercel.json', lookup);
  assert.ok(vercelMatches.length >= 3, 'Searching vercel.json should match multiple concepts');
  assert.ok(vercelMatches.every((c) => c.inspectFiles.includes('vercel.json') || c.nextLevelGap.toLowerCase().includes('vercel')));

  // Gap keyword search
  const cspMatches = filterMasteryConcepts(MASTERY_CONCEPTS, 'all', 'Content-Security-Policy', lookup);
  assert.ok(cspMatches.some((c) => c.id === 'sec-headers-csp-media'));

  // Tradeoff keyword search
  const soft404 = filterMasteryConcepts(MASTERY_CONCEPTS, 'all', 'soft 404', lookup);
  assert.ok(soft404.some((c) => c.id === 'td-spa-routing-assets'));

  // Combined discipline + search
  const scoped = filterMasteryConcepts(MASTERY_CONCEPTS, 'performance', 'TreeCanvas.tsx', lookup);
  assert.equal(scoped.length, 1);
  assert.equal(scoped[0].id, 'perf-memo-vs-unbounded-tree');
});

test('Grouping, learned toggle, progress summary, and quiz scoring compute accurately', () => {
  let learned: string[] = [];
  learned = toggleLearnedConcept(learned, 'td-pure-logic-tests');
  learned = toggleLearnedConcept(learned, 'td-automated-data-gating');
  learned = toggleLearnedConcept(learned, 'sec-coppa-zero-pii');
  assert.equal(learned.length, 3);

  // Toggle off removes cleanly
  learned = toggleLearnedConcept(learned, 'td-automated-data-gating');
  assert.equal(learned.length, 2);

  const progress = computeMasteryProgress(learned, MASTERY_CONCEPTS, DISCIPLINES);
  assert.equal(progress.learnedCount, 2);
  assert.equal(progress.totalCount, 32);
  assert.equal(progress.percent, Math.round((2 / 32) * 100));
  assert.equal(progress.byDiscipline['testing-deployment'].learned, 1);
  assert.equal(progress.byDiscipline['cybersecurity'].learned, 1);

  const groups = groupConceptsByDiscipline(MASTERY_CONCEPTS, MASTERY_CONCEPTS, DISCIPLINES, learned);
  assert.equal(groups.length, 8);
  assert.equal(groups[0].discipline.id, 'testing-deployment');
  assert.equal(groups[0].learnedCount, 1);
  assert.equal(groups[0].totalCount, 4);

  // Quiz score calculation
  const answers: Record<string, number> = {
    [MASTERY_QUIZ_QUESTIONS[0].id]: MASTERY_QUIZ_QUESTIONS[0].correctIndex,
    [MASTERY_QUIZ_QUESTIONS[1].id]: (MASTERY_QUIZ_QUESTIONS[1].correctIndex + 1) % 4,
    [MASTERY_QUIZ_QUESTIONS[2].id]: MASTERY_QUIZ_QUESTIONS[2].correctIndex,
  };
  const score = computeQuizScore(answers, MASTERY_QUIZ_QUESTIONS);
  assert.equal(score.answeredCount, 3);
  assert.equal(score.correctCount, 2);
  assert.equal(score.totalCount, 12);
  assert.equal(score.percent, Math.round((2 / 12) * 100));
});
