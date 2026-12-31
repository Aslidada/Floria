import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { SpeciesRecord } from '../types/species';
import {
  createEmptyPassportState,
  evaluatePassportProgress,
  getNewlyUnlockedBadges,
  recordBuildRoundCompleted,
  recordCommonAncestorsUsed,
  recordComparedPair,
  recordDiscoveredSpecies,
  recordExploredEra,
} from './passport';
import { ANIMAL_AUDIO_BY_ID, getAnimalAudio } from '../data/animalAudio';

const speciesPath = path.resolve(process.cwd(), 'public', 'species.json');
const ALL_SPECIES = JSON.parse(fs.readFileSync(speciesPath, 'utf-8')) as SpeciesRecord[];

test('Field Passport records stamps, deduplicates pairs, and unlocks all 8 detective badges', () => {
  let state = createEmptyPassportState();

  // Initial empty state
  const emptyProgress = evaluatePassportProgress(state, ALL_SPECIES);
  assert.equal(emptyProgress.discoveredCount, 0);
  assert.equal(emptyProgress.unlockedBadgeCount, 0);
  assert.equal(emptyProgress.badges.length, 8);
  assert.equal(emptyProgress.phyla.length, 8);

  // 1. Stamp first animal -> unlocks First Field Stamp
  const prev1 = state;
  state = recordDiscoveredSpecies(state, 'african-lion');
  const newly1 = getNewlyUnlockedBadges(prev1, state, ALL_SPECIES);
  assert.ok(newly1.some((b) => b.id === 'first-stamp'));

  // Re-stamping same species doesn't duplicate count
  state = recordDiscoveredSpecies(state, 'african-lion');
  assert.equal(state.discoveredSpeciesIds.length, 1);

  // 2. Compare Penguin + Saltwater Crocodile, then stamp a 2nd bird -> unlocks Living Dinosaur Spotter
  state = recordComparedPair(state, 'emperor-penguin', 'saltwater-crocodile');
  const prev2 = state;
  state = recordDiscoveredSpecies(state, 'bald-eagle');
  const newly2 = getNewlyUnlockedBadges(prev2, state, ALL_SPECIES);
  assert.ok(
    newly2.some((b) => b.id === 'living-dinosaur'),
    'Discovering 2 birds and 1 crocodilian should unlock Living Dinosaur Spotter',
  );

  // Comparing same pair in reverse order deduplicates
  state = recordComparedPair(state, 'saltwater-crocodile', 'emperor-penguin');
  assert.equal(state.comparedPairs.length, 1);

  // 3. Compare Humpback Whale + Hippopotamus -> unlocks Whale-Hippo Detective
  const prev3 = state;
  state = recordComparedPair(state, 'humpback-whale', 'hippopotamus');
  const newly3 = getNewlyUnlockedBadges(prev3, state, ALL_SPECIES);
  assert.ok(
    newly3.some((b) => b.id === 'whale-hippo-detective'),
    'Comparing a whale with a hippo should unlock Whale-Hippo Detective',
  );

  // 4. Third pair -> unlocks Cousin Sleuth
  const prev4 = state;
  state = recordComparedPair(state, 'african-lion', 'gray-wolf');
  const newly4 = getNewlyUnlockedBadges(prev4, state, ALL_SPECIES);
  assert.ok(newly4.some((b) => b.id === 'cousin-sleuth'));

  // 5. Common ancestors toggle (with >= 4 animals already stamped) -> unlocks Ancestor Tracker
  const prev5 = state;
  state = recordCommonAncestorsUsed(state);
  assert.ok(getNewlyUnlockedBadges(prev5, state, ALL_SPECIES).some((b) => b.id === 'ancestor-tracker'));

  // 6. Explore 3 ancient eras -> unlocks Deep Time Traveler (0 MYA ignored)
  state = recordExploredEra(state, 0);
  assert.equal(state.exploredEras.length, 0);
  state = recordExploredEra(state, 150);
  state = recordExploredEra(state, 360);
  const prev6 = state;
  state = recordExploredEra(state, 540);
  assert.ok(
    getNewlyUnlockedBadges(prev6, state, ALL_SPECIES).some((b) => b.id === 'deep-time-traveler'),
  );

  // 7. Complete a Build Game round -> unlocks Branch Builder
  const prev7 = state;
  state = recordBuildRoundCompleted(state);
  assert.ok(getNewlyUnlockedBadges(prev7, state, ALL_SPECIES).some((b) => b.id === 'branch-builder'));

  // 8. Stamp one animal from every phylum -> unlocks All 8 Phyla Explorer
  const byPhylum = new Map<string, SpeciesRecord>();
  for (const sp of ALL_SPECIES) {
    if (!byPhylum.has(sp.phylum)) byPhylum.set(sp.phylum, sp);
  }
  const prev8 = state;
  for (const sp of byPhylum.values()) {
    state = recordDiscoveredSpecies(state, sp.id);
  }
  assert.ok(getNewlyUnlockedBadges(prev8, state, ALL_SPECIES).some((b) => b.id === 'all-eight-phyla'));

  const finalProgress = evaluatePassportProgress(state, ALL_SPECIES);
  assert.equal(finalProgress.phylaDiscoveredCount, 8);
  assert.equal(finalProgress.unlockedBadgeCount, 8);
});

test('Curated animal calls all match valid species IDs and approved open licenses', () => {
  const validIds = new Set(ALL_SPECIES.map((s) => s.id));
  const keys = Object.keys(ANIMAL_AUDIO_BY_ID);
  assert.ok(keys.length >= 25, `Expected at least 25 curated wildlife calls, found ${keys.length}`);

  for (const id of keys) {
    assert.ok(validIds.has(id), `Audio entry "${id}" must exist in species.json`);
    const record = getAnimalAudio(id);
    assert.ok(record);
    assert.ok(record.audioUrl.startsWith('https://'), `${id} audioUrl must be https`);
    assert.ok(record.audioCredit.trim().length > 0, `${id} must have audioCredit`);
    assert.match(record.audioLicense, /^(CC0|CC BY|CC BY-SA)/i, `${id} must use an open license`);
    assert.doesNotMatch(record.audioLicense, /(NC|ND)/i, `${id} must not be non-commercial or no-derivatives`);
  }

  assert.equal(getAnimalAudio('nonexistent-creature'), null);
});
