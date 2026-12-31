import fs from 'node:fs';
import path from 'node:path';
import type { SpeciesRecord, TreeNode } from '../src/types/species';
import {
  buildTaxonomyTree,
  getDefaultExploreExpandedIds,
  ROOT_ID,
} from '../src/utils/taxonomy';
import {
  buildEvolutionaryTree,
  getDualLineageSummary,
  getInitialEvolutionExpandedIds,
  getLineageBadgeExplanation,
  mapExpandedIdsAcrossMode,
} from '../src/utils/evolutionTree';
import { getTaxonMeta } from '../src/data/taxonomyRegistry';
import { ANIMAL_AUDIO_BY_ID } from '../src/data/animalAudio';

const OPEN_LICENSE_PATTERN =
  /^(CC0|Public Domain|CC BY(?:[- ]SA)?(?:\s+\d\.\d)?|Original App Illustration|GNU Free Documentation|GPL|MIT|Apache|FAL)/i;
const DISALLOWED_LICENSE_PATTERN = /(NC|ND|All Rights Reserved|Fair Use|Copyrighted)/i;

function isOpenLicense(license: string | undefined): boolean {
  if (!license) return false;
  const trimmed = license.trim();
  if (!trimmed) return false;
  if (DISALLOWED_LICENSE_PATTERN.test(trimmed)) return false;
  return OPEN_LICENSE_PATTERN.test(trimmed);
}

function collectSpeciesLeaves(root: TreeNode): string[] {
  const ids: string[] = [];
  const walk = (node: TreeNode) => {
    if (node.rank === 'species' && node.speciesRecord) {
      ids.push(node.speciesRecord.id);
    }
    for (const child of node.children) {
      walk(child);
    }
  };
  walk(root);
  return ids;
}

function findNodeByRankAndLabel(
  node: TreeNode,
  rank: TreeNode['rank'],
  label: string,
): TreeNode | null {
  if (node.rank === rank && node.label === label) return node;
  for (const child of node.children) {
    const found = findNodeByRankAndLabel(child, rank, label);
    if (found) return found;
  }
  return null;
}

function main() {
  const rootDir = process.cwd();
  const speciesPath = path.join(rootDir, 'public', 'species.json');
  const raw = fs.readFileSync(speciesPath, 'utf-8');
  const speciesList = JSON.parse(raw) as SpeciesRecord[];

  const errors: string[] = [];
  const warnings: string[] = [];

  if (!Array.isArray(speciesList) || speciesList.length === 0) {
    console.error('FATAL: public/species.json must be a non-empty array.');
    process.exit(1);
  }

  // 1. Validate every species record & photo copyright/attribution
  const seenIds = new Set<string>();
  const seenNames = new Set<string>();
  const requiredFields: Array<keyof SpeciesRecord> = [
    'id',
    'name',
    'kingdom',
    'phylum',
    'class',
    'order',
    'family',
    'genus',
    'species',
    'habitat',
    'clues',
    'cousin',
  ];

  let localImagesCount = 0;
  let remoteImagesCount = 0;

  for (const sp of speciesList) {
    for (const field of requiredFields) {
      const value = sp[field];
      if (typeof value !== 'string' || !value.trim()) {
        errors.push(`[${sp.id || 'unknown'}] Missing required field "${field}".`);
      }
    }

    if (seenIds.has(sp.id)) {
      errors.push(`Duplicate species id: "${sp.id}".`);
    }
    seenIds.add(sp.id);

    const normalizedName = sp.name.trim().toLowerCase();
    if (seenNames.has(normalizedName)) {
      errors.push(`Duplicate species common name: "${sp.name}".`);
    }
    seenNames.add(normalizedName);

    // Photo URL & copyright compliance
    if (!sp.imageUrl || !sp.imageUrl.trim()) {
      errors.push(`[${sp.id}] Missing imageUrl.`);
    } else if (sp.imageUrl.startsWith('/')) {
      localImagesCount += 1;
      const diskPath = path.join(rootDir, 'public', sp.imageUrl.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        errors.push(`[${sp.id}] Local image file does not exist: ${sp.imageUrl}`);
      }
    } else if (sp.imageUrl.startsWith('https://')) {
      remoteImagesCount += 1;
    } else {
      errors.push(`[${sp.id}] imageUrl must be https:// or /local path: "${sp.imageUrl}"`);
    }

    if (!sp.photoCredit || !sp.photoCredit.trim()) {
      errors.push(`[${sp.id}] Missing photoCredit attribution.`);
    }
    if (!isOpenLicense(sp.photoLicense)) {
      errors.push(
        `[${sp.id}] Photo license "${sp.photoLicense || '(missing)'}" is not an approved open license.`,
      );
    }

    // Check taxonomy registry coverage for kingdom/phylum/class/order
    for (const rank of ['kingdom', 'phylum', 'class', 'order'] as const) {
      const taxonValue = sp[rank];
      const meta = getTaxonMeta(rank, taxonValue);
      if (!meta?.commonName) {
        warnings.push(`Registry missing kid-friendly commonName for ${rank} "${taxonValue}".`);
      }
    }
  }

  // 2. Validate curated Animal Calls (open-licensed audio registry)
  const audioIds = Object.keys(ANIMAL_AUDIO_BY_ID);
  for (const speciesId of audioIds) {
    const rec = ANIMAL_AUDIO_BY_ID[speciesId];
    if (!seenIds.has(speciesId)) {
      errors.push(`[audio:${speciesId}] References unknown species ID not in species.json.`);
    }
    if (!rec.callLabel.trim()) {
      errors.push(`[audio:${speciesId}] Missing callLabel.`);
    }
    if (!rec.audioUrl.startsWith('https://')) {
      errors.push(`[audio:${speciesId}] audioUrl must use https://: "${rec.audioUrl}"`);
    }
    if (!rec.sourceUrl.startsWith('https://')) {
      errors.push(`[audio:${speciesId}] sourceUrl must use https://: "${rec.sourceUrl}"`);
    }
    if (!rec.audioCredit.trim()) {
      errors.push(`[audio:${speciesId}] Missing audioCredit attribution.`);
    }
    if (!isOpenLicense(rec.audioLicense)) {
      errors.push(
        `[audio:${speciesId}] Audio license "${rec.audioLicense}" is not an approved open license.`,
      );
    }
  }

  // 3. Validate both Tree of Life models (Classification + Common Ancestors)
  const classTree = buildTaxonomyTree(speciesList);
  const evoTree = buildEvolutionaryTree(speciesList);

  const classLeaves = collectSpeciesLeaves(classTree);
  const evoLeaves = collectSpeciesLeaves(evoTree);

  if (classLeaves.length !== speciesList.length) {
    errors.push(
      `Classification tree has ${classLeaves.length} species leaves; expected ${speciesList.length}.`,
    );
  }
  if (evoLeaves.length !== speciesList.length) {
    errors.push(
      `Evolutionary tree has ${evoLeaves.length} species leaves; expected ${speciesList.length}.`,
    );
  }

  const evoLeafSet = new Set(evoLeaves);
  for (const sp of speciesList) {
    if (!evoLeafSet.has(sp.id)) {
      errors.push(`Species "${sp.id}" missing from Common Ancestors tree.`);
    }
  }

  // Verify Phylum Chordata bridge sits above Vertebrata
  const chordataEvo = findNodeByRankAndLabel(evoTree, 'phylum', 'Chordata');
  if (!chordataEvo) {
    errors.push('Evolutionary tree is missing Phylum Chordata node.');
  } else if (chordataEvo.children.length !== 1 || chordataEvo.children[0].label !== 'Vertebrata') {
    errors.push('Phylum Chordata in evolutionary tree should sit directly above Vertebrata.');
  }

  // Verify Dual-Row ID Strip & Badge Explainers for every species
  for (const sp of speciesList) {
    const lineage = getDualLineageSummary(sp);
    if (lineage.evolutionarySteps.length === 0) {
      errors.push(`[${sp.id}] DualLineageSummary has 0 ancestor badges.`);
    }
    for (const badge of [...lineage.classificationSteps, ...lineage.evolutionarySteps]) {
      const exp = getLineageBadgeExplanation(badge);
      if (!exp.title.trim() || !exp.summary.trim()) {
        errors.push(`[${sp.id}] Empty badge explanation for "${badge.key}".`);
      }
    }
  }

  // Verify Subway Map mode toggle has zero snap-backs
  const fromReptilia = mapExpandedIdsAcrossMode(
    classTree,
    evoTree,
    new Set([ROOT_ID, 'kingdom:Animalia', 'phylum:Animalia>Chordata', 'class:Animalia>Chordata>Reptilia']),
    getInitialEvolutionExpandedIds(evoTree),
  );
  if (!Array.from(fromReptilia).some((id) => id.endsWith('clade:Sauropsida'))) {
    errors.push('Mode toggle ON from Reptilia failed to unfold Sauropsida.');
  }

  const tetrapoda = findNodeByRankAndLabel(evoTree, 'clade', 'Tetrapoda');
  if (tetrapoda) {
    const mappedOff = mapExpandedIdsAcrossMode(
      evoTree,
      classTree,
      new Set(tetrapoda.pathIds),
      getDefaultExploreExpandedIds(classTree),
    );
    if (!mappedOff.has('phylum:Animalia>Chordata')) {
      errors.push('Mode toggle OFF from Tetrapoda failed to keep Phylum Chordata open.');
    }
  }

  // Summary output
  const uniqueWarnings = Array.from(new Set(warnings));
  console.log(`Taxonomy Explorer Data & Copyright Validator`);
  console.log(`  Species validated:   ${speciesList.length}`);
  console.log(`  Photo assets:        ${remoteImagesCount} remote open-licensed, ${localImagesCount} local`);
  console.log(`  Curated animal calls:${String(audioIds.length).padStart(3, ' ')} verified open-licensed`);
  console.log(`  Trees verified:      Classification (${classLeaves.length}) + Common Ancestors (${evoLeaves.length})`);

  if (uniqueWarnings.length > 0) {
    console.warn(`  Warnings (${uniqueWarnings.length}):`);
    for (const w of uniqueWarnings.slice(0, 15)) {
      console.warn(`    - ${w}`);
    }
  }

  if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} error(s):`);
    for (const e of errors) {
      console.error(`  ✗ ${e}`);
    }
    process.exit(1);
  }

  console.log('✓ All data, copyright, audio, and cladistic integrity checks passed.');
}

main();
