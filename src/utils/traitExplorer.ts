import type { SpeciesRecord, TreeNode } from '../types/species';
import { getFirstSentence } from './taxonomy';

export type TraitLensId =
  | 'all'
  | 'backbone'
  | 'water'
  | 'wings'
  | 'no-bones'
  | 'warm-blooded'
  | 'camouflage';

export interface TraitLensDefinition {
  id: TraitLensId;
  label: string;
  discoveryNote: string;
}

export const TRAIT_LENSES: TraitLensDefinition[] = [
  {
    id: 'all',
    label: 'All animals',
    discoveryNote: '',
  },
  {
    id: 'backbone',
    label: 'Has a backbone',
    discoveryNote: 'All Chordates share a supporting backbone—from tiny hummingbirds to giant blue whales.',
  },
  {
    id: 'water',
    label: 'Lives in water',
    discoveryNote: 'Water-loving animals sit on almost every major branch—mammals, birds, fish, sharks, and invertebrates!',
  },
  {
    id: 'wings',
    label: 'Has wings',
    discoveryNote: 'Look across distant branches: wings evolved separately in birds, flying mammals (bats), and insects!',
  },
  {
    id: 'no-bones',
    label: 'No bones at all',
    discoveryNote: 'Invertebrates make up most of Earth’s animals—including clever octopuses, glowing jellyfish, and beetles.',
  },
  {
    id: 'warm-blooded',
    label: 'Warm-blooded',
    discoveryNote: 'Both mammals and birds generate their own body heat, letting them thrive from icy poles to hot deserts.',
  },
  {
    id: 'camouflage',
    label: 'Masters of disguise',
    discoveryNote: 'Many unrelated animals evolved camouflage, mimicry, or see-through skin to blend into their homes.',
  },
];

const WATER_CLASSES = new Set([
  'Actinopterygii',
  'Chondrichthyes',
  'Cephalopoda',
  'Bivalvia',
  'Scyphozoa',
  'Hydrozoa',
  'Anthozoa',
  'Demospongiae',
  'Asteroidea',
  'Echinoidea',
  'Malacostraca',
  'Polychaeta',
]);

/**
 * Evaluates whether a species matches a given kid-friendly observable Trait Lens,
 * working automatically for any new animal added to species.json.
 */
export function speciesMatchesTrait(species: SpeciesRecord, traitId: TraitLensId): boolean {
  if (traitId === 'all') return true;

  const phylum = (species.phylum ?? '').trim().toLowerCase();
  const cls = (species.class ?? '').trim();
  const order = (species.order ?? '').trim().toLowerCase();
  const text = `${species.name} ${species.habitat} ${species.clues}`.toLowerCase();

  switch (traitId) {
    case 'backbone':
      return phylum === 'chordata';

    case 'water':
      if (WATER_CLASSES.has(cls)) return true;
      return /\b(ocean|sea|reef|marine|river|lake|pond|stream|coastal|arctic sea|antarctic|swamp|wetland|aquatic|water|underwater|kelp)\b/.test(
        text,
      );

    case 'wings':
      if (cls === 'Aves') return true;
      if (order === 'chiroptera') return true;
      if (cls === 'Insecta') {
        // Winged insect orders or explicit wing mention (excludes wingless worker ants unless noted)
        if (/\b(wing|wings|fly|flies|flying|flutter|glide|soar)\b/.test(text)) return true;
        return ['lepidoptera', 'odonata', 'hymenoptera', 'coleoptera', 'orthoptera', 'hemiptera', 'mantodea'].includes(
          order,
        );
      }
      return false;

    case 'no-bones':
      return phylum !== 'chordata';

    case 'warm-blooded':
      return cls === 'Mammalia' || cls === 'Aves';

    case 'camouflage':
      return /\b(camouflage|disguise|mimic|blend|invisible|transparent|translucent|see-through|change color|changes color|color-changing|leaf|orchid|glass frog|chameleon|cuttlefish|octopus)\b/.test(
        text,
      );

    default:
      return false;
  }
}

export interface TraitHighlightResult {
  trait: TraitLensDefinition;
  matchingSpeciesIds: Set<string>;
  matchingNodeIds: Set<string>;
  expandedNodeIds: Set<string>;
  matchingCount: number;
  classCount: number;
}

/**
 * Computes all matching species, ancestor branch IDs, and expanded nodes for a Trait Lens.
 */
export function computeTraitHighlight(
  root: TreeNode,
  traitId: TraitLensId,
): TraitHighlightResult | null {
  if (traitId === 'all') return null;
  const trait = TRAIT_LENSES.find((t) => t.id === traitId);
  if (!trait) return null;

  const matchingSpeciesIds = new Set<string>();
  const matchingNodeIds = new Set<string>();
  const expandedNodeIds = new Set<string>();
  const matchingClasses = new Set<string>();

  const walk = (node: TreeNode) => {
    if (node.rank === 'species' && node.speciesRecord) {
      if (speciesMatchesTrait(node.speciesRecord, traitId)) {
        matchingSpeciesIds.add(node.speciesRecord.id);
        matchingClasses.add(node.speciesRecord.class || 'Unclassified');
        for (const ancestorId of node.pathIds) {
          matchingNodeIds.add(ancestorId);
          if (ancestorId !== node.id) {
            expandedNodeIds.add(ancestorId);
          }
        }
      }
      return;
    }

    for (const child of node.children) {
      walk(child);
    }
  };

  walk(root);

  return {
    trait,
    matchingSpeciesIds,
    matchingNodeIds,
    expandedNodeIds,
    matchingCount: matchingSpeciesIds.size,
    classCount: matchingClasses.size,
  };
}

/**
 * Returns a kid-friendly Mystery Clue for Build mode without leaking any taxonomy
 * rank labels or Latin clade names (Kingdom, Phylum, Class, Order, Family, Genus).
 */
export function getMysteryClueForAnimal(species: SpeciesRecord): string {
  const forbiddenTerms = [
    species.kingdom,
    species.phylum,
    species.class,
    species.order,
    species.family,
    species.genus,
    'kingdom',
    'phylum',
    'class',
    'order',
    'family',
  ]
    .map((t) => (t ?? '').trim().toLowerCase())
    .filter((t) => t.length >= 3);

  const sentences = species.clues
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const cleanSentence = sentences.find((sentence) => {
    const lower = sentence.toLowerCase();
    return !forbiddenTerms.some((term) => new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i').test(lower));
  });

  if (cleanSentence) {
    return cleanSentence;
  }

  // Fallback: scrub any matching clade token from the first sentence
  let fallback = getFirstSentence(species.clues) || `Lives in ${species.habitat.toLowerCase()}.`;
  for (const term of forbiddenTerms) {
    fallback = fallback.replace(new RegExp(`\\b${escapeRegExp(term)}\\b`, 'gi'), 'related group');
  }
  return fallback;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
