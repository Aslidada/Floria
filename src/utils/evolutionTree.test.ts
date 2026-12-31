import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { SpeciesRecord, TreeNode } from '../types/species';
import {
  buildEvolutionaryTree,
  describeEvolutionaryRelationship,
  getDualLineageSummary,
  getEvolutionaryPathSteps,
  getInitialEvolutionExpandedIds,
  getLineageBadgeExplanation,
} from './evolutionTree';
import { computePathComparison, findSpeciesNode, ROOT_ID } from './taxonomy';
import { resolveStageVisual, DEFAULT_STAGE_CATALOG_MAP } from './stageCatalog';

const speciesJsonPath = path.resolve(process.cwd(), 'public', 'species.json');
const realSpecies = JSON.parse(fs.readFileSync(speciesJsonPath, 'utf-8')) as SpeciesRecord[];

function collectLeafSpeciesIds(node: TreeNode, out: string[] = []): string[] {
  if (node.rank === 'species' && node.speciesRecord) {
    out.push(node.speciesRecord.id);
    return out;
  }
  for (const child of node.children) {
    collectLeafSpeciesIds(child, out);
  }
  return out;
}

test('buildEvolutionaryTree includes every animal in public/species.json exactly once with zero duplicates', () => {
  const evoRoot = buildEvolutionaryTree(realSpecies);
  assert.equal(evoRoot.id, ROOT_ID);
  assert.equal(evoRoot.speciesList.length, realSpecies.length);

  const leafIds = collectLeafSpeciesIds(evoRoot);
  assert.equal(leafIds.length, realSpecies.length);
  assert.equal(new Set(leafIds).size, realSpecies.length);

  const initialExpanded = getInitialEvolutionExpandedIds(evoRoot);
  assert.equal(initialExpanded.has(ROOT_ID), true);
  assert.equal(initialExpanded.size, 3); // Life + Animalia + Bilateria
  assert.ok(
    Array.from(initialExpanded).some((id) => id.endsWith('clade:Bilateria')),
    'Bilateria should open by default in Common Ancestors mode',
  );
});

test('Emperor Penguin and Saltwater Crocodile unite inside Archosauria and Dinosauria shows birds as living dinosaurs', () => {
  const evoRoot = buildEvolutionaryTree(realSpecies);
  const comparison = computePathComparison(evoRoot, 'emperor-penguin', 'saltwater-crocodile');
  assert.ok(comparison);
  assert.equal(comparison.sameSpecies, false);
  assert.equal(comparison.deepestSharedNode.rank, 'clade');
  assert.equal(comparison.deepestSharedNode.label, 'Archosauria');
  assert.match(comparison.statusMessage, /Archosauria/i);
  assert.match(comparison.statusMessage, /Dinosauria/i);
  assert.match(comparison.statusMessage, /Crocodilia/i);

  const penguinNode = findSpeciesNode(evoRoot, 'emperor-penguin');
  assert.ok(penguinNode);
  assert.ok(
    penguinNode.pathIds.some((id) => id.includes('clade:Sauropsida')),
    'Emperor Penguin should pass through Sauropsida',
  );
  assert.ok(
    penguinNode.pathIds.some((id) => id.includes('clade:Archosauria')),
    'Emperor Penguin should pass through Archosauria',
  );
  assert.ok(
    penguinNode.pathIds.some((id) => id.includes('clade:Dinosauria')),
    'Emperor Penguin should pass through Dinosauria',
  );
});

test('Evolutionary tree proves Saltwater Crocodile is closer to Emperor Penguin than to Komodo Dragon', () => {
  const evoRoot = buildEvolutionaryTree(realSpecies);
  const crocPenguin = computePathComparison(evoRoot, 'saltwater-crocodile', 'emperor-penguin');
  const crocKomodo = computePathComparison(evoRoot, 'saltwater-crocodile', 'komodo-dragon');
  assert.ok(crocPenguin && crocKomodo);

  assert.equal(crocPenguin.deepestSharedNode.label, 'Archosauria');
  assert.equal(crocKomodo.deepestSharedNode.label, 'Sauropsida');
  assert.ok(
    crocPenguin.sharedNodeIds.size > crocKomodo.sharedNodeIds.size,
    'Crocodile + Penguin should share deeper evolutionary ancestry than Crocodile + Komodo Dragon',
  );
});

test('Hippo & Orca unite under Whippomorpha and Rock Hyrax & Elephant unite under Afrotheria', () => {
  const evoRoot = buildEvolutionaryTree(realSpecies);

  const hippoOrca = computePathComparison(evoRoot, 'hippopotamus', 'orca');
  assert.ok(hippoOrca);
  assert.equal(hippoOrca.deepestSharedNode.label, 'Whippomorpha');

  const hyraxElephant = computePathComparison(evoRoot, 'rock-hyrax', 'african-bush-elephant');
  assert.ok(hyraxElephant);
  assert.equal(hyraxElephant.deepestSharedNode.label, 'Afrotheria');
});

test('describeEvolutionaryRelationship generates tailored Did You Know facts for iconic and general pairs', () => {
  const byId = new Map(realSpecies.map((s) => [s.id, s]));

  const penguin = byId.get('emperor-penguin')!;
  const croc = byId.get('saltwater-crocodile')!;
  const penguinCrocStory = describeEvolutionaryRelationship(penguin, croc);
  assert.equal(penguinCrocStory.mrcaLabel, 'Archosauria');
  assert.equal(penguinCrocStory.isSurprisingTwist, true);
  assert.ok(penguinCrocStory.facts.length >= 4);
  assert.ok(penguinCrocStory.facts.some((f) => /archosaur/i.test(f)));
  assert.ok(penguinCrocStory.facts.some((f) => /dinosaur/i.test(f)));

  const hippo = byId.get('hippopotamus')!;
  const orca = byId.get('orca')!;
  const hippoOrcaStory = describeEvolutionaryRelationship(hippo, orca);
  assert.equal(hippoOrcaStory.mrcaLabel, 'Whippomorpha');
  assert.equal(hippoOrcaStory.isSurprisingTwist, true);

  const lion = byId.get('african-lion')!;
  const tiger = byId.get('bengal-tiger')!;
  const lionTigerStory = describeEvolutionaryRelationship(lion, tiger);
  assert.equal(lionTigerStory.mrcaRank, 'genus');
  assert.equal(lionTigerStory.mrcaLabel, 'Panthera');

  const seaStar = realSpecies.find((s) => s.phylum.toLowerCase() === 'echinodermata')!;
  const seaStarLionStory = describeEvolutionaryRelationship(seaStar, lion);
  assert.equal(seaStarLionStory.mrcaLabel, 'Deuterostomia');
  assert.equal(seaStarLionStory.isSurprisingTwist, true);
});

test('clade nodes resolve dedicated animated visuals in resolveStageVisual', () => {
  const evoRoot = buildEvolutionaryTree(realSpecies);
  const steps = getEvolutionaryPathSteps(realSpecies.find((s) => s.id === 'emperor-penguin')!);
  assert.ok(steps.some((s) => s.cladeId === 'dinosauria'));

  const findLabel = (node: TreeNode, label: string): TreeNode | null => {
    if (node.label === label) return node;
    for (const c of node.children) {
      const f = findLabel(c, label);
      if (f) return f;
    }
    return null;
  };

  const archosauriaNode = findLabel(evoRoot, 'Archosauria');
  assert.ok(archosauriaNode);
  const visual = resolveStageVisual(archosauriaNode, DEFAULT_STAGE_CATALOG_MAP);
  assert.equal(visual.rank, 'clade');
  assert.equal(visual.visualForm, 'bird_wings');
  assert.match(visual.headline, /Crocs, Dinos & Birds/i);
});

test('mapExpandedIdsAcrossMode preserves open branches when toggling common ancestors ON and OFF', async () => {
  const { buildTaxonomyTree, getDefaultExploreExpandedIds } = await import('./taxonomy');
  const { mapExpandedIdsAcrossMode } = await import('./evolutionTree');

  const classRoot = buildTaxonomyTree(realSpecies);
  const evoRoot = buildEvolutionaryTree(realSpecies);

  // User opened Animal Kingdom -> Chordata -> Aves in Classification view
  const openBirdsInClass = new Set<string>([
    ROOT_ID,
    'kingdom:Animalia',
    'phylum:Animalia>Chordata',
    'class:Animalia>Chordata>Aves',
  ]);

  // Toggle Show common ancestors ON -> Aves stays expanded AND Sauropsida/Archosauria/Dinosauria unfold inline!
  const mappedToEvo = mapExpandedIdsAcrossMode(
    classRoot,
    evoRoot,
    openBirdsInClass,
    getInitialEvolutionExpandedIds(evoRoot),
  );
  assert.ok(
    Array.from(mappedToEvo).some((id) => id.includes('clade:Sauropsida')),
    'Sauropsida should unfold inline along the open Birds branch',
  );
  assert.ok(
    Array.from(mappedToEvo).some((id) => id.includes('clade:Archosauria')),
    'Archosauria should unfold inline along the open Birds branch',
  );
  assert.ok(
    Array.from(mappedToEvo).some((id) => id.includes('clade:Dinosauria')),
    'Dinosauria should unfold inline along the open Birds branch',
  );
  assert.ok(
    Array.from(mappedToEvo).some((id) => id.endsWith('class:Aves')),
    'Class Aves should remain expanded in place',
  );

  // Toggle Show common ancestors OFF -> returns cleanly with Chordata -> Aves still open!
  const mappedBackToClass = mapExpandedIdsAcrossMode(
    evoRoot,
    classRoot,
    mappedToEvo,
    getDefaultExploreExpandedIds(classRoot),
  );
  assert.equal(mappedBackToClass.has('phylum:Animalia>Chordata'), true);
  assert.equal(mappedBackToClass.has('class:Animalia>Chordata>Aves'), true);
});

test('getDualLineageSummary returns both School Classification and Evolutionary Story steps', async () => {
  const { getDualLineageSummary } = await import('./evolutionTree');
  const penguin = realSpecies.find((s) => s.id === 'emperor-penguin')!;
  const summary = getDualLineageSummary(penguin);

  assert.equal(summary.classificationSteps.length, 6);
  assert.equal(summary.classificationSteps[2].label, 'Aves');
  assert.equal(summary.classificationSteps[5].label, 'Aptenodytes');

  assert.ok(summary.evolutionarySteps.some((s) => s.label === 'Sauropsida' && s.isClade));
  assert.ok(summary.evolutionarySteps.some((s) => s.label === 'Archosauria' && s.isClade));
  assert.ok(summary.evolutionarySteps.some((s) => s.label === 'Dinosauria' && s.isClade));
  assert.ok(summary.evolutionarySteps.some((s) => s.label === 'Aves' && !s.isClade));
  assert.equal(
    summary.evolutionarySteps.some((s) => s.label === 'Chordata'),
    false,
    'Ancestors row should stay crisp and not duplicate Phylum Chordata already shown in Classification row',
  );

  // Sponges (Porifera) get Metazoa and Jellies/Corals (Cnidaria) get Eumetazoa — every animal has >= 1 real clade badge!
  const sponge = realSpecies.find((s) => s.phylum.toLowerCase() === 'porifera')!;
  const spongeSummary = getDualLineageSummary(sponge);
  assert.equal(spongeSummary.evolutionarySteps[0].label, 'Metazoa');
  assert.equal(spongeSummary.evolutionarySteps[0].isClade, true);

  const jelly = realSpecies.find((s) => s.phylum.toLowerCase() === 'cnidaria')!;
  const jellySummary = getDualLineageSummary(jelly);
  assert.equal(jellySummary.evolutionarySteps[0].label, 'Eumetazoa');
  assert.equal(jellySummary.evolutionarySteps[0].isClade, true);

  for (const animal of realSpecies) {
    const dual = getDualLineageSummary(animal);
    assert.ok(
      dual.evolutionarySteps.some((step) => step.isClade),
      `Expected at least one cladistic ancestor badge for ${animal.name} (${animal.phylum})`,
    );
  }
});

test('Chordata appears inside Deuterostomia above Vertebrata, bridges auto-open, and toggles have zero snap-backs', async () => {
  const { buildTaxonomyTree, getAutoExpandedIdsOnToggle, getDefaultExploreExpandedIds } =
    await import('./taxonomy');
  const { mapExpandedIdsAcrossMode } = await import('./evolutionTree');

  const classRoot = buildTaxonomyTree(realSpecies);
  const evoRoot = buildEvolutionaryTree(realSpecies);

  const findByLabel = (node: TreeNode, rank: string, label: string): TreeNode | null => {
    if (node.rank === rank && node.label === label) return node;
    for (const child of node.children) {
      const found = findByLabel(child, rank, label);
      if (found) return found;
    }
    return null;
  };

  // 1. Phylum Chordata sits inside Deuterostomia directly above Vertebrata with rigorous common names
  const chordataEvo = findByLabel(evoRoot, 'phylum', 'Chordata');
  assert.ok(chordataEvo, 'Phylum Chordata must exist in the Common Ancestors tree');
  assert.equal(chordataEvo.commonName, 'Spine-Rod Animals');
  assert.equal(chordataEvo.children.length, 1);
  assert.equal(chordataEvo.children[0].label, 'Vertebrata');
  assert.equal(chordataEvo.children[0].commonName, 'Backbone Animals');

  // 2. Clicking Chordata, Synapsida, or Dinosauria auto-opens their single-child bridge
  const afterChordata = getAutoExpandedIdsOnToggle(evoRoot, new Set([ROOT_ID]), chordataEvo.id);
  assert.ok(afterChordata.has(chordataEvo.id));
  assert.ok(afterChordata.has(chordataEvo.children[0].id), 'Vertebrata should auto-open when clicking Chordata');

  const dinosauriaEvo = findByLabel(evoRoot, 'clade', 'Dinosauria')!;
  const afterDino = getAutoExpandedIdsOnToggle(evoRoot, new Set([ROOT_ID]), dinosauriaEvo.id);
  assert.ok(afterDino.has(dinosauriaEvo.children[0].id), 'Class Aves should auto-open when clicking Dinosauria');

  // 3. Toggling ON from Chordata keeps Chordata + Vertebrata open; from Reptilia unfolds Sauropsida
  const fromChordata = mapExpandedIdsAcrossMode(
    classRoot,
    evoRoot,
    new Set([ROOT_ID, 'kingdom:Animalia', 'phylum:Animalia>Chordata']),
    getInitialEvolutionExpandedIds(evoRoot),
  );
  assert.ok(fromChordata.has(chordataEvo.id), 'Chordata should stay open when toggling Common Ancestors ON');
  assert.ok(fromChordata.has(chordataEvo.children[0].id), 'Vertebrata bridge should auto-open from Chordata');

  const fromReptilia = mapExpandedIdsAcrossMode(
    classRoot,
    evoRoot,
    new Set([ROOT_ID, 'kingdom:Animalia', 'phylum:Animalia>Chordata', 'class:Animalia>Chordata>Reptilia']),
    getInitialEvolutionExpandedIds(evoRoot),
  );
  assert.ok(
    Array.from(fromReptilia).some((id) => id.endsWith('clade:Sauropsida')),
    'Reptilia should unfold Sauropsida (Reptiles & Birds) instead of snapping shut',
  );

  // 4. Toggling OFF from Vertebrata, Tetrapoda, Deuterostomia, Ecdysozoa, and Lophotrochozoa maps to exact Phyla
  const evoFallback = getDefaultExploreExpandedIds(classRoot);
  const cases: Array<[string, string[]]> = [
    ['Vertebrata', ['phylum:Animalia>Chordata']],
    ['Tetrapoda', ['phylum:Animalia>Chordata']],
    ['Deuterostomia', ['phylum:Animalia>Chordata', 'phylum:Animalia>Echinodermata']],
    ['Ecdysozoa', ['phylum:Animalia>Arthropoda', 'phylum:Animalia>Tardigrada']],
    ['Lophotrochozoa', ['phylum:Animalia>Mollusca', 'phylum:Animalia>Annelida']],
  ];
  for (const [cladeLabel, expectedPhylumIds] of cases) {
    const cladeNode = findByLabel(evoRoot, 'clade', cladeLabel)!;
    assert.ok(cladeNode, `expected clade ${cladeLabel}`);
    const mappedOff = mapExpandedIdsAcrossMode(evoRoot, classRoot, new Set(cladeNode.pathIds), evoFallback);
    for (const expectedId of expectedPhylumIds) {
      assert.ok(
        mappedOff.has(expectedId),
        `Toggling OFF from ${cladeLabel} should keep ${expectedId} open`,
      );
    }
  }
});

test('getLineageBadgeExplanation returns rich kid-friendly explainers for clade and formal rank badges', () => {
  const penguin = realSpecies.find((s) => s.id === 'emperor-penguin')!;
  const lineage = getDualLineageSummary(penguin);

  const archosaurBadge = lineage.evolutionarySteps.find((b) => b.label === 'Archosauria');
  assert.ok(archosaurBadge, 'Penguin should include Archosauria badge');
  const archosaurExp = getLineageBadgeExplanation(archosaurBadge);
  assert.equal(archosaurExp.scientificName, 'Archosauria');
  assert.ok(archosaurExp.summary.length > 30);

  const phylumBadge = lineage.classificationSteps.find((b) => b.rankLabel === 'Phylum');
  assert.ok(phylumBadge);
  const phylumExp = getLineageBadgeExplanation(phylumBadge);
  assert.equal(phylumExp.scientificName, 'Chordata');
  assert.ok(phylumExp.summary.length > 20);
  assert.ok(phylumExp.realWorldScale, 'Phylum Chordata should include real-world scale');

  const genusBadge = lineage.classificationSteps.find((b) => b.rankLabel === 'Genus');
  assert.ok(genusBadge);
  const genusExp = getLineageBadgeExplanation(genusBadge);
  assert.equal(genusExp.scientificName, penguin.genus);
  assert.ok(genusExp.summary.length > 20);
});
