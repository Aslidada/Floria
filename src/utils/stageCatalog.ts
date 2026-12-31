import type { SpeciesRecord, TaxonomyRank, TreeNode } from '../types/species';
import { getClassPalette } from './classColors';
import { RANK_DISPLAY } from './taxonomy';
import type { PathComparisonResult } from './taxonomy';

export type StageVisualForm =
  | 'enigmatic_cell'
  | 'cell_cluster'
  | 'chordate_spine'
  | 'arthropod_armor'
  | 'mollusk_mantle'
  | 'cnidarian_bell'
  | 'sponge_pores'
  | 'echinoderm_star'
  | 'tardigrade_body'
  | 'mammal_warm'
  | 'bird_wings'
  | 'reptile_scales'
  | 'amphibian_webbed'
  | 'rayfin_fish'
  | 'shark_cartilage'
  | 'cephalopod_arms'
  | 'insect_sixlegs'
  | 'crustacean_claws'
  | 'arachnid_eightlegs'
  | 'gastropod_shell'
  | 'bivalve_shells'
  | 'coral_polyp'
  | 'urchin_spines'
  | 'annelid_rings'
  | 'species_portrait'
  | 'mystery_slot';

export type StageMotionStyle =
  | 'pulse'
  | 'divide'
  | 'undulate'
  | 'scurry'
  | 'ripple'
  | 'float'
  | 'flutter'
  | 'glide';

export interface StageCatalogEntry {
  key: string;
  rank: TaxonomyRank;
  label: string;
  visualForm: StageVisualForm;
  motionStyle: StageMotionStyle;
  headline: string;
  story: string;
}

export interface StageCatalogFile {
  version: number;
  stages: StageCatalogEntry[];
}

export type StageCatalogMap = Record<string, StageCatalogEntry>;

export interface ResolvedStageVisual {
  rank: TaxonomyRank;
  rankLabel: string;
  label: string;
  visualForm: StageVisualForm;
  motionStyle: StageMotionStyle;
  headline: string;
  story: string;
  accentColor: string;
  softBgColor: string;
  speciesRecord?: SpeciesRecord;
  isBuildUnplaced?: boolean;
}

export const FALLBACK_STAGE_ENTRIES: StageCatalogEntry[] = [
  {
    key: 'root:Life',
    rank: 'root',
    label: 'Life',
    visualForm: 'enigmatic_cell',
    motionStyle: 'pulse',
    headline: 'A spark of living cells',
    story: 'Every living creature on Earth traces back to tiny, ancient single cells drifting in warm seas.',
  },
  {
    key: 'kingdom:Animalia',
    rank: 'kingdom',
    label: 'Animalia',
    visualForm: 'cell_cluster',
    motionStyle: 'divide',
    headline: 'Cells team up and move',
    story: 'In Kingdom Animalia, many specialized cells join together into a living body that senses and explores its world.',
  },
  {
    key: 'phylum:Chordata',
    rank: 'phylum',
    label: 'Chordata',
    visualForm: 'chordate_spine',
    motionStyle: 'undulate',
    headline: 'A flexible backbone forms',
    story: 'Chordates grow an internal supporting rod along their back for swimming, walking, or flying.',
  },
  {
    key: 'class:Mammalia',
    rank: 'class',
    label: 'Mammalia',
    visualForm: 'mammal_warm',
    motionStyle: 'pulse',
    headline: 'Warm-blooded with fur or hair',
    story: 'Mammals stay warm from the inside, grow hair or fur, and nourish their young with milk.',
  },
  {
    key: 'class:Aves',
    rank: 'class',
    label: 'Aves',
    visualForm: 'bird_wings',
    motionStyle: 'flutter',
    headline: 'Feathers and lightweight wings',
    story: 'Birds transform scales into intricate feathers built for soaring skies or diving through waves.',
  },
];

export function buildStageCatalogMap(entries: StageCatalogEntry[]): StageCatalogMap {
  const map: StageCatalogMap = {};
  for (const entry of entries) {
    map[entry.key.toLowerCase()] = entry;
  }
  return map;
}

export const DEFAULT_STAGE_CATALOG_MAP: StageCatalogMap = buildStageCatalogMap(FALLBACK_STAGE_ENTRIES);

const CLASS_DEFAULT_VISUAL: Record<string, { form: StageVisualForm; motion: StageMotionStyle }> = {
  mammalia: { form: 'mammal_warm', motion: 'pulse' },
  aves: { form: 'bird_wings', motion: 'flutter' },
  reptilia: { form: 'reptile_scales', motion: 'undulate' },
  amphibia: { form: 'amphibian_webbed', motion: 'ripple' },
  actinopterygii: { form: 'rayfin_fish', motion: 'glide' },
  chondrichthyes: { form: 'shark_cartilage', motion: 'glide' },
  cephalopoda: { form: 'cephalopod_arms', motion: 'ripple' },
  insecta: { form: 'insect_sixlegs', motion: 'flutter' },
  malacostraca: { form: 'crustacean_claws', motion: 'scurry' },
  asteroidea: { form: 'echinoderm_star', motion: 'pulse' },
  demospongiae: { form: 'sponge_pores', motion: 'ripple' },
  eutardigrada: { form: 'tardigrade_body', motion: 'scurry' },
  hydrozoa: { form: 'cnidarian_bell', motion: 'float' },
  scyphozoa: { form: 'cnidarian_bell', motion: 'float' },
  arachnida: { form: 'arachnid_eightlegs', motion: 'scurry' },
  gastropoda: { form: 'gastropod_shell', motion: 'ripple' },
  bivalvia: { form: 'bivalve_shells', motion: 'pulse' },
  anthozoa: { form: 'coral_polyp', motion: 'float' },
  echinoidea: { form: 'urchin_spines', motion: 'pulse' },
  polychaeta: { form: 'annelid_rings', motion: 'ripple' },
  clitellata: { form: 'annelid_rings', motion: 'undulate' },
};

const CLADE_DEFAULT_VISUAL: Record<string, { form: StageVisualForm; motion: StageMotionStyle }> = {
  bilateria: { form: 'cell_cluster', motion: 'undulate' },
  deuterostomia: { form: 'echinoderm_star', motion: 'pulse' },
  vertebrata: { form: 'chordate_spine', motion: 'undulate' },
  tetrapoda: { form: 'amphibian_webbed', motion: 'ripple' },
  amniota: { form: 'reptile_scales', motion: 'pulse' },
  sauropsida: { form: 'reptile_scales', motion: 'undulate' },
  lepidosauria: { form: 'reptile_scales', motion: 'undulate' },
  archosauria: { form: 'bird_wings', motion: 'glide' },
  dinosauria: { form: 'bird_wings', motion: 'flutter' },
  synapsida: { form: 'mammal_warm', motion: 'pulse' },
  afrotheria: { form: 'mammal_warm', motion: 'pulse' },
  whippomorpha: { form: 'mammal_warm', motion: 'glide' },
  protostomia: { form: 'arthropod_armor', motion: 'scurry' },
  ecdysozoa: { form: 'arthropod_armor', motion: 'scurry' },
  lophotrochozoa: { form: 'mollusk_mantle', motion: 'ripple' },
};

/**
 * Resolves the morphing visual archetype and evolutionary story caption for any tree node,
 * checking exact catalog key -> clade default -> class visual inheritance -> safe default
 * so newly added species or clades always render a meaningful stage.
 */
export function resolveStageVisual(
  node: TreeNode,
  catalog: StageCatalogMap,
  options?: {
    accentOverride?: string;
    softBgOverride?: string;
    isBuildUnplaced?: boolean;
  },
): ResolvedStageVisual {
  const palette = node.className ? getClassPalette(node.className) : null;
  const accentColor =
    options?.accentOverride ?? (node.rank === 'root' ? '#0F766E' : palette?.accent ?? '#0F766E');
  const softBgColor = options?.softBgOverride ?? palette?.hexBg ?? '#F0FDFA';

  if (node.rank === 'species') {
    if (options?.isBuildUnplaced) {
      return {
        rank: 'species',
        rankLabel: 'Open branch',
        label: 'Mystery animal',
        visualForm: 'mystery_slot',
        motionStyle: 'pulse',
        headline: 'Ready for its animal card',
        story: 'This branch is all set—pick the matching animal card from the tray below to complete it!',
        accentColor,
        softBgColor,
        isBuildUnplaced: true,
      };
    }

    const sp = node.speciesRecord;
    const firstSentence = sp?.clues?.match(/^.+?[.!?](?:\s|$)/)?.[0]?.trim() ?? sp?.clues ?? '';
    return {
      rank: 'species',
      rankLabel: RANK_DISPLAY.species,
      label: node.label,
      visualForm: 'species_portrait',
      motionStyle: 'pulse',
      headline: sp ? `${sp.genus} ${sp.species}` : node.label,
      story: firstSentence || `${node.label} lives in ${sp?.habitat ?? 'the wild'}.`,
      accentColor,
      softBgColor,
      speciesRecord: sp,
    };
  }

  const exactKey = `${node.rank}:${node.label}`.toLowerCase();
  const exactMatch = catalog[exactKey];
  if (exactMatch) {
    return {
      rank: node.rank,
      rankLabel: RANK_DISPLAY[node.rank],
      label: node.label,
      visualForm: exactMatch.visualForm,
      motionStyle: exactMatch.motionStyle,
      headline: exactMatch.headline,
      story: exactMatch.story,
      accentColor,
      softBgColor,
    };
  }

  // Dedicated visual archetype for evolutionary clades (e.g., Sauropsida, Archosauria, Dinosauria)
  const cladeFallback =
    node.rank === 'clade' ? CLADE_DEFAULT_VISUAL[node.label.toLowerCase()] : undefined;

  // Inherit animated body form from the node's Class (for Orders & Families without custom entries)
  const classKey = node.className ? `class:${node.className}`.toLowerCase() : '';
  const classCatalogEntry = classKey ? catalog[classKey] : undefined;
  const classFallback = node.className
    ? CLASS_DEFAULT_VISUAL[node.className.toLowerCase()]
    : undefined;

  const inheritedForm: StageVisualForm =
    cladeFallback?.form ??
    classCatalogEntry?.visualForm ??
    classFallback?.form ??
    (node.rank === 'kingdom' ? 'cell_cluster' : 'chordate_spine');
  const inheritedMotion: StageMotionStyle =
    cladeFallback?.motion ??
    classCatalogEntry?.motionStyle ??
    classFallback?.motion ??
    'pulse';

  const count = node.speciesList.length;
  const rankWord = RANK_DISPLAY[node.rank];
  const exploreLabel = count === 1 ? '1 animal to explore' : `${count} animals to explore`;

  const generatedStory =
    node.summary ??
    (node.rank === 'order'
      ? `Order ${node.label} gathers ${exploreLabel} sharing distinctive body habits and traits.`
      : node.rank === 'family'
        ? `Family ${node.label} brings close cousins together—animals here share very similar shapes and ways of life.`
        : node.rank === 'genus'
          ? `Genus ${node.label} is like a shared scientific surname—uniting ${exploreLabel} that are closest kin.`
          : `${rankWord} ${node.label} marks a unique branch on the Tree of Life.`);

  return {
    rank: node.rank,
    rankLabel: rankWord,
    label: node.label,
    visualForm: inheritedForm,
    motionStyle: inheritedMotion,
    headline:
      node.commonName && node.commonName.toLowerCase() !== node.label.toLowerCase()
        ? node.commonName
        : node.rank === 'genus'
          ? `Closest kin in ${node.label}`
          : node.rank === 'family'
            ? `Close cousins in ${node.label}`
            : node.rank === 'order'
              ? `Specialists of ${node.label}`
              : `${rankWord}: ${node.label}`,
    story: generatedStory,
    accentColor,
    softBgColor,
  };
}

export interface ActiveStagePresentation {
  mode: 'single' | 'split';
  primary: ResolvedStageVisual;
  secondary?: ResolvedStageVisual;
  primaryBranchName?: string;
  secondaryBranchName?: string;
  additionalCount?: number;
}

/**
 * Selects what the Floating Stage Viewer should display at the current animation depth:
 * - Single morphing creature on shared branches or general tree growth
 * - Dual side-by-side morphing creatures once a two-animal comparison splits apart!
 */
export function resolveActiveStagePresentation(
  root: TreeNode,
  expandedIds: Set<string>,
  targetDepth: number,
  catalog: StageCatalogMap,
  options?: {
    comparison?: PathComparisonResult | null;
    isBuildMode?: boolean;
    placedBySlotId?: Record<string, SpeciesRecord>;
  },
): ActiveStagePresentation {
  const nodesAtDepth: TreeNode[] = [];
  const walk = (node: TreeNode, depth: number) => {
    if (depth === targetDepth) {
      nodesAtDepth.push(node);
      return;
    }
    if (node.rank !== 'species' && expandedIds.has(node.id)) {
      for (const child of node.children) {
        walk(child, depth + 1);
      }
    }
  };
  walk(root, 0);

  const comparison = options?.comparison ?? null;
  if (comparison && !comparison.sameSpecies) {
    const sharedNode = nodesAtDepth.find((n) => comparison.sharedNodeIds.has(n.id));
    if (sharedNode) {
      return {
        mode: 'single',
        primary: resolveStageVisual(sharedNode, catalog, {
          accentOverride: '#0F766E',
          softBgOverride: '#F0FDFA',
        }),
      };
    }

    const nodeA = nodesAtDepth.find((n) => comparison.branchANodeIds.has(n.id));
    const nodeB = nodesAtDepth.find((n) => comparison.branchBNodeIds.has(n.id));

    if (nodeA && nodeB) {
      return {
        mode: 'split',
        primary: resolveStageVisual(nodeA, catalog, {
          accentOverride: '#D97706',
          softBgOverride: '#FFFBEB',
        }),
        secondary: resolveStageVisual(nodeB, catalog, {
          accentOverride: '#4F46E5',
          softBgOverride: '#EEF2FF',
        }),
        primaryBranchName: comparison.speciesA.name,
        secondaryBranchName: comparison.speciesB.name,
      };
    }
  }

  const representative = nodesAtDepth[0] ?? root;
  const isBuildUnplaced = Boolean(
    options?.isBuildMode &&
      representative.rank === 'species' &&
      !options?.placedBySlotId?.[representative.id],
  );

  return {
    mode: 'single',
    primary: resolveStageVisual(representative, catalog, { isBuildUnplaced }),
    additionalCount: Math.max(0, nodesAtDepth.length - 1),
  };
}
