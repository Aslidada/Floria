import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { SpeciesRecord } from '../types/species';
import {
  ANIMATION_SPEED_OPTIONS,
  ROOT_ID,
  buildTaxonomyTree,
  computePathComparison,
  evaluateBuildPlacement,
  findNodeById,
  getAnimationTimings,
  getDepthStepSummary,
  getFirstSentence,
  getInitialExpandedIds,
  getMaxVisibleDepth,
  normalizeRankValue,
  pickBuildRound,
  pruneTreeToComparison,
} from './taxonomy';
import {
  buildOrthogonalWaypoints,
  computeStageCameraFrame,
  evaluateAnimationTimeline,
  samplePolylineAt,
} from './cameraAnimation';

const speciesJsonPath = path.resolve(process.cwd(), 'public/species.json');
const realSpecies: SpeciesRecord[] = JSON.parse(fs.readFileSync(speciesJsonPath, 'utf-8'));

function seededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('public/species.json contains ~100 valid unique animals with wide taxonomic spread', () => {
  assert.equal(realSpecies.length, 100);
  const ids = new Set(realSpecies.map((s) => s.id));
  assert.equal(ids.size, 100, 'all species IDs must be unique');

  const classes = new Set(realSpecies.map((s) => s.class));
  for (const requiredClass of [
    'Mammalia',
    'Aves',
    'Reptilia',
    'Amphibia',
    'Actinopterygii',
    'Chondrichthyes',
    'Cephalopoda',
    'Insecta',
    'Eutardigrada',
    'Demospongiae',
    'Scyphozoa',
  ]) {
    assert.ok(classes.has(requiredClass), `dataset should include class ${requiredClass}`);
  }

  for (const s of realSpecies) {
    assert.ok(s.name.length > 0);
    assert.ok(s.genus.length > 0);
    assert.ok(s.species.length > 0);
    assert.ok(s.habitat.length > 0);
    assert.ok(s.clues.length > 10);
    assert.ok(s.cousin.length > 10);
  }
});

test('missing or empty taxonomy ranks are grouped under Unclassified', () => {
  const sample: SpeciesRecord[] = [
    {
      id: 'mystery-critter',
      name: 'Mystery Critter',
      genus: 'Mysteria',
      species: 'ignota',
      kingdom: 'Animalia',
      phylum: '',
      class: '   ',
      order: '',
      family: '',
      habitat: 'Deep cave',
      clues: 'A mysterious tiny creature. It glows faintly.',
      cousin: 'Still waiting to meet its cousins!',
      imageUrl: '',
    },
  ];

  assert.equal(normalizeRankValue(''), 'Unclassified');
  const tree = buildTaxonomyTree(sample);
  const animalia = tree.children[0];
  assert.equal(animalia.label, 'Animalia');
  const phylumNode = animalia.children[0];
  assert.equal(phylumNode.label, 'Unclassified');
  assert.equal(phylumNode.children[0].label, 'Unclassified');
  assert.equal(phylumNode.children[0].children[0].children[0].children[0].label, 'Mystery Critter');
});

test('initial expanded state only opens Life', () => {
  const expanded = getInitialExpandedIds();
  assert.equal(expanded.size, 1);
  assert.ok(expanded.has(ROOT_ID));
});

test('computePathComparison expands exact two paths and produces accurate split status', () => {
  const tree = buildTaxonomyTree(realSpecies);
  const result = computePathComparison(tree, 'red-panda', 'emperor-penguin');
  assert.ok(result);
  assert.equal(result.sameSpecies, false);
  assert.equal(result.deepestSharedNode.label, 'Chordata');
  assert.equal(result.splitRankLabel, 'class');
  assert.equal(result.splitNameA, 'Mammalia');
  assert.equal(result.splitNameB, 'Aves');
  assert.ok(
    result.statusMessage.includes('Red Panda and Emperor Penguin share the path from Life down to Phylum Chordata.'),
  );
  assert.ok(result.statusMessage.includes('Their branches split at the class: Mammalia and Aves.'));
  assert.ok(result.sharedNodeIds.has('root'));
  assert.ok(result.sharedNodeIds.has('kingdom:Animalia'));
  assert.ok(result.sharedNodeIds.has('phylum:Animalia>Chordata'));
  assert.ok(result.branchANodeIds.has('species:red-panda'));
  assert.ok(result.branchBNodeIds.has('species:emperor-penguin'));
});

test('pickBuildRound picks 10 unique animals with two Classes contributing 3 animals each', () => {
  for (let seed = 1; seed <= 10; seed += 1) {
    const { roundSpecies, trayOrder } = pickBuildRound(realSpecies, seededRng(seed));
    assert.equal(roundSpecies.length, 10);
    assert.equal(trayOrder.length, 10);
    assert.equal(new Set(roundSpecies.map((s) => s.id)).size, 10);

    const countsByClass = new Map<string, number>();
    for (const s of roundSpecies) {
      countsByClass.set(s.class, (countsByClass.get(s.class) ?? 0) + 1);
    }
    const classesWithAtLeast3 = Array.from(countsByClass.values()).filter((c) => c >= 3);
    assert.ok(
      classesWithAtLeast3.length >= 2,
      `seed ${seed}: expected at least 2 classes with >=3 species, got ${JSON.stringify(Array.from(countsByClass.entries()))}`,
    );
  }
});

test('evaluateBuildPlacement confirms matching Family branch and gives gentle hint on wrong branch', () => {
  const seaOtter = realSpecies.find((s) => s.id === 'sea-otter')!;
  const giraffe = realSpecies.find((s) => s.id === 'giraffe')!;
  const miniTree = buildTaxonomyTree([seaOtter, giraffe]);

  const otterFamily = findNodeById(
    miniTree,
    'family:Animalia>Chordata>Mammalia>Carnivora>Mustelidae',
  )!;
  const giraffeFamily = findNodeById(
    miniTree,
    'family:Animalia>Chordata>Mammalia>Artiodactyla>Giraffidae',
  )!;

  const right = evaluateBuildPlacement(seaOtter, otterFamily);
  assert.equal(right.isCorrect, true);
  assert.deepEqual(right.pathBreadcrumbs, [
    'Animalia',
    'Chordata',
    'Mammalia',
    'Carnivora',
    'Mustelidae',
  ]);
  assert.equal(right.firstClueSentence, getFirstSentence(seaOtter.clues));
  assert.ok(right.glowNodeIds?.includes(ROOT_ID));

  const wrong = evaluateBuildPlacement(seaOtter, giraffeFamily);
  assert.equal(wrong.isCorrect, false);
  assert.equal(
    wrong.message,
    'Sea Otter shares the Class Mammalia with that branch, but they part ways at the order. Try a different branch.',
  );
});

test('pruneTreeToComparison keeps only direct paths of both animals and strips unrelated siblings', () => {
  const tree = buildTaxonomyTree(realSpecies);
  const comparison = computePathComparison(tree, 'red-panda', 'emperor-penguin')!;
  const pruned = pruneTreeToComparison(tree, comparison);

  // Root -> Animalia (1) -> Chordata (1) -> [Aves, Mammalia] (2)
  assert.equal(pruned.children.length, 1);
  const animalia = pruned.children[0];
  assert.equal(animalia.children.length, 1);
  assert.equal(animalia.children[0].label, 'Chordata');

  const chordata = animalia.children[0];
  const classLabels = chordata.children.map((c) => c.label).sort();
  assert.deepEqual(classLabels, ['Aves', 'Mammalia']);

  // Max visible depth for fully expanded comparison is 6 (Life -> Species)
  assert.equal(getMaxVisibleDepth(pruned, comparison.expandedNodeIds), 6);
  // Max visible depth when only Life is expanded is 1 (Life -> Animalia)
  assert.equal(getMaxVisibleDepth(tree, getInitialExpandedIds()), 1);

  assert.equal(
    getDepthStepSummary(pruned, comparison.expandedNodeIds, 2, 6),
    'Step 3 of 7 · Phylum: Chordata',
  );
  assert.equal(
    getDepthStepSummary(pruned, comparison.expandedNodeIds, 3, 6),
    'Step 4 of 7 · Class: Aves & Mammalia',
  );
  assert.equal(
    getDepthStepSummary(pruned, comparison.expandedNodeIds, 6, 6, true),
    'Step 7 of 7 · 2 Open branches ready',
  );
});

test('getAnimationTimings scales durations inversely across 0.25x to 1.25x with 30% slower pace', () => {
  assert.deepEqual([...ANIMATION_SPEED_OPTIONS], [0.25, 0.5, 0.75, 1, 1.25]);
  const slowest = getAnimationTimings(0.25);
  const half = getAnimationTimings(0.5);
  const normal = getAnimationTimings(1);
  const brisk = getAnimationTimings(1.25);

  // 0.5x is 30% slower than previous 1640ms stepMs -> 2132ms
  assert.equal(half.stepMs, 2132);
  assert.equal(slowest.stepMs, normal.stepMs * 4);
  assert.equal(half.stepMs, normal.stepMs * 2);
  assert.ok(slowest.stepMs > half.stepMs && half.stepMs > normal.stepMs && normal.stepMs > brisk.stepMs);
  assert.ok(slowest.lineDrawMs > half.lineDrawMs && half.lineDrawMs > normal.lineDrawMs && normal.lineDrawMs > brisk.lineDrawMs);
  assert.ok(slowest.zoomOutHoldMs > half.zoomOutHoldMs && half.zoomOutHoldMs > normal.zoomOutHoldMs && normal.zoomOutHoldMs > brisk.zoomOutHoldMs);
});

test('buildOrthogonalWaypoints and samplePolylineAt smoothly track dot along horizontal and vertical elbows', () => {
  const hWaypoints = buildOrthogonalWaypoints({ x: 80, y: 100 }, { x: 280, y: 200 }, 180, 'horizontal');
  assert.equal(hWaypoints.length, 4);
  const start = samplePolylineAt(hWaypoints, 0);
  const mid = samplePolylineAt(hWaypoints, 0.5);
  const end = samplePolylineAt(hWaypoints, 1);
  assert.deepEqual(start.point, { x: 80, y: 100 });
  assert.deepEqual(mid.point, { x: 180, y: 150 });
  assert.deepEqual(end.point, { x: 280, y: 200 });
  assert.ok(mid.partialPathD.startsWith('M 80.0 100.0'));

  const vWaypoints = buildOrthogonalWaypoints({ x: 100, y: 40 }, { x: 220, y: 160 }, 100, 'vertical');
  assert.equal(vWaypoints.length, 4);
  const vMid = samplePolylineAt(vWaypoints, 0.5);
  assert.deepEqual(vMid.point, { x: 160, y: 100 });
});

test('computeStageCameraFrame zooms in close for single stages and adapts cleanly for split branches', () => {
  const single = computeStageCameraFrame([{ x: 240, y: 120 }], 1100, 500);
  assert.equal(single.focusX, 240);
  assert.equal(single.focusY, 120);
  assert.ok(single.scale >= 1.5, `expected zoomed-in close scale, got ${single.scale}`);

  const wideSplit = computeStageCameraFrame(
    [
      { x: 500, y: 40 },
      { x: 500, y: 640 },
    ],
    1100,
    460,
  );
  assert.equal(wideSplit.focusY, 340);
  assert.ok(
    wideSplit.scale < single.scale && wideSplit.scale >= 0.52,
    `expected adaptive lower scale for wide split, got ${wideSplit.scale}`,
  );
});

test('evaluateAnimationTimeline progresses smoothly through intro, travel, station, zoomout, and done', () => {
  const intro = evaluateAnimationTimeline(0.2, 6);
  assert.equal(intro.stage, 'intro');
  assert.equal(intro.activeDepth, 0);
  assert.equal(intro.stationReached, true);

  const midTravel = evaluateAnimationTimeline(0.55 + 0.32, 6);
  assert.equal(midTravel.stage, 'travel');
  assert.equal(midTravel.activeDepth, 1);
  assert.equal(midTravel.stationReached, false);
  assert.ok(midTravel.travelProgress > 0.4 && midTravel.travelProgress < 0.6);

  const atStation = evaluateAnimationTimeline(0.55 + 0.8, 6);
  assert.equal(atStation.stage, 'station');
  assert.equal(atStation.activeDepth, 1);
  assert.equal(atStation.stationReached, true);
  assert.equal(atStation.travelProgress, 1);

  const zoomOut = evaluateAnimationTimeline(0.55 + 6 + 0.72 + 0.4, 6);
  assert.equal(zoomOut.stage, 'zoomout');
  assert.ok(zoomOut.zoomOutProgress > 0 && zoomOut.zoomOutProgress < 1);

  const done = evaluateAnimationTimeline(20, 6);
  assert.equal(done.stage, 'done');
});

