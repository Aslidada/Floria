import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { SpeciesRecord } from '../types/species';
import type { DynamicAnimalRecord } from '../types/wildDiscovery';
import { buildTaxonomyTree, findNodeById } from './taxonomy';
import { buildEvolutionaryTree } from './evolutionTree';
import {
  isWildPreviewSpeciesId,
  reconcileWildAnimalWithCatalog,
} from './taxonomyReconciliation';

const speciesPath = path.resolve(process.cwd(), 'public', 'species.json');
const CURATED_SPECIES = JSON.parse(fs.readFileSync(speciesPath, 'utf-8')) as SpeciesRecord[];

function makeSampleDynamicAnimal(overrides?: Partial<DynamicAnimalRecord>): DynamicAnimalRecord {
  return {
    id: 'wild:gbif-2474357',
    origin: 'external',
    commonName: 'Kagu',
    scientificName: 'Rhynochetos jubatus',
    gbifUsageKey: 2474357,
    wikidataId: 'Q193341',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Aves',
      order: 'Eurypygiformes',
      family: 'Rhynochetidae',
      genus: 'Rhynochetos',
      species: 'Rhynochetos jubatus',
    },
    shortDescription: 'crested flightless bird endemic to the dense mountain forests of New Caledonia',
    conservationStatus: { code: 'EN', label: 'Endangered' },
    image: null,
    attributions: [],
    ...overrides,
  };
}

test('reconcileWildAnimalWithCatalog detects existing curated species without duplicating', () => {
  const lion = makeSampleDynamicAnimal({
    id: 'wild:gbif-5219404',
    commonName: 'Lion',
    scientificName: 'Panthera leo',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Mammalia',
      order: 'Carnivora',
      family: 'Felidae',
      genus: 'Panthera',
      species: 'Panthera leo',
    },
  });

  const result = reconcileWildAnimalWithCatalog(lion, CURATED_SPECIES);
  assert.equal(result.status, 'curated-match');
  assert.equal(result.attachable, false);
  assert.equal(result.matchedCuratedSpecies?.id, 'african-lion');
});

test('reconcileWildAnimalWithCatalog maps a new bird cleanly onto both Classification and Common Ancestors trees', () => {
  const kagu = makeSampleDynamicAnimal();
  const result = reconcileWildAnimalWithCatalog(kagu, CURATED_SPECIES);

  assert.equal(result.status, 'reconciled');
  assert.equal(result.attachable, true);
  assert.ok(result.previewSpeciesRecord);
  assert.equal(isWildPreviewSpeciesId(result.previewSpeciesRecord.id), true);
  assert.equal(result.previewSpeciesRecord.species, 'jubatus');
  assert.equal(result.previewSpeciesRecord.class, 'Aves');

  // Verify temporary preview attaches cleanly onto both trees without mutating CURATED_SPECIES
  const withPreview = [...CURATED_SPECIES, result.previewSpeciesRecord];
  const classTree = buildTaxonomyTree(withPreview);
  const evoTree = buildEvolutionaryTree(withPreview);

  const classLeaf = findNodeById(classTree, `species:${result.previewSpeciesRecord.id}`);
  const evoLeaf = findNodeById(evoTree, `species:${result.previewSpeciesRecord.id}`);

  assert.ok(classLeaf, 'Preview species must appear in Classification tree');
  assert.ok(evoLeaf, 'Preview species must appear in Common Ancestors tree');
  assert.equal(CURATED_SPECIES.some((s) => s.id === result.previewSpeciesRecord!.id), false);
});

test('reconcileWildAnimalWithCatalog maps GBIF Squamata class to curated Reptilia', () => {
  const nanoChameleon = makeSampleDynamicAnimal({
    id: 'wild:gbif-7523292',
    commonName: 'Nosy Hara Leaf Chameleon',
    scientificName: 'Brookesia micra',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Squamata',
      order: 'Squamata',
      family: 'Chamaeleonidae',
      genus: 'Brookesia',
      species: 'Brookesia micra',
    },
  });

  const result = reconcileWildAnimalWithCatalog(nanoChameleon, CURATED_SPECIES);
  assert.equal(result.status, 'reconciled');
  assert.equal(result.reconciledTaxonomy?.class, 'Reptilia');
  assert.equal(result.previewSpeciesRecord?.class, 'Reptilia');
});

test('reconcileWildAnimalWithCatalog rejects non-Animalia or incomplete spines safely', () => {
  const plant = makeSampleDynamicAnimal({
    commonName: 'Venus Flytrap',
    scientificName: 'Dionaea muscipula',
    taxonomy: {
      kingdom: 'Plantae',
      phylum: 'Tracheophyta',
      class: 'Magnoliopsida',
      order: 'Caryophyllales',
      family: 'Droseraceae',
      genus: 'Dionaea',
      species: 'Dionaea muscipula',
    },
  });

  const plantRes = reconcileWildAnimalWithCatalog(plant, CURATED_SPECIES);
  assert.equal(plantRes.status, 'unreconciled');
  assert.equal(plantRes.attachable, false);

  const incomplete = makeSampleDynamicAnimal({
    commonName: 'Mystery Bird',
    scientificName: 'Unknownus mystery',
    taxonomy: {
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Aves',
      order: '',
      family: '',
      genus: 'Unknownus',
      species: 'Unknownus mystery',
    },
  });

  const incRes = reconcileWildAnimalWithCatalog(incomplete, CURATED_SPECIES);
  assert.equal(incRes.status, 'unreconciled');
  assert.equal(incRes.attachable, false);
});
