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
  getAutoExpandedIdsOnToggle,
  getDefaultExploreExpandedIds,
  getDepthStepSummary,
  getFirstSentence,
  getInitialExpandedIds,
  getMaxVisibleDepth,
  getSpeciesPathLadder,
  normalizeRankValue,
  pickBuildRound,
  pruneTreeToComparison,
} from './taxonomy';
import {
  EVOLUTIONARY_CLADES,
  formatExploreCount,
  getTaxonMeta,
} from '../data/taxonomyRegistry';
import {
  buildOrthogonalWaypoints,
  computeStageCameraFrame,
  evaluateAnimationTimeline,
  samplePolylineAt,
} from './cameraAnimation';
import {
  buildStageCatalogMap,
  resolveActiveStagePresentation,
  resolveStageVisual,
} from './stageCatalog';
import type { StageCatalogFile } from './stageCatalog';
import {
  computeTraitHighlight,
  getMysteryClueForAnimal,
  TRAIT_LENSES,
} from './traitExplorer';
import { pickSpeciesArchetype } from '../components/SpeciesSvgFallback';

const speciesJsonPath = path.resolve(process.cwd(), 'public/species.json');
const realSpecies: SpeciesRecord[] = JSON.parse(fs.readFileSync(speciesJsonPath, 'utf-8'));

const stageCatalogPath = path.resolve(process.cwd(), 'public/stage-catalog.json');
const realStageCatalogFile: StageCatalogFile = JSON.parse(
  fs.readFileSync(stageCatalogPath, 'utf-8'),
);
const realStageCatalog = buildStageCatalogMap(realStageCatalogFile.stages);

function seededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('public/species.json contains 355 valid unique animals with wide taxonomic spread', () => {
  assert.equal(realSpecies.length, 355);
  const ids = new Set(realSpecies.map((s) => s.id));
  assert.equal(ids.size, 355, 'all species IDs must be unique');
  const names = new Set(realSpecies.map((s) => s.name.toLowerCase()));
  assert.equal(names.size, 355, 'all species names must be unique');

  const phyla = new Set(realSpecies.map((s) => s.phylum));
  assert.ok(phyla.has('Annelida'), 'dataset should include Phylum Annelida');
  assert.equal(phyla.size, 8, 'dataset should span 8 distinct phyla');

  const classes = new Set(realSpecies.map((s) => s.class));
  for (const requiredClass of [
    'Mammalia',
    'Aves',
    'Reptilia',
    'Amphibia',
    'Actinopterygii',
    'Chondrichthyes',
    'Cephalopoda',
    'Gastropoda',
    'Bivalvia',
    'Insecta',
    'Arachnida',
    'Malacostraca',
    'Chilopoda',
    'Merostomata',
    'Anthozoa',
    'Echinoidea',
    'Asteroidea',
    'Polychaeta',
    'Clitellata',
    'Eutardigrada',
    'Demospongiae',
    'Scyphozoa',
    'Hydrozoa',
  ]) {
    assert.ok(classes.has(requiredClass), `dataset should include class ${requiredClass}`);
  }

  const openLicensePattern =
    /^(Public Domain|CC0 \(Public Domain\)|CC BY(?:-SA)?\s*[0-9.]+|Original App Illustration)/i;
  for (const s of realSpecies) {
    assert.ok(s.name.length > 0);
    assert.ok(s.genus.length > 0);
    assert.ok(s.species.length > 0);
    assert.ok(s.habitat.length > 0);
    assert.ok(s.clues.length > 10);
    assert.ok(s.cousin.length > 10);
    const isRemoteHttps = s.imageUrl.startsWith('https://');
    const isVerifiedLocalAsset =
      s.imageUrl.startsWith('/assets/species/') &&
      fs.existsSync(path.resolve(process.cwd(), 'public', s.imageUrl.slice(1)));
    assert.ok(
      isRemoteHttps || isVerifiedLocalAsset,
      `expected https imageUrl or existing local /assets/species/ file for ${s.name}, got "${s.imageUrl}"`,
    );
    assert.ok(
      s.photoCredit && s.photoCredit.trim().length > 0,
      `expected photoCredit for ${s.name}`,
    );
    assert.ok(
      s.photoLicense && openLicensePattern.test(s.photoLicense),
      `expected open-licensed photoLicense for ${s.name}, got "${s.photoLicense}"`,
    );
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
  assert.equal(animalia.commonName, 'Animal Kingdom');
  const phylumNode = animalia.children[0];
  assert.equal(phylumNode.label, 'Unclassified');
  // Phylum -> Class -> Order -> Family -> Genus (Mysteria) -> Species (Mystery Critter)
  const genusNode = phylumNode.children[0].children[0].children[0].children[0];
  assert.equal(genusNode.rank, 'genus');
  assert.equal(genusNode.label, 'Mysteria');
  assert.equal(genusNode.children[0].label, 'Mystery Critter');
});

test('initial expanded state only opens Life, and default explore opens Animal Kingdom', () => {
  const expanded = getInitialExpandedIds();
  assert.equal(expanded.size, 1);
  assert.ok(expanded.has(ROOT_ID));

  const tree = buildTaxonomyTree(realSpecies);
  const defaultExplore = getDefaultExploreExpandedIds(tree);
  assert.equal(defaultExplore.size, 2);
  assert.ok(defaultExplore.has(ROOT_ID));
  assert.ok(defaultExplore.has('kingdom:Animalia'));
});

test('computePathComparison expands exact two paths with Genus level and friendly common names', () => {
  const tree = buildTaxonomyTree(realSpecies);
  const result = computePathComparison(tree, 'red-panda', 'emperor-penguin');
  assert.ok(result);
  assert.equal(result.sameSpecies, false);
  assert.equal(result.deepestSharedNode.label, 'Chordata');
  assert.equal(result.splitRankLabel, 'class');
  assert.equal(result.splitNameA, 'Mammalia');
  assert.equal(result.splitNameB, 'Aves');
  assert.ok(
    result.statusMessage.includes(
      'Red Panda and Emperor Penguin share the path from Life down to Phylum Chordata (Spine-Rod Animals).',
    ),
  );
  assert.ok(
    result.statusMessage.includes(
      'Their branches split at the class: Mammalia (Mammals) and Aves (Birds).',
    ),
  );
  assert.ok(result.sharedNodeIds.has('root'));
  assert.ok(result.sharedNodeIds.has('kingdom:Animalia'));
  assert.ok(result.sharedNodeIds.has('phylum:Animalia>Chordata'));
  assert.ok(result.branchANodeIds.has('species:red-panda'));
  assert.ok(result.branchBNodeIds.has('species:emperor-penguin'));

  // Same-genus comparison: African Lion and Bengal Tiger share Genus Panthera!
  const bigCats = computePathComparison(tree, 'african-lion', 'bengal-tiger');
  assert.ok(bigCats);
  assert.equal(bigCats.deepestSharedNode.rank, 'genus');
  assert.equal(bigCats.deepestSharedNode.label, 'Panthera');
  assert.equal(bigCats.splitRankLabel, 'species');

  // Same-family, different-genus comparison: African Lion and Cheetah split at genus!
  const felidaeSplit = computePathComparison(tree, 'african-lion', 'cheetah');
  assert.ok(felidaeSplit);
  assert.equal(felidaeSplit.deepestSharedNode.rank, 'family');
  assert.equal(felidaeSplit.deepestSharedNode.label, 'Felidae');
  assert.equal(felidaeSplit.splitRankLabel, 'genus');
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

  // Max visible depth for fully expanded comparison is 7 (Life -> Kingdom -> Phylum -> Class -> Order -> Family -> Genus -> Species)
  assert.equal(getMaxVisibleDepth(pruned, comparison.expandedNodeIds), 7);
  // Max visible depth when only Life is expanded is 1 (Life -> Animalia)
  assert.equal(getMaxVisibleDepth(tree, getInitialExpandedIds()), 1);

  assert.equal(
    getDepthStepSummary(pruned, comparison.expandedNodeIds, 2, 7),
    'Step 3 of 8 · Phylum: Chordata',
  );
  assert.equal(
    getDepthStepSummary(pruned, comparison.expandedNodeIds, 3, 7),
    'Step 4 of 8 · Class: Aves & Mammalia',
  );
  assert.equal(
    getDepthStepSummary(pruned, comparison.expandedNodeIds, 7, 7, true),
    'Step 8 of 8 · 2 Open branches ready',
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

test('public/stage-catalog.json covers Root Life, Kingdom Animalia, every Phylum, and every Class in species.json', () => {
  assert.ok(realStageCatalog['root:life'], 'stage catalog must include root:Life');
  assert.equal(realStageCatalog['root:life'].visualForm, 'enigmatic_cell');
  assert.ok(realStageCatalog['kingdom:animalia'], 'stage catalog must include kingdom:Animalia');

  const phyla = new Set(realSpecies.map((s) => s.phylum));
  for (const phylum of phyla) {
    assert.ok(
      realStageCatalog[`phylum:${phylum}`.toLowerCase()],
      `stage catalog missing phylum entry for ${phylum}`,
    );
  }

  const classes = new Set(realSpecies.map((s) => s.class));
  for (const cls of classes) {
    assert.ok(
      realStageCatalog[`class:${cls}`.toLowerCase()],
      `stage catalog missing class entry for ${cls}`,
    );
  }
});

test('resolveStageVisual resolves exact entries, inherits Class visuals for unlisted Families, and supports Build mystery slots', () => {
  const tree = buildTaxonomyTree(realSpecies);
  const rootVis = resolveStageVisual(tree, realStageCatalog);
  assert.equal(rootVis.visualForm, 'enigmatic_cell');

  const redPandaFamily = findNodeById(
    tree,
    'family:Animalia>Chordata>Mammalia>Carnivora>Ailuridae',
  )!;
  const familyVis = resolveStageVisual(redPandaFamily, realStageCatalog);
  assert.equal(familyVis.visualForm, 'mammal_warm');
  assert.ok(familyVis.story.includes('Ailuridae'));

  const redPandaLeaf = findNodeById(tree, 'species:red-panda')!;
  const placedVis = resolveStageVisual(redPandaLeaf, realStageCatalog);
  assert.equal(placedVis.visualForm, 'species_portrait');
  assert.equal(placedVis.speciesRecord?.id, 'red-panda');

  const mysteryVis = resolveStageVisual(redPandaLeaf, realStageCatalog, { isBuildUnplaced: true });
  assert.equal(mysteryVis.visualForm, 'mystery_slot');
  assert.equal(mysteryVis.isBuildUnplaced, true);
});

test('resolveActiveStagePresentation renders single mode on shared branches and dual amber/indigo split on diverging comparison branches', () => {
  const tree = buildTaxonomyTree(realSpecies);
  const comparison = computePathComparison(tree, 'red-panda', 'emperor-penguin')!;
  const pruned = pruneTreeToComparison(tree, comparison);

  // Depth 2 = Phylum Chordata (shared)
  const shared = resolveActiveStagePresentation(
    pruned,
    comparison.expandedNodeIds,
    2,
    realStageCatalog,
    { comparison },
  );
  assert.equal(shared.mode, 'single');
  assert.equal(shared.primary.label, 'Chordata');
  assert.equal(shared.primary.visualForm, 'chordate_spine');

  // Depth 3 = Class Mammalia vs Aves (diverging split!)
  const split = resolveActiveStagePresentation(
    pruned,
    comparison.expandedNodeIds,
    3,
    realStageCatalog,
    { comparison },
  );
  assert.equal(split.mode, 'split');
  assert.equal(split.primary.label, 'Mammalia');
  assert.equal(split.primary.visualForm, 'mammal_warm');
  assert.equal(split.primary.accentColor, '#D97706');
  assert.equal(split.secondary?.label, 'Aves');
  assert.equal(split.secondary?.visualForm, 'bird_wings');
  assert.equal(split.secondary?.accentColor, '#4F46E5');
  assert.equal(split.primaryBranchName, 'Red Panda');
  assert.equal(split.secondaryBranchName, 'Emperor Penguin');
});

test('computeTraitHighlight discovers convergent traits accurately across all 6 observable lenses', () => {
  const tree = buildTaxonomyTree(realSpecies);

  assert.equal(computeTraitHighlight(tree, 'all'), null);

  for (const lens of TRAIT_LENSES) {
    if (lens.id === 'all') continue;
    const res = computeTraitHighlight(tree, lens.id);
    assert.ok(res, `expected result for lens ${lens.id}`);
    assert.ok(res.matchingCount >= 5, `lens ${lens.id} should match at least 5 animals, got ${res.matchingCount}`);
    assert.ok(res.matchingNodeIds.has(ROOT_ID));
  }

  // Convergent evolution check: wings span Aves, Chiroptera (bats), and Insecta
  const wings = computeTraitHighlight(tree, 'wings')!;
  assert.ok(wings.classCount >= 3, `wings should span at least 3 classes, got ${wings.classCount}`);
  assert.ok(wings.matchingSpeciesIds.has('emperor-penguin'));
  assert.ok(wings.matchingSpeciesIds.has('monarch-butterfly'));
  assert.equal(wings.matchingSpeciesIds.has('red-panda'), false);

  // Backbone and No bones partition the dataset cleanly
  const backbone = computeTraitHighlight(tree, 'backbone')!;
  const noBones = computeTraitHighlight(tree, 'no-bones')!;
  assert.equal(backbone.matchingCount + noBones.matchingCount, realSpecies.length);
});

test('getMysteryClueForAnimal never leaks taxonomy rank labels or clade names across all 300 species', () => {
  for (const sp of realSpecies) {
    const clue = getMysteryClueForAnimal(sp);
    assert.ok(clue.length > 10, `expected readable clue for ${sp.name}`);

    const lower = clue.toLowerCase();
    const forbidden = [
      sp.kingdom,
      sp.phylum,
      sp.class,
      sp.order,
      sp.family,
      sp.genus,
      'kingdom',
      'phylum',
      'class',
      'order',
      'family',
    ]
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length >= 3);

    for (const term of forbidden) {
      const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      assert.equal(
        re.test(lower),
        false,
        `Mystery clue for ${sp.name} leaked forbidden term "${term}": "${clue}"`,
      );
    }
  }
});

test('new phyla and classes resolve to bespoke botanical stage artwork', () => {
  const tree = buildTaxonomyTree(realSpecies);
  const annelida = findNodeById(tree, 'phylum:Animalia>Annelida')!;
  const arachnida = findNodeById(tree, 'class:Animalia>Arthropoda>Arachnida')!;
  const gastropoda = findNodeById(tree, 'class:Animalia>Mollusca>Gastropoda')!;
  const anthozoa = findNodeById(tree, 'class:Animalia>Cnidaria>Anthozoa')!;

  assert.equal(resolveStageVisual(annelida, realStageCatalog).visualForm, 'annelid_rings');
  assert.equal(resolveStageVisual(arachnida, realStageCatalog).visualForm, 'arachnid_eightlegs');
  assert.equal(resolveStageVisual(gastropoda, realStageCatalog).visualForm, 'gastropod_shell');
  assert.equal(resolveStageVisual(anthozoa, realStageCatalog).visualForm, 'coral_polyp');
});

test('pickSpeciesArchetype assigns a class-faithful portrait archetype to all 300 species', () => {
  const allowedByClass: Record<string, string[]> = {
    Mammalia: ['bear-panda', 'red-panda', 'big-cat', 'fox-wolf', 'otter', 'primate', 'whale', 'dolphin', 'giraffe', 'hippo', 'elephant', 'marsupial', 'platypus', 'bat', 'rodent', 'sloth', 'hedgehog', 'seal', 'hoofed'],
    Aves: ['penguin', 'owl', 'flamingo', 'parrot', 'raptor', 'hummingbird', 'toucan', 'peafowl', 'songbird', 'puffin'],
    Reptilia: ['turtle', 'chameleon', 'lizard', 'snake', 'croc'],
    Amphibia: ['frog', 'axolotl', 'salamander'],
    Actinopterygii: ['clownfish', 'fish', 'seahorse', 'pufferfish', 'eel'],
    Chondrichthyes: ['shark', 'ray'],
    Cephalopoda: ['octopus', 'squid', 'nautilus'],
    Gastropoda: ['snail'],
    Bivalvia: ['clam'],
    Insecta: ['butterfly', 'ladybug', 'beetle', 'bee', 'ant', 'dragonfly', 'mantis'],
    Arachnida: ['spider'],
    Malacostraca: ['shrimp', 'crab'],
    Chilopoda: ['worm'],
    Merostomata: ['crab'],
    Eutardigrada: ['tardigrade'],
    Demospongiae: ['sponge'],
    Anthozoa: ['coral'],
    Scyphozoa: ['jellyfish'],
    Hydrozoa: ['jellyfish'],
    Asteroidea: ['seastar'],
    Echinoidea: ['urchin'],
    Polychaeta: ['worm'],
    Clitellata: ['worm'],
  };

  for (const sp of realSpecies) {
    const archetype = pickSpeciesArchetype(sp);
    const allowed = allowedByClass[sp.class];
    assert.ok(allowed, `missing allowed archetype list for class ${sp.class}`);
    assert.ok(
      allowed.includes(archetype.type),
      `${sp.name} (${sp.class}) mapped to mismatched archetype "${archetype.type}"`,
    );
  }
});

test('taxonomyRegistry covers every Kingdom, Phylum, Class, and Order in species.json with plain-English common names and Milestone 2 clades', () => {
  assert.equal(formatExploreCount(1), '1 animal to explore');
  assert.equal(formatExploreCount(355), '355 animals to explore');

  const kingdoms = new Set(realSpecies.map((s) => s.kingdom));
  const phyla = new Set(realSpecies.map((s) => s.phylum));
  const classes = new Set(realSpecies.map((s) => s.class));
  const orders = new Set(realSpecies.map((s) => s.order));

  for (const k of kingdoms) {
    assert.ok(getTaxonMeta('kingdom', k)?.commonName, `missing commonName for kingdom ${k}`);
  }
  for (const p of phyla) {
    assert.ok(getTaxonMeta('phylum', p)?.commonName, `missing commonName for phylum ${p}`);
  }
  for (const c of classes) {
    assert.ok(getTaxonMeta('class', c)?.commonName, `missing commonName for class ${c}`);
  }
  for (const o of orders) {
    assert.ok(getTaxonMeta('order', o)?.commonName, `missing commonName for order ${o}`);
  }

  for (const requiredClade of ['sauropsida', 'archosauria', 'dinosauria', 'whippomorpha', 'afrotheria']) {
    assert.ok(EVOLUTIONARY_CLADES[requiredClade], `missing evolutionary clade ${requiredClade}`);
  }
});

test('getAutoExpandedIdsOnToggle auto-opens single-animal Genus nodes when expanding a Family while keeping multi-species Genera collapsed', () => {
  const tree = buildTaxonomyTree(realSpecies);
  const felidaeId = 'family:Animalia>Chordata>Mammalia>Carnivora>Felidae';
  const pantheraId = 'genus:Animalia>Chordata>Mammalia>Carnivora>Felidae>Panthera';
  const acinonyxId = 'genus:Animalia>Chordata>Mammalia>Carnivora>Felidae>Acinonyx';

  const panthera = findNodeById(tree, pantheraId)!;
  assert.ok(panthera, 'expected Panthera genus node under Felidae');
  assert.equal(panthera.commonName, 'Roaring Big Cats');
  assert.equal(panthera.children.length, 6);

  const afterExpand = getAutoExpandedIdsOnToggle(tree, new Set(), felidaeId);
  assert.ok(afterExpand.has(felidaeId), 'Felidae should be expanded');
  assert.ok(afterExpand.has(acinonyxId), 'single-species genus Acinonyx should auto-expand');
  assert.equal(
    afterExpand.has(pantheraId),
    false,
    'multi-species genus Panthera should remain collapsed until clicked',
  );

  // Build mode option excludes Genus cleanly
  const buildTree = buildTaxonomyTree(realSpecies.slice(0, 10), { includeGenus: false });
  const sampleFamily = findNodeById(
    buildTree,
    `family:Animalia>${realSpecies[0].phylum}>${realSpecies[0].class}>${realSpecies[0].order}>${realSpecies[0].family}`,
  )!;
  assert.equal(sampleFamily.children[0].rank, 'species');

  // Species path ladder now includes Genus as a distinct italic rung with commonName
  const lion = realSpecies.find((s) => s.id === 'african-lion')!;
  const ladder = getSpeciesPathLadder(lion);
  const genusStep = ladder.find((step) => step.rank === 'genus');
  assert.ok(genusStep, 'expected genus rung in getSpeciesPathLadder');
  assert.equal(genusStep.value, 'Panthera');
  assert.equal(genusStep.italic, true);
  assert.equal(genusStep.commonName, 'Roaring Big Cats');
});




