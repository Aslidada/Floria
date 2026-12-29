import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { SpeciesRecord } from '../types/species';
import {
  SKETCHBOOK_COMICS,
  canComparePair,
  filterComicsBySeries,
  getOriginalTabLabel,
  getSeriesCounts,
  hasColorComic,
  hasOriginalSketch,
  resolveRelatedSpecies,
} from './sketchbookComics';

const speciesJsonPath = path.resolve(process.cwd(), 'public/species.json');
const allSpecies = JSON.parse(fs.readFileSync(speciesJsonPath, 'utf-8')) as SpeciesRecord[];

test('filterComicsBySeries returns all 20 comics and all 3 individual series accurately', () => {
  assert.equal(filterComicsBySeries(SKETCHBOOK_COMICS, 'all').length, 20);
  assert.equal(filterComicsBySeries(SKETCHBOOK_COMICS, 'ridiculous-hoaxes').length, 7);
  assert.equal(filterComicsBySeries(SKETCHBOOK_COMICS, 'prehis-stupid').length, 7);
  assert.equal(filterComicsBySeries(SKETCHBOOK_COMICS, 'ice-brained-age').length, 6);
});

test('getSeriesCounts totals every series accurately', () => {
  const counts = getSeriesCounts(SKETCHBOOK_COMICS);
  assert.deepEqual(counts, {
    all: 20,
    'ridiculous-hoaxes': 7,
    'prehis-stupid': 7,
    'ice-brained-age': 6,
  });
});

test('all 20 strips across all 3 series have color comic upgrades', () => {
  const colored = SKETCHBOOK_COMICS.filter((c) => hasColorComic(c));
  assert.equal(colored.length, 20);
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

test('all 20 cropped original sketch assets exist under public/assets/comics/', () => {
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
