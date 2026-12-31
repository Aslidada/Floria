import type { SpeciesRecord } from '../types/species';
import { getTaxonMeta } from '../data/taxonomyRegistry';

export const PASSPORT_STORAGE_KEY = 'taxonomy-explorer-passport-v1';

export interface PassportState {
  discoveredSpeciesIds: string[];
  comparedPairs: string[];
  exploredEras: number[];
  usedCommonAncestors: boolean;
  buildRoundsCompleted: number;
}

export interface PassportBadgeStatus {
  id: string;
  title: string;
  subtitle: string;
  howToEarn: string;
  unlocked: boolean;
  current: number;
  target: number;
  tone: 'emerald' | 'amber' | 'sky' | 'indigo' | 'rose' | 'teal';
}

export interface PhylumStampSummary {
  phylum: string;
  commonName: string;
  discoveredCount: number;
  totalCount: number;
}

export interface PassportProgressSummary {
  discoveredCount: number;
  totalSpeciesCount: number;
  phyla: PhylumStampSummary[];
  phylaDiscoveredCount: number;
  badges: PassportBadgeStatus[];
  unlockedBadgeCount: number;
  recentSpecies: SpeciesRecord[];
}

const CETACEAN_FAMILIES = new Set([
  'balaenidae',
  'balaenopteridae',
  'delphinidae',
  'monodontidae',
  'phocoenidae',
  'physeteridae',
  'platanistidae',
]);

export function createEmptyPassportState(): PassportState {
  return {
    discoveredSpeciesIds: [],
    comparedPairs: [],
    exploredEras: [],
    usedCommonAncestors: false,
    buildRoundsCompleted: 0,
  };
}

export function canonicalPairKey(idA: string, idB: string): string {
  return idA < idB ? `${idA}|${idB}` : `${idB}|${idA}`;
}

export function recordDiscoveredSpecies(state: PassportState, speciesId: string): PassportState {
  if (!speciesId) return state;
  if (state.discoveredSpeciesIds.includes(speciesId)) {
    // Move to the end so recentSpecies reflects the latest visit
    const reordered = state.discoveredSpeciesIds.filter((id) => id !== speciesId);
    return { ...state, discoveredSpeciesIds: [...reordered, speciesId] };
  }
  return {
    ...state,
    discoveredSpeciesIds: [...state.discoveredSpeciesIds, speciesId],
  };
}

export function recordComparedPair(
  state: PassportState,
  idA: string,
  idB: string,
): PassportState {
  if (!idA || !idB || idA === idB) return state;
  const key = canonicalPairKey(idA, idB);
  let next = recordDiscoveredSpecies(recordDiscoveredSpecies(state, idA), idB);
  if (!next.comparedPairs.includes(key)) {
    next = { ...next, comparedPairs: [...next.comparedPairs, key] };
  }
  return next;
}

export function recordExploredEra(state: PassportState, mya: number): PassportState {
  if (mya <= 0 || state.exploredEras.includes(mya)) return state;
  return {
    ...state,
    exploredEras: [...state.exploredEras, mya],
  };
}

export function recordCommonAncestorsUsed(state: PassportState): PassportState {
  if (state.usedCommonAncestors) return state;
  return { ...state, usedCommonAncestors: true };
}

export function recordBuildRoundCompleted(state: PassportState): PassportState {
  return {
    ...state,
    buildRoundsCompleted: state.buildRoundsCompleted + 1,
  };
}

export function evaluatePassportProgress(
  state: PassportState,
  speciesList: SpeciesRecord[],
): PassportProgressSummary {
  const byId = new Map(speciesList.map((s) => [s.id, s]));
  const discoveredValidIds = state.discoveredSpeciesIds.filter((id) => byId.has(id));
  const discoveredSet = new Set(discoveredValidIds);
  const discoveredSpecies = discoveredValidIds
    .map((id) => byId.get(id)!)
    .filter(Boolean);

  // Phylum stamp tracking across all phyla in the catalog
  const phylumTotals = new Map<string, number>();
  const phylumDiscovered = new Map<string, number>();
  for (const s of speciesList) {
    phylumTotals.set(s.phylum, (phylumTotals.get(s.phylum) ?? 0) + 1);
    if (discoveredSet.has(s.id)) {
      phylumDiscovered.set(s.phylum, (phylumDiscovered.get(s.phylum) ?? 0) + 1);
    }
  }

  const phyla: PhylumStampSummary[] = Array.from(phylumTotals.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([phylum, totalCount]) => ({
      phylum,
      commonName: getTaxonMeta('phylum', phylum)?.commonName ?? phylum,
      discoveredCount: phylumDiscovered.get(phylum) ?? 0,
      totalCount,
    }));

  const phylaDiscoveredCount = phyla.filter((p) => p.discoveredCount > 0).length;

  // Badge metrics
  const birdsFound = discoveredSpecies.filter((s) => s.class.toLowerCase() === 'aves').length;
  const crocsFound = discoveredSpecies.filter(
    (s) => s.order.toLowerCase() === 'crocodilia',
  ).length;
  const archosaurScore = Math.min(birdsFound, 2) + Math.min(crocsFound, 1);

  const hasHippo = discoveredSpecies.some((s) => s.family.toLowerCase() === 'hippopotamidae');
  const hasCetacean = discoveredSpecies.some((s) =>
    CETACEAN_FAMILIES.has(s.family.toLowerCase()),
  );
  const whippomorphaScore = (hasHippo ? 1 : 0) + (hasCetacean ? 1 : 0);

  const ancestorSteps =
    (state.usedCommonAncestors ? 1 : 0) + Math.min(discoveredSpecies.length, 4);

  const badges: PassportBadgeStatus[] = [
    {
      id: 'first-stamp',
      title: 'First Field Stamp',
      subtitle: 'Your naturalist journey begins!',
      howToEarn: 'Explore your first animal card on the Tree or Field Guide.',
      unlocked: discoveredSpecies.length >= 1,
      current: Math.min(discoveredSpecies.length, 1),
      target: 1,
      tone: 'emerald',
    },
    {
      id: 'living-dinosaur',
      title: 'Living Dinosaur Spotter',
      subtitle: 'Uncovered the Archosaur link!',
      howToEarn: 'Discover 2 birds and 1 crocodilian to trace living dinosaurs.',
      unlocked: birdsFound >= 2 && crocsFound >= 1,
      current: archosaurScore,
      target: 3,
      tone: 'amber',
    },
    {
      id: 'whale-hippo-detective',
      title: 'Whale & Hippo Detective',
      subtitle: 'Solved the Whippomorpha twist!',
      howToEarn: 'Discover or compare a hippo and any whale or dolphin.',
      unlocked: hasHippo && hasCetacean,
      current: whippomorphaScore,
      target: 2,
      tone: 'sky',
    },
    {
      id: 'cousin-sleuth',
      title: 'Surprising Cousin Sleuth',
      subtitle: 'Master of family-tree comparisons!',
      howToEarn: 'Compare 3 different pairs of animals on the Tree of Life.',
      unlocked: state.comparedPairs.length >= 3,
      current: Math.min(state.comparedPairs.length, 3),
      target: 3,
      tone: 'indigo',
    },
    {
      id: 'ancestor-tracker',
      title: 'Common Ancestor Tracker',
      subtitle: 'Read the deeper evolutionary map!',
      howToEarn: 'Turn on Show common ancestors and explore 4 animals.',
      unlocked: state.usedCommonAncestors && discoveredSpecies.length >= 4,
      current: ancestorSteps,
      target: 5,
      tone: 'teal',
    },
    {
      id: 'deep-time-traveler',
      title: 'Deep-Time Traveler',
      subtitle: 'Explored prehistoric Earth!',
      howToEarn: 'Travel to 3 different ancient eras in the Time Machine.',
      unlocked: state.exploredEras.length >= 3,
      current: Math.min(state.exploredEras.length, 3),
      target: 3,
      tone: 'amber',
    },
    {
      id: 'all-eight-phyla',
      title: '8-Phyla Explorer',
      subtitle: 'Visited every major animal branch!',
      howToEarn: 'Stamp at least 1 animal from all 8 phyla in the Animal Kingdom.',
      unlocked: phyla.length > 0 && phylaDiscoveredCount >= phyla.length,
      current: phylaDiscoveredCount,
      target: phyla.length || 8,
      tone: 'emerald',
    },
    {
      id: 'branch-builder',
      title: 'Master Branch Builder',
      subtitle: 'Placed a full 10-animal puzzle!',
      howToEarn: 'Complete a full round in Build the Branch Game.',
      unlocked: state.buildRoundsCompleted >= 1,
      current: Math.min(state.buildRoundsCompleted, 1),
      target: 1,
      tone: 'rose',
    },
  ];

  const unlockedBadgeCount = badges.filter((b) => b.unlocked).length;
  const recentSpecies = [...discoveredSpecies].reverse().slice(0, 8);

  return {
    discoveredCount: discoveredSpecies.length,
    totalSpeciesCount: speciesList.length,
    phyla,
    phylaDiscoveredCount,
    badges,
    unlockedBadgeCount,
    recentSpecies,
  };
}

export function getNewlyUnlockedBadges(
  prevState: PassportState,
  nextState: PassportState,
  speciesList: SpeciesRecord[],
): PassportBadgeStatus[] {
  const prevBadges = evaluatePassportProgress(prevState, speciesList).badges;
  const nextBadges = evaluatePassportProgress(nextState, speciesList).badges;
  const prevUnlocked = new Set(prevBadges.filter((b) => b.unlocked).map((b) => b.id));
  return nextBadges.filter((b) => b.unlocked && !prevUnlocked.has(b.id));
}

export function loadPassportState(): PassportState {
  if (typeof window === 'undefined') return createEmptyPassportState();
  try {
    const raw = window.localStorage.getItem(PASSPORT_STORAGE_KEY);
    if (!raw) return createEmptyPassportState();
    const parsed = JSON.parse(raw) as Partial<PassportState>;
    return {
      discoveredSpeciesIds: Array.isArray(parsed.discoveredSpeciesIds)
        ? parsed.discoveredSpeciesIds.filter((x): x is string => typeof x === 'string')
        : [],
      comparedPairs: Array.isArray(parsed.comparedPairs)
        ? parsed.comparedPairs.filter((x): x is string => typeof x === 'string')
        : [],
      exploredEras: Array.isArray(parsed.exploredEras)
        ? parsed.exploredEras.filter((x): x is number => typeof x === 'number')
        : [],
      usedCommonAncestors: Boolean(parsed.usedCommonAncestors),
      buildRoundsCompleted:
        typeof parsed.buildRoundsCompleted === 'number' && parsed.buildRoundsCompleted > 0
          ? Math.floor(parsed.buildRoundsCompleted)
          : 0,
    };
  } catch {
    return createEmptyPassportState();
  }
}

export function savePassportState(state: PassportState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PASSPORT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully
  }
}
