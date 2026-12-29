import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { SpeciesRecord } from '../types/species';
import {
  SURPRISING_COUSIN_ROWS,
  buildAnimalLadder,
  filterFieldGuideSpecies,
  getFilterOptions,
  getRelatedSpecies,
  getSpeciesBySlug,
  pickDiverseFeatured,
  pickRandomSpotlight,
} from './fieldGuide';

const speciesPath = path.resolve(process.cwd(), 'public/species.json');
const allSpecies: SpeciesRecord[] = JSON.parse(fs.readFileSync(speciesPath, 'utf-8'));

function seededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('SURPRISING_COUSIN_ROWS reference real species IDs in public/species.json', () => {
  assert.equal(SURPRISING_COUSIN_ROWS.length, 4);
  for (const row of SURPRISING_COUSIN_ROWS) {
    assert.ok(getSpeciesBySlug(allSpecies, row.subjectId), `missing subject ${row.subjectId}`);
    assert.ok(getSpeciesBySlug(allSpecies, row.closerId), `missing closer ${row.closerId}`);
  }
});

test('pickRandomSpotlight avoids repeating excluded animal and always returns a species', () => {
  const first = pickRandomSpotlight(allSpecies, undefined, seededRng(11));
  assert.ok(first);
  const second = pickRandomSpotlight(allSpecies, first.id, seededRng(11));
  assert.ok(second);
  assert.notEqual(second.id, first.id);
});

test('pickDiverseFeatured selects 4 unique species from 4 distinct classes', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const featured = pickDiverseFeatured(allSpecies, 4, ['red-panda'], seededRng(seed));
    assert.equal(featured.length, 4);
    assert.equal(new Set(featured.map((s) => s.id)).size, 4);
    assert.equal(
      new Set(featured.map((s) => s.class)).size,
      4,
      `seed ${seed} should draw from 4 distinct classes`,
    );
    assert.equal(featured.some((s) => s.id === 'red-panda'), false);
  }
});

test('buildAnimalLadder produces 7 monotonically narrowing rungs for every animal', () => {
  for (const sp of allSpecies.slice(0, 40)) {
    const rungs = buildAnimalLadder(sp, allSpecies);
    assert.equal(rungs.length, 7);
    assert.equal(rungs[0].rank, 'kingdom');
    assert.equal(rungs[6].rank, 'species');
    assert.equal(rungs[5].italic, true);
    assert.equal(rungs[6].italic, true);
    assert.equal(rungs[6].remainingCount, 1);
    for (let i = 1; i < rungs.length; i++) {
      assert.ok(
        rungs[i].remainingCount <= rungs[i - 1].remainingCount,
        `${sp.name}: rung ${rungs[i].rank} count should not exceed ${rungs[i - 1].rank}`,
      );
    }
  }
});

test('filterFieldGuideSpecies and getFilterOptions filter accurately by query, class, and order', () => {
  const allOpts = getFilterOptions(allSpecies, '');
  assert.ok(allOpts.classes.includes('Mammalia'));
  assert.ok(allOpts.classes.includes('Aves'));
  assert.ok(allOpts.orders.length > 20);

  const birdOpts = getFilterOptions(allSpecies, 'Aves');
  assert.ok(birdOpts.orders.includes('Sphenisciformes'));
  assert.equal(birdOpts.orders.includes('Carnivora'), false);

  const penguins = filterFieldGuideSpecies(allSpecies, {
    q: 'penguin',
    className: 'Aves',
    orderName: 'Sphenisciformes',
  });
  assert.ok(penguins.length >= 2);
  assert.ok(penguins.every((s) => s.class === 'Aves' && s.order === 'Sphenisciformes'));

  const empty = filterFieldGuideSpecies(allSpecies, {
    q: 'unicorn-dragon-999',
    className: '',
    orderName: '',
  });
  assert.equal(empty.length, 0);
});

test('getRelatedSpecies prioritizes closest taxonomic relatives and excludes self', () => {
  const orca = getSpeciesBySlug(allSpecies, 'orca')!;
  const related = getRelatedSpecies(orca, allSpecies, 4);
  assert.equal(related.length, 4);
  assert.equal(related.some((s) => s.id === orca.id), false);
  assert.ok(related.some((s) => s.order === orca.order));
});
