import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  TEACH_ME_CHAPTERS,
  computeTeachMeProgress,
  findChapterIdForLocation,
  isQuizChoiceCorrect,
  stepChapterIndex,
} from './teachMeCurriculum';

test('TEACH_ME_CHAPTERS defines all 6 walkthrough chapters with valid quizzes and unique IDs', () => {
  assert.equal(TEACH_ME_CHAPTERS.length, 6);
  const ids = new Set(TEACH_ME_CHAPTERS.map((c) => c.id));
  assert.equal(ids.size, 6);

  for (const chapter of TEACH_ME_CHAPTERS) {
    assert.ok(chapter.title.length > 5);
    assert.ok(chapter.concepts.length >= 3, `Expected >= 3 concepts in ${chapter.id}`);
    assert.ok(chapter.flowSteps.length >= 3, `Expected >= 3 flow steps in ${chapter.id}`);
    assert.equal(chapter.quiz.options.length, 3);
    assert.equal(isQuizChoiceCorrect(chapter, chapter.quiz.correctIndex), true);
    assert.equal(isQuizChoiceCorrect(chapter, (chapter.quiz.correctIndex + 1) % 3), false);
  }
});

test('every concrete keyFile path listed in TEACH_ME_CHAPTERS exists in the workspace', () => {
  for (const chapter of TEACH_ME_CHAPTERS) {
    for (const file of chapter.keyFiles) {
      if (file.path.includes('*')) continue;
      const diskPath = path.resolve(process.cwd(), file.path);
      assert.equal(
        fs.existsSync(diskPath),
        true,
        `Referenced Teach Me file does not exist: ${file.path}`,
      );
    }
  }
});

test('stepChapterIndex wraps cleanly forward and backward', () => {
  assert.equal(stepChapterIndex(0, 1, 6), 1);
  assert.equal(stepChapterIndex(5, 1, 6), 0);
  assert.equal(stepChapterIndex(0, -1, 6), 5);
  assert.equal(stepChapterIndex(2, -1, 6), 1);
  assert.equal(stepChapterIndex(0, 1, 0), 0);
});

test('computeTeachMeProgress deduplicates and ignores unknown IDs', () => {
  assert.deepEqual(computeTeachMeProgress([], TEACH_ME_CHAPTERS), {
    completed: 0,
    total: 6,
    percent: 0,
  });
  assert.deepEqual(
    computeTeachMeProgress(
      ['architecture', 'architecture', 'unknown-id', 'tree-of-life', 'sketchbook-comics'],
      TEACH_ME_CHAPTERS,
    ),
    {
      completed: 3,
      total: 6,
      percent: 50,
    },
  );
});

test('findChapterIdForLocation matches the active app route cleanly', () => {
  assert.equal(findChapterIdForLocation('/', ''), 'architecture');
  assert.equal(findChapterIdForLocation('/animals', ''), 'data-assets');
  assert.equal(findChapterIdForLocation('/animals/orca', ''), 'data-assets');
  assert.equal(findChapterIdForLocation('/tree', ''), 'tree-of-life');
  assert.equal(findChapterIdForLocation('/tree', '?mode=build'), 'testing-verification');
  assert.equal(findChapterIdForLocation('/lab', ''), 'discovery-lab');
  assert.equal(findChapterIdForLocation('/lab', '?tab=comics'), 'sketchbook-comics');
});
