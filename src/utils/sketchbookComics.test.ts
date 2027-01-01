import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { SpeciesRecord } from '../types/species';
import {
  COMIC_BOOKS_META,
  SKETCHBOOK_COMICS,
  canComparePair,
  clampGalleryIndex,
  filterComics,
  filterComicsBySeries,
  getBookCounts,
  getOriginalTabLabel,
  getSeriesCounts,
  hasColorComic,
  hasOriginalSketch,
  matchesComicSearch,
  pickRandomComicStrip,
  resolveRelatedSpecies,
  shouldHandleGalleryArrowKey,
  stepGalleryIndex,
} from './sketchbookComics';

const speciesJsonPath = path.resolve(process.cwd(), 'public/species.json');
const allSpecies = JSON.parse(fs.readFileSync(speciesJsonPath, 'utf-8')) as SpeciesRecord[];

test('filterComicsBySeries returns all 34 comics and all 5 individual series accurately', () => {
  assert.equal(filterComicsBySeries(SKETCHBOOK_COMICS, 'all').length, 34);
  assert.equal(filterComicsBySeries(SKETCHBOOK_COMICS, 'ridiculous-hoaxes').length, 7);
  assert.equal(filterComicsBySeries(SKETCHBOOK_COMICS, 'ridiculous-hoaxes-2').length, 7);
  assert.equal(filterComicsBySeries(SKETCHBOOK_COMICS, 'prehis-stupid').length, 7);
  assert.equal(filterComicsBySeries(SKETCHBOOK_COMICS, 'ice-brained-age').length, 6);
  assert.equal(filterComicsBySeries(SKETCHBOOK_COMICS, 'prehis-stupids-sky').length, 7);
});

test('getSeriesCounts totals every series accurately', () => {
  const counts = getSeriesCounts(SKETCHBOOK_COMICS);
  assert.deepEqual(counts, {
    all: 34,
    'ridiculous-hoaxes': 7,
    'ridiculous-hoaxes-2': 7,
    'prehis-stupid': 7,
    'ice-brained-age': 6,
    'prehis-stupids-sky': 7,
  });
});

test('getBookCounts and filterComics organize the 2 books and 5 chapters accurately', () => {
  assert.equal(COMIC_BOOKS_META.length, 3);
  assert.deepEqual(getBookCounts(SKETCHBOOK_COMICS), {
    all: 34,
    'ridiculous-hoaxes-book': 14,
    'prehis-stupid-book': 20,
  });

  assert.equal(filterComics(SKETCHBOOK_COMICS, { bookId: 'all' }).length, 34);
  assert.equal(filterComics(SKETCHBOOK_COMICS, { bookId: 'ridiculous-hoaxes-book' }).length, 14);
  assert.equal(
    filterComics(SKETCHBOOK_COMICS, {
      bookId: 'ridiculous-hoaxes-book',
      chapterId: 'ridiculous-hoaxes-2',
    }).length,
    7,
  );
  assert.equal(filterComics(SKETCHBOOK_COMICS, { bookId: 'prehis-stupid-book' }).length, 20);
  assert.equal(
    filterComics(SKETCHBOOK_COMICS, {
      bookId: 'prehis-stupid-book',
      chapterId: 'prehis-stupids-sky',
    }).length,
    7,
  );
  // Ignores chapter ID that does not belong to the active book
  assert.equal(
    filterComics(SKETCHBOOK_COMICS, {
      bookId: 'ridiculous-hoaxes-book',
      chapterId: 'prehis-stupids-sky',
    }).length,
    14,
  );
});

test('filterComics and matchesComicSearch find strips by title, pun, species, and multi-word queries', () => {
  const coinMatches = filterComics(SKETCHBOOK_COMICS, { bookId: 'all', query: 'coin' });
  assert.deepEqual(
    coinMatches.map((c) => c.id),
    ['crack-en', 'nickel-tosaurus', 'dime-orphodon'],
  );

  const shugMatches = filterComics(SKETCHBOOK_COMICS, {
    bookId: 'ridiculous-hoaxes-book',
    query: 'shug monkey',
  });
  assert.deepEqual(
    shugMatches.map((c) => c.id),
    ['shaggy-monkey'],
  );

  const meatballMatches = filterComics(SKETCHBOOK_COMICS, {
    bookId: 'all',
    query: 'spaghetti',
  });
  assert.deepEqual(
    meatballMatches.map((c) => c.id),
    ['meatball-tree'],
  );

  assert.equal(matchesComicSearch(SKETCHBOOK_COMICS[0], '   '), true);
  assert.equal(
    filterComics(SKETCHBOOK_COMICS, { bookId: 'prehis-stupid-book', query: 'shug monkey' }).length,
    0,
  );
});

test('all 34 strips across all 5 series have color comic upgrades', () => {
  const colored = SKETCHBOOK_COMICS.filter((c) => hasColorComic(c));
  assert.equal(colored.length, 34);
  assert.equal(
    SKETCHBOOK_COMICS.every((c) => hasColorComic(c)),
    true,
  );
});

test('getOriginalTabLabel switches between Original Sketch and Original Idea cleanly', () => {
  assert.equal(
    getOriginalTabLabel({ originalSketchUrl: '/assets/comics/jersey-devil.jpg' }),
    'Original Sketch',
  );
  assert.equal(getOriginalTabLabel({ originalSketchUrl: undefined }), 'Original Idea');
  assert.equal(getOriginalTabLabel({ originalSketchUrl: '   ' }), 'Original Idea');

  for (const entry of SKETCHBOOK_COMICS) {
    assert.equal(hasOriginalSketch(entry), true, `Missing original sketch URL on ${entry.id}`);
    assert.ok(entry.originalIdeaSummary.trim().length > 20);
  }
});

test('every sketchbook comic links to real species present in public/species.json', () => {
  for (const comic of SKETCHBOOK_COMICS) {
    const resolved = resolveRelatedSpecies(comic, allSpecies);
    assert.equal(
      resolved.length,
      comic.factCheck.relatedSpeciesIds.length,
      `Missing species IDs for comic ${comic.id}: expected ${comic.factCheck.relatedSpeciesIds.join(', ')}`,
    );
    assert.equal(
      canComparePair(comic.factCheck.comparePair, allSpecies),
      true,
      `Invalid compare pair for comic ${comic.id}`,
    );
  }
});

test('all 34 cropped original sketch assets exist under public/assets/comics/', () => {
  for (const comic of SKETCHBOOK_COMICS) {
    assert.ok(comic.originalSketchUrl, `Expected sketch path for ${comic.id}`);
    const diskPath = path.resolve(
      process.cwd(),
      'public',
      comic.originalSketchUrl.replace(/^\//, ''),
    );
    assert.equal(fs.existsSync(diskPath), true, `Missing original sketch image at ${diskPath}`);
  }
});

test('stepGalleryIndex and clampGalleryIndex navigate and wrap around cleanly', () => {
  assert.equal(clampGalleryIndex(-5, 20), 0);
  assert.equal(clampGalleryIndex(25, 20), 19);
  assert.equal(clampGalleryIndex(4, 0), 0);

  assert.equal(stepGalleryIndex(0, 1, 20), 1);
  assert.equal(stepGalleryIndex(19, 1, 20), 0);
  assert.equal(stepGalleryIndex(0, -1, 20), 19);
  assert.equal(stepGalleryIndex(5, -1, 7), 4);
  assert.equal(stepGalleryIndex(0, 1, 0), 0);
});

test('shouldHandleGalleryArrowKey ignores form inputs and editable fields', () => {
  assert.equal(shouldHandleGalleryArrowKey(null), true);
  assert.equal(shouldHandleGalleryArrowKey({ tagName: 'BUTTON' }), true);
  assert.equal(shouldHandleGalleryArrowKey({ tagName: 'BODY' }), true);
  assert.equal(shouldHandleGalleryArrowKey({ tagName: 'INPUT' }), false);
  assert.equal(shouldHandleGalleryArrowKey({ tagName: 'textarea' }), false);
  assert.equal(shouldHandleGalleryArrowKey({ tagName: 'SELECT' }), false);
  assert.equal(shouldHandleGalleryArrowKey({ tagName: 'DIV', isContentEditable: true }), false);
});

test('pickRandomComicStrip picks from all 34 eligible strips and avoids repeating the current strip', () => {
  const first = pickRandomComicStrip(SKETCHBOOK_COMICS, undefined, () => 0);
  assert.equal(first?.id, SKETCHBOOK_COMICS[0].id);

  const last = pickRandomComicStrip(SKETCHBOOK_COMICS, undefined, () => 0.9999);
  assert.equal(last?.id, SKETCHBOOK_COMICS[SKETCHBOOK_COMICS.length - 1].id);

  // Excluding first strip should never return first strip even when rng returns 0
  const next = pickRandomComicStrip(SKETCHBOOK_COMICS, SKETCHBOOK_COMICS[0].id, () => 0);
  assert.notEqual(next?.id, SKETCHBOOK_COMICS[0].id);
  assert.equal(next?.id, SKETCHBOOK_COMICS[1].id);

  // Empty array returns null cleanly
  assert.equal(pickRandomComicStrip([]), null);
});
