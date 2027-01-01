import type { SpeciesRecord, TreeNode } from '../../types/species';
import { getClassPalette } from '../../utils/classColors';
import type { PathComparisonResult } from '../../utils/taxonomy';
import type { Point } from '../../utils/cameraAnimation';
import type { ActiveStagePresentation } from '../../utils/stageCatalog';
import type { TraitHighlightResult } from '../../utils/traitExplorer';
import type { TimeMachineHighlight } from '../../utils/scienceEngine';

export type TreeMode = 'explore' | 'build';
export type TreeOrientation = 'horizontal' | 'vertical';

export interface MeasuredEdge {
  id: string;
  depth: number;
  color: string;
  parentColor: string;
  dimmed: boolean;
  waypoints: Point[];
  fullPathD: string;
  trunkPathD: string | null;
}

export const PRIMARY_LINE = '#0F766E';
export const BRANCH_A_LINE = '#D97706';
export const BRANCH_B_LINE = '#4F46E5';
export const DIMMED_LINE = '#CBD5E1';

export type BranchRole = 'shared' | 'a' | 'b' | 'trait' | 'dimmed' | 'normal';

export function getBranchRole(
  nodeId: string,
  comparison?: PathComparisonResult | null,
  traitHighlight?: TraitHighlightResult | null,
  timeMachineHighlight?: TimeMachineHighlight | null,
): BranchRole {
  if (comparison) {
    if (comparison.sharedNodeIds.has(nodeId)) return 'shared';
    if (comparison.branchANodeIds.has(nodeId)) return 'a';
    if (comparison.branchBNodeIds.has(nodeId)) return 'b';
    return 'dimmed';
  }
  if (traitHighlight) {
    return traitHighlight.matchingNodeIds.has(nodeId) ? 'trait' : 'dimmed';
  }
  if (timeMachineHighlight) {
    return timeMachineHighlight.survivingNodeIds.has(nodeId) ? 'trait' : 'dimmed';
  }
  return 'normal';
}

export function getLineColor(
  node: TreeNode,
  comparison?: PathComparisonResult | null,
  glowNodeIds?: Set<string>,
  traitHighlight?: TraitHighlightResult | null,
  timeMachineHighlight?: TimeMachineHighlight | null,
): string {
  if (comparison) {
    const role = getBranchRole(node.id, comparison);
    if (role === 'shared') return PRIMARY_LINE;
    if (role === 'a') return BRANCH_A_LINE;
    if (role === 'b') return BRANCH_B_LINE;
    return DIMMED_LINE;
  }
  if (traitHighlight) {
    return traitHighlight.matchingNodeIds.has(node.id) ? PRIMARY_LINE : DIMMED_LINE;
  }
  if (timeMachineHighlight) {
    return timeMachineHighlight.survivingNodeIds.has(node.id) ? PRIMARY_LINE : DIMMED_LINE;
  }
  if (glowNodeIds && glowNodeIds.has(node.id)) {
    return PRIMARY_LINE;
  }
  if (node.rank === 'root') {
    return PRIMARY_LINE;
  }
  if (node.rank === 'clade') {
    return '#1E7A56';
  }
  if (node.className) {
    return getClassPalette(node.className).accent;
  }
  return '#64748B';
}

export function formatPresentationNarration(presentation: ActiveStagePresentation): string {
  if (presentation.mode === 'split' && presentation.secondary) {
    return `Branches split! ${presentation.primaryBranchName ?? ''}, ${presentation.primary.label}: ${presentation.primary.headline}. ${presentation.secondaryBranchName ?? ''}, ${presentation.secondary.label}: ${presentation.secondary.headline}.`;
  }
  return `${presentation.primary.label}. ${presentation.primary.headline}. ${presentation.primary.story}`;
}

export function countRemainingInSubtree(
  node: TreeNode,
  placedBySlotId: Record<string, SpeciesRecord>,
): number {
  if (node.rank === 'species') {
    return placedBySlotId[node.id] ? 0 : 1;
  }
  let remaining = 0;
  for (const child of node.children) {
    remaining += countRemainingInSubtree(child, placedBySlotId);
  }
  return remaining;
}
