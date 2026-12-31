import type { SpeciesRecord, TaxonomyRank, TreeNode } from '../types/species';
import { getTaxonMeta } from '../data/taxonomyRegistry';

export const ROOT_ID = 'root';

export const RANK_DISPLAY: Record<TaxonomyRank, string> = {
  root: 'Root',
  kingdom: 'Kingdom',
  phylum: 'Phylum',
  class: 'Class',
  order: 'Order',
  family: 'Family',
  genus: 'Genus',
  clade: 'Common Ancestor',
  species: 'Species',
};

type LinearTaxonRank = 'kingdom' | 'phylum' | 'class' | 'order' | 'family' | 'genus';

const FAMILY_LEVELS: Array<{
  rank: Exclude<LinearTaxonRank, 'genus'>;
  field: 'kingdom' | 'phylum' | 'class' | 'order' | 'family';
}> = [
  { rank: 'kingdom', field: 'kingdom' },
  { rank: 'phylum', field: 'phylum' },
  { rank: 'class', field: 'class' },
  { rank: 'order', field: 'order' },
  { rank: 'family', field: 'family' },
];

const FULL_CLASSIFICATION_LEVELS: Array<{
  rank: LinearTaxonRank;
  field: LinearTaxonRank;
}> = [...FAMILY_LEVELS, { rank: 'genus', field: 'genus' }];

export function normalizeRankValue(value: string | null | undefined): string {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : 'Unclassified';
}

export function formatLatinName(species: SpeciesRecord): string {
  const genus = (species.genus ?? '').trim();
  const sp = (species.species ?? '').trim();
  if (!genus && !sp) return 'Species unknown';
  if (!sp) return genus;
  return `${genus} ${sp}`;
}

export function getFirstSentence(text: string): string {
  const cleaned = text.trim();
  if (!cleaned) return '';
  const match = cleaned.match(/^.+?[.!?](?:\s|$)/);
  return match ? match[0].trim() : cleaned;
}

export function getFamilyBranchKey(species: SpeciesRecord): string {
  return FAMILY_LEVELS.map((l) => normalizeRankValue(species[l.field])).join('>');
}

export interface SpeciesLadderStep {
  rank: TaxonomyRank;
  rankLabel: string;
  value: string;
  commonName?: string;
  italic?: boolean;
}

export function getSpeciesPathLadder(species: SpeciesRecord): SpeciesLadderStep[] {
  const kingdom = normalizeRankValue(species.kingdom);
  const phylum = normalizeRankValue(species.phylum);
  const cls = normalizeRankValue(species.class);
  const order = normalizeRankValue(species.order);
  const family = normalizeRankValue(species.family);
  const genus = normalizeRankValue(species.genus);

  return [
    {
      rank: 'root',
      rankLabel: 'Root',
      value: 'Life',
      commonName: getTaxonMeta('root', 'Life')?.commonName,
    },
    {
      rank: 'kingdom',
      rankLabel: 'Kingdom',
      value: kingdom,
      commonName: getTaxonMeta('kingdom', kingdom)?.commonName,
    },
    {
      rank: 'phylum',
      rankLabel: 'Phylum',
      value: phylum,
      commonName: getTaxonMeta('phylum', phylum)?.commonName,
    },
    {
      rank: 'class',
      rankLabel: 'Class',
      value: cls,
      commonName: getTaxonMeta('class', cls)?.commonName,
    },
    {
      rank: 'order',
      rankLabel: 'Order',
      value: order,
      commonName: getTaxonMeta('order', order)?.commonName,
    },
    {
      rank: 'family',
      rankLabel: 'Family',
      value: family,
      commonName: getTaxonMeta('family', family)?.commonName,
    },
    {
      rank: 'genus',
      rankLabel: 'Genus',
      value: genus,
      commonName: getTaxonMeta('genus', genus)?.commonName,
      italic: true,
    },
    {
      rank: 'species',
      rankLabel: 'Species',
      value: formatLatinName(species),
      italic: true,
    },
  ];
}

function sortNodes(nodes: TreeNode[]): TreeNode[] {
  return [...nodes].sort((a, b) => {
    if (a.label === 'Unclassified' && b.label !== 'Unclassified') return 1;
    if (b.label === 'Unclassified' && a.label !== 'Unclassified') return -1;
    return a.label.localeCompare(b.label);
  });
}

export interface BuildTaxonomyTreeOptions {
  /** Include the Genus level between Family and Species (default: true; set false for Family-level Build game) */
  includeGenus?: boolean;
}

export function buildTaxonomyTree(
  speciesList: SpeciesRecord[],
  options: BuildTaxonomyTreeOptions = {},
): TreeNode {
  const includeGenus = options.includeGenus ?? true;
  const levels = includeGenus ? FULL_CLASSIFICATION_LEVELS : FAMILY_LEVELS;
  const rootMeta = getTaxonMeta('root', 'Life');

  const root: TreeNode = {
    id: ROOT_ID,
    rank: 'root',
    nodeKind: 'rank',
    label: 'Life',
    commonName: rootMeta?.commonName,
    summary: rootMeta?.kidSummary,
    realWorldScale: rootMeta?.realWorldScale,
    className: null,
    pathIds: [ROOT_ID],
    speciesList: [...speciesList],
    children: [],
  };

  const nodeMap = new Map<string, TreeNode>();
  nodeMap.set(ROOT_ID, root);

  for (const animal of speciesList) {
    let parent = root;
    const pathSegments: string[] = [];
    const normalizedClass = normalizeRankValue(animal.class);

    for (const level of levels) {
      const value = normalizeRankValue(animal[level.field]);
      pathSegments.push(value);
      const nodeId = `${level.rank}:${pathSegments.join('>')}`;

      let current = nodeMap.get(nodeId);
      if (!current) {
        const isAtOrBelowClass =
          level.rank === 'class' ||
          level.rank === 'order' ||
          level.rank === 'family' ||
          level.rank === 'genus';
        const meta = getTaxonMeta(level.rank, value);
        current = {
          id: nodeId,
          rank: level.rank,
          nodeKind: 'rank',
          label: value,
          commonName: meta?.commonName,
          summary: meta?.kidSummary,
          realWorldScale: meta?.realWorldScale,
          className: isAtOrBelowClass ? normalizedClass : null,
          pathIds: [...parent.pathIds, nodeId],
          speciesList: [],
          children: [],
        };
        nodeMap.set(nodeId, current);
        parent.children.push(current);
      }

      current.speciesList.push(animal);
      parent = current;
    }

    const leafId = `species:${animal.id}`;
    const leafNode: TreeNode = {
      id: leafId,
      rank: 'species',
      nodeKind: 'rank',
      label: animal.name,
      className: normalizedClass,
      pathIds: [...parent.pathIds, leafId],
      speciesList: [animal],
      speciesRecord: animal,
      children: [],
    };
    parent.children.push(leafNode);
  }

  const sortRecursive = (node: TreeNode) => {
    node.children = sortNodes(node.children);
    for (const child of node.children) {
      if (child.children.length > 0) {
        sortRecursive(child);
      }
    }
  };
  sortRecursive(root);

  return root;
}

export function getInitialExpandedIds(): Set<string> {
  return new Set([ROOT_ID]);
}

/**
 * Kid-friendly default expansion for Classification mode: opens Life and Animal Kingdom
 * so children immediately see the major animal groups instead of only two starter boxes.
 */
export function getDefaultExploreExpandedIds(root: TreeNode): Set<string> {
  const expanded = new Set<string>([ROOT_ID]);
  const animalia = root.children.find((c) => c.label.toLowerCase() === 'animalia');
  if (animalia) {
    expanded.add(animalia.id);
  }
  return expanded;
}

export function getAllExpandableNodeIds(root: TreeNode): Set<string> {
  const ids = new Set<string>();
  const walk = (node: TreeNode) => {
    if (node.rank !== 'species') {
      ids.add(node.id);
      for (const child of node.children) {
        walk(child);
      }
    }
  };
  walk(root);
  return ids;
}

export function findNodeById(root: TreeNode, id: string): TreeNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  return null;
}

export function findSpeciesNode(root: TreeNode, speciesId: string): TreeNode | null {
  return findNodeById(root, `species:${speciesId}`);
}

/**
 * Toggles expansion for a node. When expanding a Family node, automatically opens
 * single-animal Genus children so kids see the Genus rank without extra clicks,
 * while keeping multi-species Genera (like Panthera with 6 big cats) clickable.
 * Also steps smoothly across single-child ancestor bridges (e.g. Chordata -> Vertebrata,
 * Synapsida -> Mammalia, Dinosauria -> Aves) so kids see both boxes with zero extra clicks.
 */
export function getAutoExpandedIdsOnToggle(
  root: TreeNode,
  currentExpanded: Set<string>,
  nodeId: string,
): Set<string> {
  const next = new Set(currentExpanded);
  if (next.has(nodeId)) {
    next.delete(nodeId);
    return next;
  }

  next.add(nodeId);
  const target = findNodeById(root, nodeId);
  if (!target) {
    return next;
  }

  if (target.rank === 'family') {
    for (const child of target.children) {
      if (child.rank === 'genus' && child.children.length === 1) {
        next.add(child.id);
      }
    }
    return next;
  }

  let cursor = target;
  while (cursor.children.length === 1) {
    const onlyChild = cursor.children[0];
    if (
      (cursor.rank === 'phylum' && onlyChild.rank === 'clade') ||
      (cursor.rank === 'clade' && onlyChild.rank === 'class')
    ) {
      next.add(onlyChild.id);
      cursor = onlyChild;
    } else {
      break;
    }
  }

  return next;
}

export interface PathComparisonResult {
  speciesA: SpeciesRecord;
  speciesB: SpeciesRecord;
  sameSpecies: boolean;
  sharedNodeIds: Set<string>;
  branchANodeIds: Set<string>;
  branchBNodeIds: Set<string>;
  expandedNodeIds: Set<string>;
  deepestSharedNode: TreeNode;
  splitRankLabel: string;
  splitNameA: string;
  splitNameB: string;
  statusMessage: string;
}

function getRankLowerName(rank: TaxonomyRank): string {
  if (rank === 'clade') return 'evolutionary branch';
  return rank;
}

function formatNodePhrase(node: TreeNode): string {
  if (node.commonName && node.commonName.toLowerCase() !== node.label.toLowerCase()) {
    return `${node.label} (${node.commonName})`;
  }
  return node.label;
}

export function computePathComparison(
  root: TreeNode,
  speciesIdA: string,
  speciesIdB: string,
): PathComparisonResult | null {
  const nodeA = findSpeciesNode(root, speciesIdA);
  const nodeB = findSpeciesNode(root, speciesIdB);
  if (!nodeA || !nodeB || !nodeA.speciesRecord || !nodeB.speciesRecord) {
    return null;
  }

  const speciesA = nodeA.speciesRecord;
  const speciesB = nodeB.speciesRecord;

  const pathNodesA = nodeA.pathIds
    .map((id) => findNodeById(root, id))
    .filter((n): n is TreeNode => n !== null);
  const pathNodesB = nodeB.pathIds
    .map((id) => findNodeById(root, id))
    .filter((n): n is TreeNode => n !== null);

  const sharedNodeIds = new Set<string>();
  const branchANodeIds = new Set<string>();
  const branchBNodeIds = new Set<string>();
  const expandedNodeIds = new Set<string>();

  if (speciesIdA === speciesIdB) {
    for (const node of pathNodesA) {
      sharedNodeIds.add(node.id);
      if (node.rank !== 'species') {
        expandedNodeIds.add(node.id);
      }
    }
    return {
      speciesA,
      speciesB,
      sameSpecies: true,
      sharedNodeIds,
      branchANodeIds,
      branchBNodeIds,
      expandedNodeIds,
      deepestSharedNode: nodeA,
      splitRankLabel: '',
      splitNameA: speciesA.name,
      splitNameB: speciesB.name,
      statusMessage: `You chose ${speciesA.name} twice — pick a second animal to see where their branches meet and split.`,
    };
  }

  let divergenceIndex = 0;
  const minLen = Math.min(pathNodesA.length, pathNodesB.length);
  while (divergenceIndex < minLen && pathNodesA[divergenceIndex].id === pathNodesB[divergenceIndex].id) {
    const sharedNode = pathNodesA[divergenceIndex];
    sharedNodeIds.add(sharedNode.id);
    if (sharedNode.rank !== 'species') {
      expandedNodeIds.add(sharedNode.id);
    }
    divergenceIndex += 1;
  }

  const deepestSharedNode = pathNodesA[Math.max(0, divergenceIndex - 1)];
  const splitNodeA = pathNodesA[divergenceIndex];
  const splitNodeB = pathNodesB[divergenceIndex];

  for (let i = divergenceIndex; i < pathNodesA.length; i += 1) {
    branchANodeIds.add(pathNodesA[i].id);
    if (pathNodesA[i].rank !== 'species') {
      expandedNodeIds.add(pathNodesA[i].id);
    }
  }
  for (let i = divergenceIndex; i < pathNodesB.length; i += 1) {
    branchBNodeIds.add(pathNodesB[i].id);
    if (pathNodesB[i].rank !== 'species') {
      expandedNodeIds.add(pathNodesB[i].id);
    }
  }

  const splitRankLabel = splitNodeA ? getRankLowerName(splitNodeA.rank) : 'species';
  const splitNameA =
    splitNodeA?.rank === 'species'
      ? formatLatinName(speciesA)
      : splitNodeA
        ? splitNodeA.label
        : speciesA.name;
  const splitNameB =
    splitNodeB?.rank === 'species'
      ? formatLatinName(speciesB)
      : splitNodeB
        ? splitNodeB.label
        : speciesB.name;

  const splitDisplayA =
    splitNodeA && splitNodeA.rank !== 'species' ? formatNodePhrase(splitNodeA) : splitNameA;
  const splitDisplayB =
    splitNodeB && splitNodeB.rank !== 'species' ? formatNodePhrase(splitNodeB) : splitNameB;

  const sharedRankText =
    deepestSharedNode.rank === 'root'
      ? 'Life'
      : `${RANK_DISPLAY[deepestSharedNode.rank]} ${formatNodePhrase(deepestSharedNode)}`;

  const hasMixedSplitRanks = Boolean(splitNodeA && splitNodeB && splitNodeA.rank !== splitNodeB.rank);
  const splitClause = hasMixedSplitRanks
    ? `Their branches split into ${splitDisplayA} and ${splitDisplayB}.`
    : `Their branches split at the ${splitRankLabel}: ${splitDisplayA} and ${splitDisplayB}.`;

  const statusMessage =
    deepestSharedNode.rank === 'root'
      ? `${speciesA.name} and ${speciesB.name} share the path at Life. ${splitClause}`
      : `${speciesA.name} and ${speciesB.name} share the path from Life down to ${sharedRankText}. ${splitClause}`;

  return {
    speciesA,
    speciesB,
    sameSpecies: false,
    sharedNodeIds,
    branchANodeIds,
    branchBNodeIds,
    expandedNodeIds,
    deepestSharedNode,
    splitRankLabel,
    splitNameA,
    splitNameB,
    statusMessage,
  };
}

/**
 * Returns a clean pruned tree containing ONLY the direct paths of a two-animal
 * comparison (shared trunk + Animal A's branch + Animal B's branch).
 */
export function pruneTreeToComparison(
  root: TreeNode,
  comparison: PathComparisonResult,
): TreeNode {
  const allowedIds = new Set<string>([
    ...comparison.sharedNodeIds,
    ...comparison.branchANodeIds,
    ...comparison.branchBNodeIds,
  ]);

  const clonePruned = (node: TreeNode): TreeNode => ({
    ...node,
    children: node.children.filter((child) => allowedIds.has(child.id)).map(clonePruned),
  });

  return clonePruned(root);
}

/**
 * Computes the deepest visible depth (0 = root) given the current expanded node IDs.
 */
export function getMaxVisibleDepth(root: TreeNode, expandedIds: Set<string>): number {
  let maxDepth = 0;
  const walk = (node: TreeNode, depth: number) => {
    if (depth > maxDepth) maxDepth = depth;
    if (node.rank !== 'species' && expandedIds.has(node.id)) {
      for (const child of node.children) {
        walk(child, depth + 1);
      }
    }
  };
  walk(root, 0);
  return maxDepth;
}

/**
 * Produces a short, kid-friendly caption for a given depth during the step-by-step
 * tree growth animation (e.g. "Step 4 of 7 · Class: Aves & Mammalia").
 */
export function getDepthStepSummary(
  root: TreeNode,
  expandedIds: Set<string>,
  targetDepth: number,
  maxDepth: number,
  isBuildMode = false,
): string {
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

  const stepNum = Math.min(targetDepth + 1, maxDepth + 1);
  const totalSteps = maxDepth + 1;
  if (nodesAtDepth.length === 0) {
    return `Step ${stepNum} of ${totalSteps}`;
  }

  const rankLabel = RANK_DISPLAY[nodesAtDepth[0].rank];
  if (isBuildMode && nodesAtDepth[0].rank === 'species') {
    return `Step ${stepNum} of ${totalSteps} · ${nodesAtDepth.length} Open branches ready`;
  }

  const labels = nodesAtDepth.map((n) => n.label);
  if (labels.length === 1) {
    return `Step ${stepNum} of ${totalSteps} · ${rankLabel}: ${labels[0]}`;
  }
  if (labels.length === 2) {
    return `Step ${stepNum} of ${totalSteps} · ${rankLabel}: ${labels[0]} & ${labels[1]}`;
  }
  return `Step ${stepNum} of ${totalSteps} · ${rankLabel}: ${labels[0]}, ${labels[1]} + ${labels.length - 2} more`;
}

export const ANIMATION_SPEED_OPTIONS = [0.25, 0.5, 0.75, 1, 1.25] as const;
export type AnimationSpeed = (typeof ANIMATION_SPEED_OPTIONS)[number];

export interface AnimationTimings {
  stepMs: number;
  preZoomOutPauseMs: number;
  zoomOutHoldMs: number;
  lineDrawMs: number;
  cameraTransitionMs: number;
  bloomMs: number;
}

/**
 * Scales step-by-step growth animation timings inversely with the chosen speed multiplier
 * (0.25x to 1.25x; calibrated so 0.5x is 30% slower than the original half-speed pace).
 */
export function getAnimationTimings(speed: AnimationSpeed): AnimationTimings {
  const safeSpeed = speed > 0 ? speed : 1;
  return {
    stepMs: Math.round(1066 / safeSpeed),
    preZoomOutPauseMs: Math.round(884 / safeSpeed),
    zoomOutHoldMs: Math.round(1365 / safeSpeed),
    lineDrawMs: Math.round(650 / safeSpeed),
    cameraTransitionMs: Math.round(884 / safeSpeed),
    bloomMs: Math.round(624 / safeSpeed),
  };
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface BuildRoundDeal {
  roundSpecies: SpeciesRecord[];
  trayOrder: SpeciesRecord[];
}

/**
 * Picks 10 random animals for Build the Branch mode.
 * Guarantees two distinct Classes contribute 3 animals each (when available)
 * so several branches are shared, plus 4 varied animals from remaining classes.
 */
export function pickBuildRound(
  allSpecies: SpeciesRecord[],
  rng: () => number = Math.random,
  targetCount = 10,
): BuildRoundDeal {
  if (allSpecies.length <= targetCount) {
    const shuffled = shuffleArray(allSpecies, rng);
    return { roundSpecies: shuffled, trayOrder: shuffleArray(shuffled, rng) };
  }

  const byClass = new Map<string, SpeciesRecord[]>();
  for (const animal of allSpecies) {
    const cls = normalizeRankValue(animal.class);
    const list = byClass.get(cls) ?? [];
    list.push(animal);
    byClass.set(cls, list);
  }

  const eligibleClasses = Array.from(byClass.entries())
    .filter(([, list]) => list.length >= 3)
    .map(([cls]) => cls);

  const chosen: SpeciesRecord[] = [];
  const chosenIds = new Set<string>();
  const primaryClasses = new Set<string>();

  const shuffledEligible = shuffleArray(eligibleClasses, rng);
  for (const cls of shuffledEligible.slice(0, 2)) {
    primaryClasses.add(cls);
    const picked = shuffleArray(byClass.get(cls) ?? [], rng).slice(0, 3);
    for (const animal of picked) {
      chosen.push(animal);
      chosenIds.add(animal.id);
    }
  }

  // Prefer animals from other classes for the remaining 4 slots so rounds feel varied
  const otherClassAnimals = shuffleArray(
    allSpecies.filter((a) => !chosenIds.has(a.id) && !primaryClasses.has(normalizeRankValue(a.class))),
    rng,
  );
  for (const animal of otherClassAnimals) {
    if (chosen.length >= targetCount) break;
    chosen.push(animal);
    chosenIds.add(animal.id);
  }

  // Fallback if dataset had fewer than 4 animals outside the two primary classes
  if (chosen.length < targetCount) {
    const remaining = shuffleArray(
      allSpecies.filter((a) => !chosenIds.has(a.id)),
      rng,
    );
    for (const animal of remaining) {
      if (chosen.length >= targetCount) break;
      chosen.push(animal);
      chosenIds.add(animal.id);
    }
  }

  return {
    roundSpecies: chosen,
    trayOrder: shuffleArray(chosen, rng),
  };
}

export interface PlacementEvaluation {
  isCorrect: boolean;
  animal: SpeciesRecord;
  message: string;
  pathBreadcrumbs?: string[];
  firstClueSentence?: string;
  glowNodeIds?: string[];
}

export function evaluateBuildPlacement(
  animal: SpeciesRecord,
  slotParentFamilyNode: TreeNode,
): PlacementEvaluation {
  const referenceSpecies = slotParentFamilyNode.speciesList[0];
  if (!referenceSpecies) {
    return {
      isCorrect: false,
      animal,
      message: `Let's try another open branch for ${animal.name}.`,
    };
  }

  const animalBranchKey = getFamilyBranchKey(animal);
  const targetBranchKey = getFamilyBranchKey(referenceSpecies);

  if (animalBranchKey === targetBranchKey) {
    const breadcrumbs = [
      normalizeRankValue(animal.kingdom),
      normalizeRankValue(animal.phylum),
      normalizeRankValue(animal.class),
      normalizeRankValue(animal.order),
      normalizeRankValue(animal.family),
    ];
    return {
      isCorrect: true,
      animal,
      message: `${animal.name} belongs right here!`,
      pathBreadcrumbs: breadcrumbs,
      firstClueSentence: getFirstSentence(animal.clues),
      glowNodeIds: [...slotParentFamilyNode.pathIds],
    };
  }

  let deepestSharedRank: { label: string; value: string } | null = null;
  let splitRankLower = 'kingdom';

  for (const level of FAMILY_LEVELS) {
    const animalVal = normalizeRankValue(animal[level.field]);
    const targetVal = normalizeRankValue(referenceSpecies[level.field]);
    if (animalVal === targetVal) {
      deepestSharedRank = {
        label: RANK_DISPLAY[level.rank],
        value: animalVal,
      };
    } else {
      splitRankLower = level.rank;
      break;
    }
  }

  const gentleHint = deepestSharedRank
    ? `${animal.name} shares the ${deepestSharedRank.label} ${deepestSharedRank.value} with that branch, but they part ways at the ${splitRankLower}. Try a different branch.`
    : `${animal.name} connects at Life with that branch, but they part ways at the ${splitRankLower}. Try a different branch.`;

  return {
    isCorrect: false,
    animal,
    message: gentleHint,
  };
}
