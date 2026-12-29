import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { SpeciesRecord } from '../types/species';
import { buildTaxonomyTree } from './taxonomy';
import {
  computeTimeMachineHighlight,
  computeTrueSizeScale,
  estimateDivergenceAge,
  getSpeciesEngineeringProfile,
  SURPRISING_COUSIN_PAIRS,
  TIME_MACHINE_STOPS,
} from './scienceEngine';

const speciesJsonPath = path.resolve(process.cwd(), 'public/species.json');
const realSpecies: SpeciesRecord[] = JSON.parse(fs.readFileSync(speciesJsonPath, 'utf-8'));
const byId = new Map(realSpecies.map((s) => [s.id, s]));

test('all 300 species produce complete, valid engineering profiles and size comparisons', () => {
  for (const sp of realSpecies) {
    const profile = getSpeciesEngineeringProfile(sp);
    assert.ok(profile.skeleton.length > 5, `missing skeleton for ${sp.name}`);
    assert.ok(profile.covering.length > 5, `missing covering for ${sp.name}`);
    assert.ok(profile.superpowerSense.length > 10, `missing superpower for ${sp.name}`);
    assert.ok(profile.lengthMeters > 0, `invalid size for ${sp.name}`);
    assert.ok(profile.sizeLabel.length > 0, `missing sizeLabel for ${sp.name}`);
    assert.ok(profile.kidComparison.length > 5, `missing kidComparison for ${sp.name}`);
    assert.ok(profile.originMya >= 40 && profile.originMya <= 650, `originMya out of bounds for ${sp.name}`);
  }
});

test('SURPRISING_COUSIN_PAIRS all reference valid species IDs in species.json', () => {
  assert.ok(SURPRISING_COUSIN_PAIRS.length >= 4);
  for (const pair of SURPRISING_COUSIN_PAIRS) {
    assert.ok(byId.has(pair.firstId), `missing firstId ${pair.firstId}`);
    assert.ok(byId.has(pair.secondId), `missing secondId ${pair.secondId}`);
  }
});

test('estimateDivergenceAge is symmetric and captures real evolutionary twists accurately', () => {
  const hippo = byId.get('hippopotamus')!;
  const orca = byId.get('orca')!;
  const rhino = byId.get('black-rhinoceros')!;
  const croc = byId.get('saltwater-crocodile')!;
  const penguin = byId.get('emperor-penguin')!;
  const komodo = byId.get('komodo-dragon')!;
  const hyrax = byId.get('rock-hyrax')!;
  const elephant = byId.get('african-bush-elephant')!;
  const capybara = byId.get('capybara')!;
  const spider = byId.get('peacock-jumping-spider')!;
  const worm = byId.get('christmas-tree-worm')!;

  // Symmetry check
  assert.equal(estimateDivergenceAge(hippo, orca).mya, estimateDivergenceAge(orca, hippo).mya);

  // Hippo + Orca (~55 MYA) is closer than Hippo + Rhino (~90 MYA)
  assert.ok(estimateDivergenceAge(hippo, orca).mya < estimateDivergenceAge(hippo, rhino).mya);

  // Crocodile + Penguin (~245 MYA Archosaurs) is closer than Crocodile + Komodo Dragon (~255 MYA)
  assert.ok(estimateDivergenceAge(croc, penguin).mya < estimateDivergenceAge(croc, komodo).mya);

  // Rock Hyrax + African Elephant (~64 MYA Afrotheria) is closer than Rock Hyrax + Capybara (~90 MYA)
  assert.ok(estimateDivergenceAge(hyrax, elephant).mya < estimateDivergenceAge(hyrax, capybara).mya);

  // Cross-phylum Spider + Worm (~580 MYA) is much older than any vertebrate pair
  assert.ok(estimateDivergenceAge(spider, worm).mya > estimateDivergenceAge(croc, penguin).mya);
});

test('computeTimeMachineHighlight shrinks surviving lineages monotonically back to Ancient Cambrian Seas', () => {
  const tree = buildTaxonomyTree(realSpecies);
  assert.equal(computeTimeMachineHighlight(tree, 0), null);

  let prevCount = realSpecies.length;
  for (const stop of TIME_MACHINE_STOPS) {
    if (stop.mya === 0) continue;
    const res = computeTimeMachineHighlight(tree, stop.mya);
    assert.ok(res, `expected highlight for ${stop.mya} MYA`);
    assert.ok(
      res.survivingCount <= prevCount,
      `expected monotonic shrink at ${stop.mya} MYA (${res.survivingCount} <= ${prevCount})`,
    );
    assert.ok(res.survivingCount >= 10, `expected ancient survivors at ${stop.mya} MYA, got ${res.survivingCount}`);
    prevCount = res.survivingCount;
  }

  // At 540 MYA (Cambrian Seas), sponges and nautilus survive while whales and penguins do not
  const cambrian = computeTimeMachineHighlight(tree, 540)!;
  assert.ok(cambrian.survivingSpeciesIds.has('chambered-nautilus'));
  assert.ok(cambrian.survivingSpeciesIds.has('tardigrade'));
  assert.equal(cambrian.survivingSpeciesIds.has('orca'), false);
  assert.equal(cambrian.survivingSpeciesIds.has('emperor-penguin'), false);

  // At 150 MYA (Age of Dinosaurs), sharks, tuatara, crocodiles, and platypus survive
  const dino = computeTimeMachineHighlight(tree, 150)!;
  assert.ok(dino.survivingSpeciesIds.has('great-white-shark'));
  assert.ok(dino.survivingSpeciesIds.has('tuatara'));
  assert.ok(dino.survivingSpeciesIds.has('saltwater-crocodile'));
  assert.ok(dino.survivingSpeciesIds.has('platypus'));
  assert.equal(dino.survivingSpeciesIds.has('orca'), false);
});

test('computeTrueSizeScale uses true linear proportions, calibrated ruler ticks, and everyday references', () => {
  const orca = byId.get('orca')!;
  const hippo = byId.get('hippopotamus')!;
  const whale = byId.get('blue-whale')!;
  const tardigrade = byId.get('tardigrade')!;

  const orcaHippo = computeTrueSizeScale(orca, hippo);
  // True linear ratio: Orca (8 m) must be exactly 2x Hippo (4 m) on the bar
  assert.equal(Math.round((orcaHippo.pctA / orcaHippo.pctB) * 10) / 10, 2);
  assert.match(orcaHippo.ratioHeadline, /2× longer/);
  assert.ok(orcaHippo.ticks.length >= 4);
  assert.equal(orcaHippo.ticks[0].label, '0');
  assert.ok(orcaHippo.reference && orcaHippo.reference.meters > 0);

  // Extreme scale gap flags tiny animal cleanly without breaking linear ruler
  const extreme = computeTrueSizeScale(whale, tardigrade);
  assert.equal(extreme.isTinyA, false);
  assert.equal(extreme.isTinyB, true);
  assert.match(extreme.ratioHeadline, /longer than/);

  // Confirm no 9-year-old wording remains in everyday descriptions
  for (const sp of realSpecies) {
    const profile = getSpeciesEngineeringProfile(sp);
    assert.ok(!/9-year-old/i.test(profile.kidComparison), `unexpected 9-year-old copy on ${sp.name}`);
  }
});
