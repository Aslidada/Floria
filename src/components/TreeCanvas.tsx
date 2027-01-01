import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DragEvent, PointerEvent, ReactNode, TouchEvent } from 'react';
import {
  ChevronRight,
  ChevronDown,
  HelpCircle,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  PartyPopper,
  ArrowRight,
  ArrowDown,
  Play,
  FastForward,
  Gauge,
  Volume2,
  VolumeX,
  AudioLines,
  SlidersHorizontal,
  ChevronsUpDown,
  Maximize2,
  Minimize2,
  Scan,
} from 'lucide-react';
import type { SpeciesRecord, TreeNode } from '../types/species';
import { formatExploreCount, formatTaxonWithCommonName } from '../data/taxonomyRegistry';
import { getClassPalette, NEUTRAL_PALETTE } from '../utils/classColors';
import {
  ANIMATION_SPEED_OPTIONS,
  formatLatinName,
  getAnimationTimings,
  getDepthStepSummary,
  getMaxVisibleDepth,
  RANK_DISPLAY,
} from '../utils/taxonomy';
import type { AnimationSpeed, PathComparisonResult } from '../utils/taxonomy';
import {
  buildOrthogonalWaypoints,
  computeStageCameraFrame,
  evaluateAnimationTimeline,
  interpolateCameraFrame,
  lerp,
  samplePolylineAt,
} from '../utils/cameraAnimation';
import type { CameraFrame, Point } from '../utils/cameraAnimation';
import {
  DEFAULT_STAGE_CATALOG_MAP,
  resolveActiveStagePresentation,
} from '../utils/stageCatalog';
import type { ActiveStagePresentation, StageCatalogMap } from '../utils/stageCatalog';
import type { TraitHighlightResult } from '../utils/traitExplorer';
import type { TimeMachineHighlight } from '../utils/scienceEngine';
import {
  isSpeechSupported,
  playStageChime,
  speakText,
  stopSpeaking,
} from '../utils/soundAndSpeech';
import {
  computeFitZoom,
  computePinchZoom,
  getTouchDistance,
} from '../utils/touchZoom';
import { SpeciesPortrait } from './SpeciesPortrait';
import { FloatingStageViewer } from './FloatingStageViewer';

export type TreeMode = 'explore' | 'build';
export type TreeOrientation = 'horizontal' | 'vertical';

interface TreeCanvasProps {
  root: TreeNode;
  mode: TreeMode;
  stageCatalog?: StageCatalogMap;
  orientation: TreeOrientation;
  onOrientationChange: (next: TreeOrientation) => void;
  expandedIds: Set<string>;
  onToggleNode: (nodeId: string) => void;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  animationSpeed: AnimationSpeed;
  onAnimationSpeedChange: (speed: AnimationSpeed) => void;
  /** Increment to automatically play the direct-lines-first growth animation */
  animateTrigger?: number;
  /** Explore mode props */
  comparison?: PathComparisonResult | null;
  traitHighlight?: TraitHighlightResult | null;
  timeMachineHighlight?: TimeMachineHighlight | null;
  onSelectSpecies?: (species: SpeciesRecord) => void;
  /** Audio & narration toggles (muted/off by default) */
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  voiceEnabled?: boolean;
  onToggleVoice?: () => void;
  /** Build mode props */
  placedBySlotId?: Record<string, SpeciesRecord>;
  justPlacedSlotId?: string | null;
  glowNodeIds?: Set<string>;
  selectedTraySpeciesId?: string | null;
  onAttemptSlotPlace?: (slotId: string, familyNode: TreeNode, droppedSpeciesId?: string) => void;
  canvasHint?: ReactNode;
  /** Render seamlessly inside a parent unified card frame without a second outer border */
  embedded?: boolean;
  /** Optional tree-level expand/collapse & reset actions integrated into the canvas bar */
  isAllExpanded?: boolean;
  onToggleExpandAll?: () => void;
  onResetTree?: () => void;
  /** Optional single species ID to scroll directly into view when tracing one animal */
  focusedSpeciesId?: string | null;
  /** Optional full-screen mode state and toggle handler */
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

const PRIMARY_LINE = '#0F766E';
const BRANCH_A_LINE = '#D97706';
const BRANCH_B_LINE = '#4F46E5';
const DIMMED_LINE = '#CBD5E1';

function getBranchRole(
  nodeId: string,
  comparison?: PathComparisonResult | null,
  traitHighlight?: TraitHighlightResult | null,
  timeMachineHighlight?: TimeMachineHighlight | null,
): 'shared' | 'a' | 'b' | 'trait' | 'dimmed' | 'normal' {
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

function getLineColor(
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

function formatPresentationNarration(presentation: ActiveStagePresentation): string {
  if (presentation.mode === 'split' && presentation.secondary) {
    return `Branches split! ${presentation.primaryBranchName ?? ''}, ${presentation.primary.label}: ${presentation.primary.headline}. ${presentation.secondaryBranchName ?? ''}, ${presentation.secondary.label}: ${presentation.secondary.headline}.`;
  }
  return `${presentation.primary.label}. ${presentation.primary.headline}. ${presentation.primary.story}`;
}

function countRemainingInSubtree(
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

interface DirectLinePlaceholderProps {
  node: TreeNode;
  parentNode: TreeNode | null;
  depth: number;
  animDepth: number;
  stationReached: boolean;
  isZoomingOut: boolean;
  orientation: TreeOrientation;
  lineColor: string;
  isLeaf: boolean;
  isBuildUnplaced: boolean;
  dimmed: boolean;
}

/**
 * Renders the "direct lines only" stage station occupying the exact same slot geometry
 * as the final node card so transitioning to full cards has zero layout jump.
 * The continuous connecting lines and gliding dot are rendered in the synced SVG layer.
 */
function DirectLinePlaceholder({
  node,
  parentNode,
  depth,
  animDepth,
  stationReached,
  isZoomingOut,
  orientation,
  lineColor,
  isLeaf,
  isBuildUnplaced,
  dimmed,
}: DirectLinePlaceholderProps) {
  const isReached = depth < animDepth || (depth === animDepth && stationReached);
  const isCurrentStep = !isZoomingOut && depth === animDepth && stationReached;
  const isHorizontal = orientation === 'horizontal';
  const widthClass = isLeaf ? 'w-[208px]' : 'w-[178px]';
  const labelText = isBuildUnplaced
    ? 'Open branch'
    : node.rank !== 'root' && node.commonName
      ? node.commonName
      : node.label;
  const rankText = isBuildUnplaced ? 'Slot' : RANK_DISPLAY[node.rank];

  return (
    <div
      data-node-id={node.id}
      data-parent-id={parentNode?.id ?? ''}
      data-dot-slot="true"
      data-anim-depth={depth}
      data-line-color={lineColor}
      data-anim-dimmed={dimmed ? 'true' : 'false'}
      className={`relative ${widthClass} shrink-0 min-h-[76px] flex items-center justify-center transition-opacity duration-300 ${
        !isReached ? 'opacity-0' : dimmed ? 'opacity-25' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      {/* Active step focus halo + rank station dot */}
      <span className="relative z-10 flex items-center justify-center">
        {isCurrentStep && !dimmed && (
          <span
            className="absolute w-6 h-6 rounded-full animate-step-ring"
            style={{ backgroundColor: lineColor }}
          />
        )}
        <span
          className={`relative rounded-full border-2 border-white shadow-sm transition-transform duration-300 ${
            isReached ? 'animate-dot-in' : ''
          } ${isCurrentStep ? 'w-5 h-5 scale-110' : isLeaf ? 'w-4 h-4' : 'w-3.5 h-3.5'}`}
          style={{ backgroundColor: lineColor }}
        />
      </span>

      {/* Clear rank + name stage badge tucked neatly by the station dot */}
      <div
        className={`absolute z-10 px-2.5 py-1 rounded-xl border transition-all duration-300 max-w-[154px] pointer-events-none flex flex-col items-center text-center leading-tight ${
          isCurrentStep
            ? 'bg-white text-slate-900 shadow-md scale-105'
            : 'bg-white/95 text-slate-700 border-slate-200/80 shadow-2xs'
        } ${
          isHorizontal
            ? 'bottom-1/2 mb-2.5 left-1/2 -translate-x-1/2'
            : 'top-1/2 mt-2.5 left-1/2 -translate-x-1/2'
        }`}
        style={isCurrentStep ? { borderColor: lineColor } : undefined}
      >
        <span
          className="rank-small-caps text-[9px] font-bold tracking-wider uppercase truncate max-w-full"
          style={{ color: isCurrentStep ? lineColor : '#64748B' }}
        >
          {rankText}
        </span>
        <span
          className={`truncate max-w-full ${
            isCurrentStep ? 'text-[12px] font-bold text-slate-900' : 'text-[11px] font-semibold text-slate-700'
          }`}
        >
          {labelText}
        </span>
      </div>
    </div>
  );
}

interface BranchRowProps {
  node: TreeNode;
  parentNode: TreeNode | null;
  depth: number;
  mode: TreeMode;
  orientation: TreeOrientation;
  expandedIds: Set<string>;
  onToggleNode: (nodeId: string) => void;
  comparison?: PathComparisonResult | null;
  traitHighlight?: TraitHighlightResult | null;
  timeMachineHighlight?: TimeMachineHighlight | null;
  onSelectSpecies?: (species: SpeciesRecord) => void;
  placedBySlotId: Record<string, SpeciesRecord>;
  justPlacedSlotId: string | null;
  glowNodeIds?: Set<string>;
  selectedTraySpeciesId?: string | null;
  onAttemptSlotPlace?: (slotId: string, familyNode: TreeNode, droppedSpeciesId?: string) => void;
  dragOverSlotId: string | null;
  setDragOverSlotId: (id: string | null) => void;
  animPhase: 'lines' | 'cards';
  animDepth: number;
  stationReached: boolean;
  isZoomingOut: boolean;
  justBloomed: boolean;
}

function BranchRow({
  node,
  parentNode,
  depth,
  mode,
  orientation,
  expandedIds,
  onToggleNode,
  comparison,
  traitHighlight,
  timeMachineHighlight,
  onSelectSpecies,
  placedBySlotId,
  justPlacedSlotId,
  glowNodeIds,
  selectedTraySpeciesId,
  onAttemptSlotPlace,
  dragOverSlotId,
  setDragOverSlotId,
  animPhase,
  animDepth,
  stationReached,
  isZoomingOut,
  justBloomed,
}: BranchRowProps) {
  const isLeaf = node.rank === 'species';
  const isExpanded = !isLeaf && expandedIds.has(node.id);
  const isHorizontal = orientation === 'horizontal';
  const palette = node.className ? getClassPalette(node.className) : NEUTRAL_PALETTE;
  const role = getBranchRole(node.id, comparison, traitHighlight, timeMachineHighlight);
  const isGlowing = Boolean(glowNodeIds && glowNodeIds.has(node.id));
  const outgoingColor = getLineColor(
    node,
    comparison,
    glowNodeIds,
    traitHighlight,
    timeMachineHighlight,
  );

  // During the "direct lines only" animation phase, render clean stage stations + synced SVG lines
  const isLinesOnly = animPhase === 'lines';
  const bloomClass = justBloomed ? 'animate-card-bloom' : '';

  // Species Tip (Explore) OR Open/Placed Slot (Build)
  if (isLeaf) {
    const placedAnimal = mode === 'build' ? placedBySlotId[node.id] : node.speciesRecord;

    if (isLinesOnly) {
      return (
        <DirectLinePlaceholder
          node={node}
          parentNode={parentNode}
          depth={depth}
          animDepth={animDepth}
          stationReached={stationReached}
          isZoomingOut={isZoomingOut}
          orientation={orientation}
          lineColor={outgoingColor}
          isLeaf={true}
          isBuildUnplaced={mode === 'build' && !placedAnimal}
          dimmed={role === 'dimmed'}
        />
      );
    }

    if (mode === 'build' && !placedAnimal && parentNode) {
      const isDragOver = dragOverSlotId === node.id;
      const isReadyTarget = Boolean(selectedTraySpeciesId);
      const handleDragOver = (e: DragEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (dragOverSlotId !== node.id) {
          setDragOverSlotId(node.id);
        }
      };
      const handleDragLeave = () => {
        if (dragOverSlotId === node.id) {
          setDragOverSlotId(null);
        }
      };
      const handleDrop = (e: DragEvent<HTMLButtonElement>) => {
        e.preventDefault();
        setDragOverSlotId(null);
        const droppedId = e.dataTransfer.getData('text/plain');
        onAttemptSlotPlace?.(node.id, parentNode, droppedId || undefined);
      };

      return (
        <button
          type="button"
          data-testid={`open-slot-${node.id}`}
          data-family={parentNode.label}
          onClick={() => onAttemptSlotPlace?.(node.id, parentNode)}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          aria-label={`Open branch under family ${parentNode.label}`}
          className={`w-[208px] shrink-0 min-h-[68px] px-3.5 py-3 rounded-2xl border-2 border-dashed flex items-center gap-3 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${bloomClass} ${
            isDragOver
              ? 'border-teal-600 bg-teal-50/95 scale-[1.02] shadow-md'
              : isReadyTarget
                ? 'border-teal-500/80 bg-white hover:bg-teal-50/60 hover:border-teal-600 shadow-xs'
                : 'border-slate-300 bg-white/85 hover:bg-white hover:border-slate-400'
          }`}
        >
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isDragOver || isReadyTarget
                ? 'bg-teal-100 text-teal-800'
                : 'bg-slate-100 text-slate-500'
            }`}
          >
            <HelpCircle className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="block text-sm font-semibold text-slate-800 leading-snug">
              Open branch
            </span>
            <span className="block text-xs text-slate-500 mt-0.5 truncate">
              {isReadyTarget ? 'Tap to place here' : 'Drop or tap card'}
            </span>
          </div>
        </button>
      );
    }

    if (!placedAnimal) return null;

    const isJustPlaced = mode === 'build' && justPlacedSlotId === node.id;
    const tipClassPalette = getClassPalette(placedAnimal.class);

    let tipBorderBg = `bg-gradient-to-br from-white ${tipClassPalette.bgTo} ${tipClassPalette.border} hover:shadow-md`;
    let tipOpacity = '';
    if (role === 'shared') {
      tipBorderBg = 'bg-teal-50 border-teal-600 ring-2 ring-teal-500/35 shadow-sm';
    } else if (role === 'a') {
      tipBorderBg = 'bg-amber-50 border-amber-500 ring-2 ring-amber-400/40 shadow-sm';
    } else if (role === 'b') {
      tipBorderBg = 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-400/40 shadow-sm';
    } else if (role === 'trait') {
      tipBorderBg = 'bg-teal-50/90 border-teal-600 ring-2 ring-teal-500/35 shadow-sm';
    } else if (role === 'dimmed') {
      tipOpacity = 'opacity-30';
    } else if (isGlowing) {
      tipBorderBg = 'bg-teal-50/90 border-teal-600 ring-2 ring-teal-500/30 shadow-sm';
    }

    return (
      <div className="relative shrink-0">
        {isJustPlaced && (
          <div
            className="pointer-events-none absolute -top-3 right-3 z-20 flex items-center gap-1 text-teal-600 animate-sparkle-burst"
            aria-hidden="true"
          >
            <Sparkles className="w-5 h-5 fill-amber-300 text-amber-500" />
            <PartyPopper className="w-5 h-5 text-teal-600" />
          </div>
        )}
        <button
          type="button"
          data-node-id={node.id}
          data-rank="species"
          onClick={() => onSelectSpecies?.(placedAnimal)}
          className={`w-[208px] shrink-0 min-h-[68px] p-2.5 rounded-2xl border flex items-center gap-2.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${tipBorderBg} ${tipOpacity} ${
            isJustPlaced ? 'animate-slot-pop' : bloomClass
          }`}
        >
          <SpeciesPortrait species={placedAnimal} size="sm" />
          <div className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-slate-900 leading-tight truncate">
              {placedAnimal.name}
            </span>
            <span className="block font-display italic text-xs text-slate-600 leading-snug truncate mt-0.5">
              {formatLatinName(placedAnimal)}
            </span>
          </div>
        </button>
      </div>
    );
  }

  // Branch Node (Life, Kingdom, Phylum, Class, Order, Family, Genus, Clade) — Fixed 178px wide
  const totalCount = node.speciesList.length;
  const remainingCount = mode === 'build' ? countRemainingInSubtree(node, placedBySlotId) : totalCount;
  const countLabel =
    mode === 'build'
      ? remainingCount === 0
        ? 'Complete'
        : `${remainingCount} to place`
      : formatExploreCount(totalCount);

  const hasDistinctCommonName = Boolean(
    node.commonName &&
      node.commonName.toLowerCase() !== node.label.toLowerCase(),
  );
  const primaryDisplayName =
    node.rank === 'root'
      ? node.label
      : hasDistinctCommonName
        ? node.commonName!
        : node.label;
  const secondaryScientificName =
    node.rank === 'root'
      ? node.commonName
      : hasDistinctCommonName
        ? node.label
        : undefined;
  const isGenusNode = node.rank === 'genus';
  const nodeTitleTooltip = [
    formatTaxonWithCommonName(node.label, node.commonName),
    node.realWorldScale,
  ]
    .filter(Boolean)
    .join(' · ');

  const isCladeNode = node.rank === 'clade';

  let cardStyle =
    node.rank === 'root'
      ? 'bg-gradient-to-br from-teal-700 to-emerald-800 border-teal-800 text-white shadow-sm'
      : isCladeNode
        ? 'bg-gradient-to-br from-[#F2FAF6] to-[#E2F3EA] border-[#88C2A2] text-[#123828] hover:shadow-sm'
        : `bg-gradient-to-br ${palette.bg} ${palette.bgTo} ${palette.border} ${palette.text} hover:shadow-sm`;

  let subtextStyle =
    node.rank === 'root' ? 'text-teal-100' : isCladeNode ? 'text-[#286649]' : palette.subtext;
  let opacityStyle = '';

  if (role === 'shared') {
    cardStyle = 'bg-teal-700 border-teal-800 text-white ring-2 ring-teal-500/35 shadow-sm';
    subtextStyle = 'text-teal-100';
  } else if (role === 'a') {
    cardStyle = 'bg-amber-50 border-amber-500 text-amber-950 ring-2 ring-amber-400/40 shadow-sm';
    subtextStyle = 'text-amber-800';
  } else if (role === 'b') {
    cardStyle = 'bg-indigo-50 border-indigo-500 text-indigo-950 ring-2 ring-indigo-400/40 shadow-sm';
    subtextStyle = 'text-indigo-800';
  } else if (role === 'trait' && node.rank !== 'root') {
    cardStyle = 'bg-teal-50/90 border-teal-600 text-teal-950 ring-2 ring-teal-500/30 shadow-sm';
    subtextStyle = 'text-teal-800';
  } else if (role === 'dimmed') {
    opacityStyle = 'opacity-30';
  } else if (isGlowing && node.rank !== 'root') {
    cardStyle = 'bg-teal-50 border-teal-600 text-teal-950 ring-2 ring-teal-500/30 shadow-sm';
    subtextStyle = 'text-teal-800';
  }

  const lineThickness = '2px';

  return (
    <div className={isHorizontal ? 'flex flex-row items-center' : 'flex flex-col items-center'}>
      {/* Node slot: either stage station placeholder (during dot-tracking animation) or full card */}
      {isLinesOnly ? (
        <DirectLinePlaceholder
          node={node}
          parentNode={parentNode}
          depth={depth}
          animDepth={animDepth}
          stationReached={stationReached}
          isZoomingOut={isZoomingOut}
          orientation={orientation}
          lineColor={outgoingColor}
          isLeaf={false}
          isBuildUnplaced={false}
          dimmed={role === 'dimmed'}
        />
      ) : (
        <button
          type="button"
          data-node-id={node.id}
          data-rank={node.rank}
          aria-expanded={isExpanded}
          title={nodeTitleTooltip}
          onClick={() => onToggleNode(node.id)}
          className={`w-[178px] shrink-0 min-h-[76px] px-3 py-2.5 rounded-2xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${cardStyle} ${opacityStyle} ${bloomClass}`}
        >
          <div className="flex items-center justify-between gap-1">
            <span className={`rank-small-caps text-[10.5px] font-semibold leading-none ${subtextStyle}`}>
              {RANK_DISPLAY[node.rank]}
            </span>
            {isExpanded ? (
              <ChevronDown className={`w-4 h-4 shrink-0 ${subtextStyle}`} aria-hidden="true" />
            ) : (
              <ChevronRight className={`w-4 h-4 shrink-0 ${subtextStyle}`} aria-hidden="true" />
            )}
          </div>
          <div
            className={`font-semibold text-[13.5px] leading-snug mt-1 truncate ${
              isGenusNode && !hasDistinctCommonName ? 'italic font-display' : ''
            }`}
          >
            {primaryDisplayName}
          </div>
          {secondaryScientificName && (
            <div
              className={`text-[11px] leading-tight truncate opacity-85 ${
                isGenusNode ? 'italic font-display' : ''
              } ${subtextStyle}`}
            >
              {secondaryScientificName}
            </div>
          )}
          <div className={`text-[11px] tabular-nums mt-1 flex items-center gap-1 ${subtextStyle}`}>
            {mode === 'build' && remainingCount === 0 && (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-teal-700" aria-hidden="true" />
            )}
            <span
              className={
                mode === 'build' && remainingCount === 0 && node.rank !== 'root'
                  ? 'font-semibold text-teal-800'
                  : 'truncate'
              }
            >
              {countLabel}
            </span>
          </div>
        </button>
      )}

      {/* Children connected by crisp horizontal OR vertical stems + spines */}
      {isExpanded && node.children.length > 0 && (
        <div
          className={`${
            isHorizontal ? 'flex flex-row items-center' : 'flex flex-col items-center'
          } ${!isLinesOnly ? 'animate-branch-in' : ''}`}
        >
          {/* Outgoing stem from parent (hidden during lines-only SVG animation to keep spacing identical) */}
          <div
            className={`${isHorizontal ? 'w-5' : 'h-5'} shrink-0`}
            style={{
              backgroundColor: isLinesOnly ? 'transparent' : outgoingColor,
              height: isHorizontal ? lineThickness : undefined,
              width: !isHorizontal ? lineThickness : undefined,
            }}
            aria-hidden="true"
          />

          <div className={isHorizontal ? 'flex flex-col' : 'flex flex-row items-start'}>
            {node.children.map((child, index) => {
              const isFirst = index === 0;
              const isLast = index === node.children.length - 1;
              const isOnly = node.children.length === 1;
              const childLineColor = getLineColor(
                child,
                comparison,
                glowNodeIds,
                traitHighlight,
                timeMachineHighlight,
              );

              // Keep dimmed siblings' spine segments softly dimmed during path comparison, trait, or time machine highlighting
              let leadingSpineColor = outgoingColor;
              let trailingSpineColor = outgoingColor;
              if (comparison || traitHighlight || timeMachineHighlight) {
                const activeIndices = node.children
                  .map((c, idx) =>
                    getBranchRole(c.id, comparison, traitHighlight, timeMachineHighlight) !== 'dimmed'
                      ? idx
                      : -1,
                  )
                  .filter((idx) => idx >= 0);
                if (activeIndices.length === 0) {
                  leadingSpineColor = DIMMED_LINE;
                  trailingSpineColor = DIMMED_LINE;
                } else {
                  const midIndex = (node.children.length - 1) / 2;
                  const minSpan = Math.min(midIndex, ...activeIndices);
                  const maxSpan = Math.max(midIndex, ...activeIndices);
                  leadingSpineColor = index > minSpan && index <= maxSpan ? outgoingColor : DIMMED_LINE;
                  trailingSpineColor = index >= minSpan && index < maxSpan ? outgoingColor : DIMMED_LINE;
                }
              }

              return (
                <div
                  key={child.id}
                  className={
                    isHorizontal
                      ? 'relative flex flex-row items-center py-1.5 pl-5'
                      : 'relative flex flex-col items-center px-2 pt-5'
                  }
                >
                  {/* Connector spine joining sibling stems (rendered in cards mode; SVG draws smooth paths in lines mode) */}
                  {!isOnly && !isLinesOnly && (
                    <>
                      {!isFirst && (
                        <span
                          className={
                            isHorizontal
                              ? 'absolute left-0 top-0 bottom-1/2'
                              : 'absolute top-0 left-0 right-1/2'
                          }
                          style={{
                            backgroundColor: leadingSpineColor,
                            width: isHorizontal ? lineThickness : undefined,
                            height: !isHorizontal ? lineThickness : undefined,
                          }}
                          aria-hidden="true"
                        />
                      )}
                      {!isLast && (
                        <span
                          className={
                            isHorizontal
                              ? 'absolute left-0 top-1/2 bottom-0'
                              : 'absolute top-0 left-1/2 right-0'
                          }
                          style={{
                            backgroundColor: trailingSpineColor,
                            width: isHorizontal ? lineThickness : undefined,
                            height: !isHorizontal ? lineThickness : undefined,
                          }}
                          aria-hidden="true"
                        />
                      )}
                    </>
                  )}

                  {/* Incoming stem into child */}
                  {!isLinesOnly && (
                    <span
                      className={
                        isHorizontal
                          ? 'absolute left-0 top-1/2 -translate-y-1/2 w-5'
                          : 'absolute top-0 left-1/2 -translate-x-1/2 h-5'
                      }
                      style={{
                        backgroundColor: childLineColor,
                        height: isHorizontal ? lineThickness : undefined,
                        width: !isHorizontal ? lineThickness : undefined,
                      }}
                      aria-hidden="true"
                    />
                  )}

                  <BranchRow
                    node={child}
                    parentNode={node}
                    depth={depth + 1}
                    mode={mode}
                    orientation={orientation}
                    expandedIds={expandedIds}
                    onToggleNode={onToggleNode}
                    comparison={comparison}
                    traitHighlight={traitHighlight}
                    timeMachineHighlight={timeMachineHighlight}
                    onSelectSpecies={onSelectSpecies}
                    placedBySlotId={placedBySlotId}
                    justPlacedSlotId={justPlacedSlotId}
                    glowNodeIds={glowNodeIds}
                    selectedTraySpeciesId={selectedTraySpeciesId}
                    onAttemptSlotPlace={onAttemptSlotPlace}
                    dragOverSlotId={dragOverSlotId}
                    setDragOverSlotId={setDragOverSlotId}
                    animPhase={animPhase}
                    animDepth={animDepth}
                    stationReached={stationReached}
                    isZoomingOut={isZoomingOut}
                    justBloomed={justBloomed}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function TreeCanvas({
  root,
  mode,
  stageCatalog = DEFAULT_STAGE_CATALOG_MAP,
  orientation,
  onOrientationChange,
  expandedIds,
  onToggleNode,
  zoom,
  onZoomChange,
  animationSpeed,
  onAnimationSpeedChange,
  animateTrigger = 0,
  comparison = null,
  traitHighlight = null,
  timeMachineHighlight = null,
  onSelectSpecies,
  soundEnabled = false,
  onToggleSound,
  voiceEnabled = false,
  onToggleVoice,
  placedBySlotId = {},
  justPlacedSlotId = null,
  glowNodeIds,
  selectedTraySpeciesId = null,
  onAttemptSlotPlace,
  canvasHint,
  embedded = false,
  isAllExpanded = false,
  onToggleExpandAll,
  onResetTree,
  focusedSpeciesId = null,
  isFullScreen = false,
  onToggleFullScreen,
}: TreeCanvasProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const optionsMenuRef = useRef<HTMLDivElement>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [contentSize, setContentSize] = useState({ width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const dragOriginRef = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number } | null>(null);

  // Close the View Options popover on outside click or Escape
  useEffect(() => {
    if (!optionsOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (optionsMenuRef.current && !optionsMenuRef.current.contains(e.target as Node)) {
        setOptionsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOptionsOpen(false);
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [optionsOpen]);

  // Direct-lines-only zoomed-in dot-tracking animation state
  const svgLinesRef = useRef<SVGSVGElement>(null);
  const svgDotsRef = useRef<SVGSVGElement>(null);
  const [localReplayCount, setLocalReplayCount] = useState(0);
  const [animPhase, setAnimPhase] = useState<'lines' | 'cards'>('cards');
  const [animStage, setAnimStage] = useState<'idle' | 'intro' | 'travel' | 'station' | 'zoomout'>('idle');
  const [animDepth, setAnimDepth] = useState(16);
  const [stationReached, setStationReached] = useState(true);
  const [justBloomed, setJustBloomed] = useState(false);
  const [viewerCollapsed, setViewerCollapsed] = useState(false);
  const viewerCollapsedRef = useRef(viewerCollapsed);
  viewerCollapsedRef.current = viewerCollapsed;

  interface MeasuredEdge {
    id: string;
    depth: number;
    color: string;
    parentColor: string;
    dimmed: boolean;
    waypoints: Point[];
    fullPathD: string;
    trunkPathD: string | null;
  }
  const [measuredEdges, setMeasuredEdges] = useState<MeasuredEdge[]>([]);

  const rafRef = useRef<number | null>(null);
  const bloomTimerRef = useRef<number | null>(null);
  const elapsedUnitsRef = useRef(0);
  const animRunIdRef = useRef(0);
  const lastAnnouncedStageRef = useRef<string>('');
  const pinchStateRef = useRef<{ startDistance: number; startZoom: number } | null>(null);

  const timings = useMemo(() => getAnimationTimings(animationSpeed), [animationSpeed]);
  const timingsRef = useRef(timings);
  timingsRef.current = timings;

  const userScale = zoom / 100;
  const maxVisibleDepth = useMemo(
    () => getMaxVisibleDepth(root, expandedIds),
    [root, expandedIds],
  );

  const stepSummary = useMemo(() => {
    if (animPhase !== 'lines') return null;
    if (animStage === 'zoomout') {
      return 'Pulling back to reveal the whole tree…';
    }
    return getDepthStepSummary(root, expandedIds, animDepth, maxVisibleDepth, mode === 'build');
  }, [animPhase, animStage, root, expandedIds, animDepth, maxVisibleDepth, mode]);

  const activeStagePresentation = useMemo(() => {
    if (animPhase !== 'lines') return null;
    return resolveActiveStagePresentation(root, expandedIds, animDepth, stageCatalog, {
      comparison,
      isBuildMode: mode === 'build',
      placedBySlotId,
    });
  }, [animPhase, root, expandedIds, animDepth, stageCatalog, comparison, mode, placedBySlotId]);

  const isSplitViewerRef = useRef(false);
  isSplitViewerRef.current = activeStagePresentation?.mode === 'split';
  const speechAvailable = isSpeechSupported();

  // Play gentle pentatonic chime and optional voice narration on each stage arrival
  useEffect(() => {
    if (animPhase !== 'lines' || !stationReached || animStage === 'zoomout') return;
    const stageKey = `${animRunIdRef.current}:${animDepth}`;
    if (lastAnnouncedStageRef.current === stageKey) return;
    lastAnnouncedStageRef.current = stageKey;

    if (soundEnabled) {
      playStageChime(animDepth);
    }
    if (voiceEnabled && activeStagePresentation) {
      speakText(formatPresentationNarration(activeStagePresentation));
    }
  }, [animPhase, stationReached, animStage, animDepth, soundEnabled, voiceEnabled, activeStagePresentation]);

  const stopAnimLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (bloomTimerRef.current !== null) {
      window.clearTimeout(bloomTimerRef.current);
      bloomTimerRef.current = null;
    }
  }, []);

  const resetContentTransform = useCallback(
    (scale: number) => {
      const contentEl = contentRef.current;
      if (contentEl) {
        contentEl.style.transform = `scale(${scale})`;
      }
      if (scrollRef.current) {
        delete scrollRef.current.dataset.cameraScale;
      }
    },
    [],
  );

  const finishAnimationNow = useCallback(() => {
    stopAnimLoop();
    stopSpeaking();
    setAnimPhase('cards');
    setAnimStage('idle');
    setAnimDepth(16);
    setStationReached(true);
    setMeasuredEdges([]);
    resetContentTransform(userScale);
    setJustBloomed(true);
    bloomTimerRef.current = window.setTimeout(() => {
      setJustBloomed(false);
      bloomTimerRef.current = null;
    }, Math.min(900, timingsRef.current.bloomMs + 60));
  }, [stopAnimLoop, resetContentTransform, userScale]);

  const startLinesAnimation = useCallback(
    (targetMaxDepth: number) => {
      stopAnimLoop();
      stopSpeaking();

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced || targetMaxDepth <= 0) {
        setAnimPhase('cards');
        setAnimStage('idle');
        setAnimDepth(16);
        setStationReached(true);
        setMeasuredEdges([]);
        return;
      }

      elapsedUnitsRef.current = 0;
      animRunIdRef.current += 1;
      lastAnnouncedStageRef.current = '';
      setViewerCollapsed(false);
      setJustBloomed(false);
      setAnimPhase('lines');
      setAnimStage('intro');
      setAnimDepth(0);
      setStationReached(true);
    },
    [stopAnimLoop],
  );

  // Trigger animation whenever parent bumps animateTrigger OR user clicks "Watch it grow"
  const combinedTrigger = animateTrigger + localReplayCount;
  const prevTriggerRef = useRef(0);
  useEffect(() => {
    if (combinedTrigger > 0 && combinedTrigger !== prevTriggerRef.current) {
      prevTriggerRef.current = combinedTrigger;
      startLinesAnimation(maxVisibleDepth);
    }
  }, [combinedTrigger, maxVisibleDepth, startLinesAnimation]);

  useEffect(() => {
    return () => {
      stopAnimLoop();
      stopSpeaking();
    };
  }, [stopAnimLoop]);

  // Continuous 60fps zoomed-in dot-following camera + SVG line/dot animator
  useEffect(() => {
    if (animPhase !== 'lines') return;

    const scrollEl = scrollRef.current;
    const contentEl = contentRef.current;
    if (!scrollEl || !contentEl) return;

    // Reset scroll so pure GPU translate3d + scale controls camera framing without edge clamping
    scrollEl.scrollLeft = 0;
    scrollEl.scrollTop = 0;

    let cancelled = false;

    // Measure every rendered stage slot in unscaled content-space coordinates
    const measureGraph = () => {
      const contentRect = contentEl.getBoundingClientRect();
      const rawScale = contentEl.offsetWidth > 0 ? contentRect.width / contentEl.offsetWidth : 1;
      const safeScale = rawScale > 0.01 ? rawScale : 1;

      const slotEls = Array.from(contentEl.querySelectorAll<HTMLElement>('[data-dot-slot="true"]'));
      const slotMap = new Map<
        string,
        {
          id: string;
          parentId: string;
          depth: number;
          color: string;
          dimmed: boolean;
          center: Point;
          left: number;
          right: number;
          top: number;
          bottom: number;
        }
      >();
      const nodesByDepth = new Map<number, Array<{ center: Point; dimmed: boolean }>>();

      for (const el of slotEls) {
        const id = el.dataset.nodeId ?? '';
        const parentId = el.dataset.parentId ?? '';
        const depth = Number(el.dataset.animDepth ?? '0');
        const color = el.dataset.lineColor ?? PRIMARY_LINE;
        const dimmed = el.dataset.animDimmed === 'true';
        const r = el.getBoundingClientRect();
        const left = (r.left - contentRect.left) / safeScale;
        const right = (r.right - contentRect.left) / safeScale;
        const top = (r.top - contentRect.top) / safeScale;
        const bottom = (r.bottom - contentRect.top) / safeScale;
        const center = { x: (left + right) / 2, y: (top + bottom) / 2 };

        slotMap.set(id, { id, parentId, depth, color, dimmed, center, left, right, top, bottom });
        const list = nodesByDepth.get(depth) ?? [];
        list.push({ center, dimmed });
        nodesByDepth.set(depth, list);
      }

      const edges: MeasuredEdge[] = [];
      const edgesByDepth = new Map<number, MeasuredEdge[]>();

      for (const slot of slotMap.values()) {
        if (!slot.parentId) continue;
        const parent = slotMap.get(slot.parentId);
        if (!parent) continue;

        const spineCoord =
          orientation === 'horizontal'
            ? (parent.right + slot.left) / 2
            : (parent.bottom + slot.top) / 2;
        const waypoints = buildOrthogonalWaypoints(parent.center, slot.center, spineCoord, orientation);
        const fullPathD = samplePolylineAt(waypoints, 1).fullPathD;
        const trunkPathD =
          waypoints.length >= 4 && parent.color !== slot.color
            ? `M ${waypoints[0].x.toFixed(1)} ${waypoints[0].y.toFixed(1)} L ${waypoints[1].x.toFixed(1)} ${waypoints[1].y.toFixed(1)}`
            : null;
        const edge: MeasuredEdge = {
          id: `${parent.id}__${slot.id}`,
          depth: slot.depth,
          color: slot.color,
          parentColor: parent.color,
          dimmed: slot.dimmed,
          waypoints,
          fullPathD,
          trunkPathD,
        };
        edges.push(edge);
        const bucket = edgesByDepth.get(slot.depth) ?? [];
        bucket.push(edge);
        edgesByDepth.set(slot.depth, bucket);
      }

      const computedStyle = window.getComputedStyle(scrollEl);
      const padLeft = parseFloat(computedStyle.paddingLeft) || 24;
      const padTop = parseFloat(computedStyle.paddingTop) || 24;
      const vw = scrollEl.clientWidth || 800;
      const vh = scrollEl.clientHeight || 400;
      const isDesktopFloating = typeof window !== 'undefined' && window.innerWidth >= 1024;
      const fitVw = isDesktopFloating ? Math.max(360, vw - 392) : vw;

      const depthFrames = new Map<number, CameraFrame>();
      for (let d = 0; d <= maxVisibleDepth; d += 1) {
        const list = nodesByDepth.get(d) ?? [];
        const focusNodes = list.filter((n) => !n.dimmed);
        const pts = (focusNodes.length > 0 ? focusNodes : list).map((n) => n.center);
        depthFrames.set(
          d,
          computeStageCameraFrame(pts, fitVw, vh, {
            padX: 135,
            padY: 92,
            maxCloseZoom: vw < 640 ? 1.42 : 1.72,
            minScale: 0.52,
          }),
        );
      }

      const allSlots = Array.from(slotMap.values());
      const nonDimmedAll = allSlots.filter((s) => !s.dimmed);
      const overviewPts = (nonDimmedAll.length > 0 ? nonDimmedAll : allSlots).map((s) => s.center);
      const overviewFrame = computeStageCameraFrame(overviewPts, fitVw, vh, {
        padX: 110,
        padY: 64,
        maxCloseZoom: 1.0,
        minScale: 0.44,
      });

      return { edges, edgesByDepth, depthFrames, overviewFrame, padLeft, padTop, vw, vh, fitVw };
    };

    const graph = measureGraph();
    setMeasuredEdges(graph.edges);

    const applyCameraFrame = (frame: CameraFrame) => {
      const desktopFloating =
        typeof window !== 'undefined' && window.innerWidth >= 1024 && !viewerCollapsedRef.current;
      const rightReserve = desktopFloating ? (isSplitViewerRef.current ? 392 : 328) : 0;
      const unobstructedCenterX = (graph.vw - rightReserve) / 2;
      const camX = unobstructedCenterX - graph.padLeft - frame.focusX * frame.scale;
      const camY = graph.vh / 2 - graph.padTop - frame.focusY * frame.scale;
      contentEl.style.transform = `translate3d(${camX.toFixed(2)}px, ${camY.toFixed(2)}px, 0) scale(${frame.scale.toFixed(4)})`;
      scrollEl.dataset.cameraScale = frame.scale.toFixed(2);
    };

    // Immediately position camera zoomed in on Life on frame 0
    const initialFrame = graph.depthFrames.get(0) ?? graph.overviewFrame;
    applyCameraFrame(initialFrame);

    let lastTime = performance.now();
    let lastStage: 'intro' | 'travel' | 'station' | 'zoomout' = 'intro';
    let lastDepth = 0;
    let lastStationReached = true;

    const tick = (now: number) => {
      if (cancelled) return;
      const dtMs = Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;

      const stepMs = Math.max(120, timingsRef.current.stepMs);
      elapsedUnitsRef.current += dtMs / stepMs;

      const snap = evaluateAnimationTimeline(elapsedUnitsRef.current, maxVisibleDepth);

      if (snap.stage === 'done') {
        finishAnimationNow();
        return;
      }

      if (snap.activeDepth !== lastDepth) {
        lastDepth = snap.activeDepth;
        setAnimDepth(snap.activeDepth);
      }
      if (snap.stationReached !== lastStationReached) {
        lastStationReached = snap.stationReached;
        setStationReached(snap.stationReached);
      }
      if (snap.stage !== lastStage) {
        lastStage = snap.stage;
        setAnimStage(snap.stage);
      }

      // Compute continuous zoomed-in camera frame tracking the moving dot(s)
      if (snap.stage === 'intro') {
        applyCameraFrame(graph.depthFrames.get(0) ?? graph.overviewFrame);
      } else if (snap.stage === 'travel') {
        const activeEdges = graph.edgesByDepth.get(snap.activeDepth) ?? [];
        const focusDotPoints: Point[] = [];
        const fallbackDotPoints: Point[] = [];

        const linesSvg = svgLinesRef.current;
        const dotsSvg = svgDotsRef.current;

        for (const edge of activeEdges) {
          const sample = samplePolylineAt(edge.waypoints, snap.travelProgress);

          if (linesSvg) {
            const pathEl = linesSvg.querySelector<SVGPathElement>(
              `[data-travel-edge="${CSS.escape(edge.id)}"]`,
            );
            if (pathEl) {
              pathEl.setAttribute('d', sample.partialPathD);
            }
          }

          if (dotsSvg) {
            const dotEl = dotsSvg.querySelector<SVGGElement>(
              `[data-travel-dot="${CSS.escape(edge.id)}"]`,
            );
            if (dotEl) {
              dotEl.setAttribute(
                'transform',
                `translate(${sample.point.x.toFixed(1)}, ${sample.point.y.toFixed(1)})`,
              );
            }
          }

          fallbackDotPoints.push(sample.point);
          if (!edge.dimmed) {
            focusDotPoints.push(sample.point);
          }
        }

        const trackedPoints = focusDotPoints.length > 0 ? focusDotPoints : fallbackDotPoints;
        const prevFrame = graph.depthFrames.get(Math.max(0, snap.activeDepth - 1)) ?? initialFrame;
        const nextFrame = graph.depthFrames.get(snap.activeDepth) ?? prevFrame;

        if (trackedPoints.length > 0) {
          const liveFit = computeStageCameraFrame(trackedPoints, graph.fitVw, graph.vh, {
            padX: 135,
            padY: 92,
            maxCloseZoom: graph.vw < 640 ? 1.42 : 1.72,
            minScale: 0.52,
          });
          const blendedScale = Math.min(
            liveFit.scale,
            lerp(prevFrame.scale, nextFrame.scale, snap.travelProgress),
          );
          applyCameraFrame({
            focusX: liveFit.focusX,
            focusY: liveFit.focusY,
            scale: blendedScale,
          });
        } else {
          applyCameraFrame(interpolateCameraFrame(prevFrame, nextFrame, snap.travelProgress));
        }
      } else if (snap.stage === 'station') {
        applyCameraFrame(graph.depthFrames.get(snap.activeDepth) ?? graph.overviewFrame);
      } else if (snap.stage === 'zoomout') {
        const finalStageFrame = graph.depthFrames.get(maxVisibleDepth) ?? graph.overviewFrame;
        applyCameraFrame(
          interpolateCameraFrame(finalStageFrame, graph.overviewFrame, snap.zoomOutProgress),
        );
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [animPhase, orientation, root, expandedIds, comparison, mode, maxVisibleDepth, finishAnimationNow]);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const updateSize = () => {
      setContentSize({
        width: el.offsetWidth,
        height: el.offsetHeight,
      });
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [root, expandedIds, mode, orientation]);

  // Smoothly center the shared split node in view once full cards are shown
  useEffect(() => {
    if (!comparison || animPhase === 'lines') return;
    const container = scrollRef.current;
    if (!container) return;

    const frame = window.requestAnimationFrame(() => {
      const targetId = comparison.deepestSharedNode.id;
      const escapedId = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(targetId) : targetId;
      const nodeEl = container.querySelector<HTMLElement>(`[data-node-id="${escapedId}"]`);
      if (!nodeEl) return;

      const containerRect = container.getBoundingClientRect();
      const nodeRect = nodeEl.getBoundingClientRect();
      const targetTop =
        container.scrollTop +
        (nodeRect.top - containerRect.top) -
        (orientation === 'vertical' ? containerRect.height * 0.3 : containerRect.height / 2) +
        nodeRect.height / 2;
      const targetLeft =
        container.scrollLeft +
        (nodeRect.left - containerRect.left) -
        (orientation === 'vertical' ? containerRect.width / 2 : containerRect.width * 0.25) +
        (orientation === 'vertical' ? nodeRect.width / 2 : 0);

      container.scrollTo({
        top: Math.max(0, targetTop),
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [comparison, orientation, root, animPhase]);

  // Smoothly center a single focused species in view when tracing from the Field Guide
  useEffect(() => {
    if (!focusedSpeciesId || comparison || animPhase === 'lines') return;
    const container = scrollRef.current;
    if (!container) return;

    const frame = window.requestAnimationFrame(() => {
      const targetId = `species:${focusedSpeciesId}`;
      const escapedId = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(targetId) : targetId;
      const nodeEl = container.querySelector<HTMLElement>(`[data-node-id="${escapedId}"]`);
      if (!nodeEl) return;

      const containerRect = container.getBoundingClientRect();
      const nodeRect = nodeEl.getBoundingClientRect();
      const targetTop =
        container.scrollTop +
        (nodeRect.top - containerRect.top) -
        containerRect.height / 2 +
        nodeRect.height / 2;
      const targetLeft =
        container.scrollLeft +
        (nodeRect.left - containerRect.left) -
        containerRect.width * 0.65 +
        nodeRect.width / 2;

      container.scrollTo({
        top: Math.max(0, targetTop),
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [focusedSpeciesId, comparison, orientation, root, animPhase]);

  // Without an active comparison, keep the root node cleanly centered in view on initial load / reset / mode switch
  const exploreResetSignal = mode === 'explore' ? expandedIds.size : 0;
  const isBuildEmpty = Object.keys(placedBySlotId).length === 0;

  useEffect(() => {
    if (comparison || focusedSpeciesId || animPhase === 'lines') return;
    if (mode === 'explore' && orientation === 'horizontal' && expandedIds.size > 2) return;
    if (mode === 'build' && !isBuildEmpty) return;
    const container = scrollRef.current;
    if (!container) return;

    const frame = window.requestAnimationFrame(() => {
      const rootEl = container.querySelector<HTMLElement>('[data-node-id="root"]');
      if (!rootEl) return;
      const containerRect = container.getBoundingClientRect();
      const rootRect = rootEl.getBoundingClientRect();

      if (orientation === 'vertical') {
        const targetLeft =
          container.scrollLeft +
          (rootRect.left - containerRect.left) -
          containerRect.width / 2 +
          rootRect.width / 2;

        container.scrollTo({
          top: 0,
          left: Math.max(0, targetLeft),
          behavior: 'auto',
        });
      } else {
        const targetTop =
          container.scrollTop +
          (rootRect.top - containerRect.top) -
          containerRect.height / 2 +
          rootRect.height / 2;

        container.scrollTo({
          top: Math.max(0, targetTop),
          left: 0,
          behavior: 'auto',
        });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [mode, orientation, root, comparison, focusedSpeciesId, animPhase, exploreResetSignal, isBuildEmpty]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, select, input, a, [draggable="true"]')) return;
    const container = scrollRef.current;
    if (!container) return;

    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: container.scrollLeft,
      scrollTop: container.scrollTop,
    };
    setIsDragging(true);
    container.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOriginRef.current || !scrollRef.current) return;
    const dx = e.clientX - dragOriginRef.current.x;
    const dy = e.clientY - dragOriginRef.current.y;
    scrollRef.current.scrollLeft = dragOriginRef.current.scrollLeft - dx;
    scrollRef.current.scrollTop = dragOriginRef.current.scrollTop - dy;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    dragOriginRef.current = null;
    if (scrollRef.current?.hasPointerCapture(e.pointerId)) {
      scrollRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && animPhase !== 'lines') {
      const dist = getTouchDistance(
        { x: e.touches[0].clientX, y: e.touches[0].clientY },
        { x: e.touches[1].clientX, y: e.touches[1].clientY },
      );
      if (dist > 0) {
        pinchStateRef.current = { startDistance: dist, startZoom: zoom };
      }
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 2 || !pinchStateRef.current || animPhase === 'lines') return;
    const dist = getTouchDistance(
      { x: e.touches[0].clientX, y: e.touches[0].clientY },
      { x: e.touches[1].clientX, y: e.touches[1].clientY },
    );
    const nextZoom = computePinchZoom(
      pinchStateRef.current.startZoom,
      pinchStateRef.current.startDistance,
      dist,
    );
    if (nextZoom !== zoom) {
      onZoomChange(nextZoom);
    }
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchStateRef.current = null;
    }
  };

  const handleZoomOut = () => onZoomChange(Math.max(50, zoom - 10));
  const handleZoomIn = () => onZoomChange(Math.min(150, zoom + 10));
  const handleZoomReset = () => onZoomChange(100);
  const handleZoomFit = () => {
    const container = scrollRef.current;
    if (!container || contentSize.width <= 0 || contentSize.height <= 0) {
      onZoomChange(100);
      return;
    }
    const fitPct = computeFitZoom(
      contentSize.width,
      contentSize.height,
      container.clientWidth,
      container.clientHeight,
    );
    onZoomChange(fitPct);
    window.requestAnimationFrame(() => {
      const rootEl = container.querySelector<HTMLElement>('[data-node-id="root"]');
      if (!rootEl) return;
      const cRect = container.getBoundingClientRect();
      const rRect = rootEl.getBoundingClientRect();
      const targetTop =
        container.scrollTop + (rRect.top - cRect.top) - cRect.height / 2 + rRect.height / 2;
      container.scrollTo({
        top: Math.max(0, targetTop),
        left: 0,
        behavior: 'smooth',
      });
    });
  };

  const activeOptionsCount =
    (orientation === 'vertical' ? 1 : 0) +
    (animationSpeed !== 1 ? 1 : 0) +
    (soundEnabled ? 1 : 0) +
    (voiceEnabled ? 1 : 0);

  return (
    <div
      className={
        embedded || isFullScreen
          ? `bg-white flex flex-col${isFullScreen ? ' flex-1 min-h-0' : ''}`
          : 'rounded-3xl border border-slate-200/90 bg-white shadow-xs overflow-hidden flex flex-col'
      }
    >
      {/* Streamlined, kid-friendly Canvas Bar (single compact scrollable row on phones; popover anchored outside scroll strip) */}
      <div className="relative border-b border-slate-100 bg-slate-50/75 shrink-0" ref={optionsMenuRef}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2">
          <div
            className={`text-xs text-slate-600 min-w-0 ${
              animPhase === 'lines' && stepSummary ? 'block' : 'hidden sm:block'
            }`}
          >
            {animPhase === 'lines' && stepSummary ? (
              <div className="flex items-center gap-2.5" role="status" aria-live="polite">
                <span className="font-semibold text-teal-900">{stepSummary}</span>
                <span className="hidden sm:inline-flex items-center gap-1" aria-hidden="true">
                  {Array.from({ length: maxVisibleDepth + 1 }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        animStage === 'zoomout' || idx < animDepth
                          ? 'w-2 bg-teal-600'
                          : idx === animDepth
                            ? 'w-4 bg-teal-700'
                            : 'w-1.5 bg-slate-300'
                      }`}
                    />
                  ))}
                </span>
              </div>
            ) : (
              <span className="text-slate-500">
                {canvasHint ?? 'Tap any box to open or fold · Drag or pinch to explore'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap sm:overflow-visible">
            {/* Manual-only Play journey / Show tree now animation control */}
            {animPhase === 'lines' ? (
              <button
                type="button"
                onClick={finishAnimationNow}
                className="inline-flex items-center gap-1.5 px-3 h-9 sm:h-8 rounded-xl border border-teal-300 bg-teal-50 text-teal-900 text-xs font-semibold hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <FastForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Show tree now</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="play-journey-btn"
                onClick={() => setLocalReplayCount((c) => c + 1)}
                disabled={maxVisibleDepth === 0}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 sm:h-8 rounded-xl border border-teal-200 bg-teal-50/70 text-teal-900 text-xs font-semibold hover:bg-teal-100/80 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                <span className="sm:hidden">Play</span>
                <span className="hidden sm:inline">Play journey</span>
              </button>
            )}

            {/* Optional Expand / Collapse all */}
            {onToggleExpandAll && (
              <button
                type="button"
                onClick={onToggleExpandAll}
                className="inline-flex items-center gap-1 px-2.5 h-9 sm:h-8 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <ChevronsUpDown className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
                <span>{isAllExpanded ? 'Fold all' : 'Open all'}</span>
              </button>
            )}

            {/* Compact Zoom controls (tap percentage to reset to 100%) */}
            <div
              className="inline-flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden shrink-0"
              role="group"
              aria-label="Zoom controls"
            >
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 50}
                aria-label="Zoom out"
                className="inline-flex items-center justify-center w-9 sm:w-8 h-9 sm:h-8 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 cursor-pointer transition-colors"
              >
                <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleZoomReset}
                disabled={zoom === 100}
                aria-label={`Current zoom ${zoom}%, click to reset zoom to 100%`}
                title="Reset zoom to 100%"
                data-testid="zoom-percentage"
                className="min-w-[44px] h-9 sm:h-8 px-1 text-center text-xs font-semibold tabular-nums text-slate-700 border-x border-slate-100 hover:bg-slate-50 disabled:hover:bg-white cursor-pointer disabled:cursor-default"
              >
                {zoom}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= 150}
                aria-label="Zoom in"
                className="inline-flex items-center justify-center w-9 sm:w-8 h-9 sm:h-8 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 cursor-pointer transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* One-tap Fit tree button */}
            <button
              type="button"
              data-testid="zoom-fit-btn"
              onClick={handleZoomFit}
              aria-label="Fit tree to screen"
              title="Fit tree to screen"
              className="inline-flex items-center gap-1 px-2.5 h-9 sm:h-8 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <Scan className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              <span>Fit</span>
            </button>

            {/* Single unified Reset button (only rendered when parent passes onResetTree) */}
            {onResetTree && (
              <button
                type="button"
                onClick={onResetTree}
                aria-label="Reset tree"
                title="Reset tree"
                className="inline-flex items-center gap-1 px-2.5 h-9 sm:h-8 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-semibold hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Reset</span>
              </button>
            )}

            {/* View Options trigger */}
            <button
              type="button"
              data-testid="canvas-options-btn"
              aria-expanded={optionsOpen}
              aria-haspopup="true"
              onClick={() => setOptionsOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 h-9 sm:h-8 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                optionsOpen || activeOptionsCount > 0
                  ? 'border-teal-300 bg-teal-50/80 text-teal-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Options</span>
              {activeOptionsCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-teal-700 text-white text-[10px] font-bold tabular-nums">
                  {activeOptionsCount}
                </span>
              )}
            </button>

            {/* Full screen / Back to view toggle */}
            {onToggleFullScreen && (
              <button
                type="button"
                data-testid="toggle-fullscreen-btn"
                aria-pressed={Boolean(isFullScreen)}
                aria-label={isFullScreen ? 'Back to normal view' : 'Expand tree to full screen'}
                onClick={onToggleFullScreen}
                className={`inline-flex items-center gap-1.5 px-2.5 h-9 sm:h-8 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  isFullScreen
                    ? 'border-teal-300 bg-teal-50 text-teal-950 hover:bg-teal-100 shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {isFullScreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>Back to view</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                    <span>Full</span>
                    <span className="hidden sm:inline">screen</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* View Options popover anchored outside the horizontal scroll strip so it never clips on phones */}
        {optionsOpen && (
          <div
            data-testid="canvas-options-popover"
            role="dialog"
            aria-label="Tree view options"
            className="absolute right-2.5 sm:right-4 top-full mt-1.5 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white border border-slate-200 shadow-xl p-3.5 z-50 space-y-3.5 animate-branch-in"
          >
            {/* Orientation */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Tree direction
              </p>
              <div
                className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100"
                role="group"
                aria-label="Tree orientation"
              >
                <button
                  type="button"
                  aria-pressed={orientation === 'horizontal'}
                  onClick={() => onOrientationChange('horizontal')}
                  className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    orientation === 'horizontal'
                      ? 'bg-white text-teal-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Left to right</span>
                </button>
                <button
                  type="button"
                  aria-pressed={orientation === 'vertical'}
                  onClick={() => onOrientationChange('vertical')}
                  className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    orientation === 'vertical'
                      ? 'bg-white text-teal-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ArrowDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Top to bottom</span>
                </button>
              </div>
            </div>

            {/* Animation speed */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Journey speed</span>
              </div>
              <div
                className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-slate-100"
                role="group"
                aria-label="Animation speed"
              >
                {ANIMATION_SPEED_OPTIONS.map((spd) => {
                  const active = animationSpeed === spd;
                  return (
                    <button
                      key={spd}
                      type="button"
                      aria-pressed={active}
                      aria-label={`Animation speed ${spd}x`}
                      onClick={() => onAnimationSpeedChange(spd)}
                      className={`h-9 sm:h-8 rounded-lg text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-teal-900 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {spd}×
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sound & Read aloud */}
            {(onToggleSound || (onToggleVoice && speechAvailable)) && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Audio helpers
                </p>
                <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Audio controls">
                  {onToggleSound && (
                    <button
                      type="button"
                      aria-pressed={soundEnabled}
                      data-testid="toggle-sound"
                      onClick={onToggleSound}
                      className={`inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        soundEnabled
                          ? 'bg-teal-50 border-teal-300 text-teal-900'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {soundEnabled ? (
                        <Volume2 className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      )}
                      <span>Sound</span>
                    </button>
                  )}
                  {onToggleVoice && speechAvailable && (
                    <button
                      type="button"
                      aria-pressed={voiceEnabled}
                      data-testid="toggle-voice"
                      onClick={onToggleVoice}
                      className={`inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        voiceEnabled
                          ? 'bg-teal-50 border-teal-300 text-teal-900'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <AudioLines
                        className={`w-3.5 h-3.5 shrink-0 ${voiceEnabled ? 'text-teal-700' : 'text-slate-400'}`}
                        aria-hidden="true"
                      />
                      <span>Read aloud</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Relative viewport wrapper anchoring the Floating Stage Viewer beside the zoomed-in tree */}
      <div className={isFullScreen ? 'relative flex-1 min-h-0 flex flex-col' : 'relative'}>
        {animPhase === 'lines' && activeStagePresentation && (
          <div className="p-3 pb-0 bg-[#FAFDFB] border-b border-slate-100 lg:border-b-0 lg:bg-transparent lg:p-0 lg:absolute lg:top-4 lg:right-4 lg:z-30">
            <FloatingStageViewer
              presentation={activeStagePresentation}
              stepNumber={Math.min(animDepth + 1, maxVisibleDepth + 1)}
              totalSteps={maxVisibleDepth + 1}
              isZoomingOut={animStage === 'zoomout'}
              collapsed={viewerCollapsed}
              onToggleCollapse={() => setViewerCollapsed((prev) => !prev)}
              voiceSupported={speechAvailable}
              onSpeakStage={() => speakText(formatPresentationNarration(activeStagePresentation))}
            />
          </div>
        )}

        {/* Scrollable + draggable + pinch-zoomable tree viewport */}
        <div
          ref={scrollRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          data-testid="tree-scroll-viewport"
          data-orientation={orientation}
          data-anim-phase={animPhase}
          data-anim-stage={animStage}
          data-anim-depth={animDepth}
          data-anim-speed={animationSpeed}
          className={`tree-canvas-dots relative overscroll-contain p-3.5 sm:p-7 select-none ${
            animPhase === 'lines' ? 'overflow-hidden' : 'overflow-auto'
          } ${
            isFullScreen
              ? 'flex-1 min-h-0'
              : mode === 'build'
                ? 'min-h-[300px] h-[44dvh] sm:min-h-[360px] sm:max-h-[58vh]'
                : 'min-h-[360px] h-[58dvh] sm:min-h-[440px] sm:h-[64vh] max-h-[700px]'
          } ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        >
        <div
          className={orientation === 'vertical' && animPhase !== 'lines' ? 'mx-auto' : ''}
          style={{
            width:
              animPhase !== 'lines' && contentSize.width > 0
                ? `${Math.ceil(contentSize.width * userScale)}px`
                : 'auto',
            height:
              animPhase !== 'lines' && contentSize.height > 0
                ? `${Math.ceil(contentSize.height * userScale)}px`
                : 'auto',
          }}
        >
          <div
            ref={contentRef}
            className={`relative inline-block origin-top-left ${
              animPhase === 'lines' ? 'will-change-transform' : 'transition-transform duration-150 ease-out'
            }`}
            style={
              animPhase === 'lines'
                ? undefined
                : {
                    transform: `scale(${userScale})`,
                  }
            }
          >
            {/* Synced SVG path layer drawn smoothly behind the gliding dot */}
            {animPhase === 'lines' && measuredEdges.length > 0 && (
              <svg
                ref={svgLinesRef}
                className="pointer-events-none absolute inset-0 z-0 overflow-visible"
                width={Math.max(1, contentSize.width)}
                height={Math.max(1, contentSize.height)}
                aria-hidden="true"
              >
                {measuredEdges.map((edge) => {
                  const isCompleted =
                    edge.depth < animDepth || (edge.depth === animDepth && stationReached);
                  if (isCompleted) {
                    return (
                      <path
                        key={edge.id}
                        d={edge.fullPathD}
                        fill="none"
                        stroke={edge.color}
                        strokeWidth={3.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={edge.dimmed ? 0.25 : 1}
                      />
                    );
                  }
                  if (animStage === 'travel' && edge.depth === animDepth) {
                    const startPt = edge.waypoints[0];
                    return (
                      <path
                        key={edge.id}
                        data-travel-edge={edge.id}
                        d={`M ${startPt.x.toFixed(1)} ${startPt.y.toFixed(1)}`}
                        fill="none"
                        stroke={edge.color}
                        strokeWidth={4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={edge.dimmed ? 0.25 : 1}
                      />
                    );
                  }
                  return null;
                })}

                {/* Preserve shared parent trunk color cleanly up to branch split junctions */}
                {measuredEdges.map((edge) => {
                  if (!edge.trunkPathD || edge.dimmed) return null;
                  const isCompleted =
                    edge.depth < animDepth || (edge.depth === animDepth && stationReached);
                  if (!isCompleted) return null;
                  return (
                    <path
                      key={`${edge.id}__trunk`}
                      d={edge.trunkPathD}
                      fill="none"
                      stroke={edge.parentColor}
                      strokeWidth={3.8}
                      strokeLinecap="round"
                    />
                  );
                })}
              </svg>
            )}

            <BranchRow
              node={root}
              parentNode={null}
              depth={0}
              mode={mode}
              orientation={orientation}
              expandedIds={expandedIds}
              onToggleNode={onToggleNode}
              comparison={comparison}
              traitHighlight={traitHighlight}
              timeMachineHighlight={timeMachineHighlight}
              onSelectSpecies={onSelectSpecies}
              placedBySlotId={placedBySlotId}
              justPlacedSlotId={justPlacedSlotId}
              glowNodeIds={glowNodeIds}
              selectedTraySpeciesId={selectedTraySpeciesId}
              onAttemptSlotPlace={onAttemptSlotPlace}
              dragOverSlotId={dragOverSlotId}
              setDragOverSlotId={setDragOverSlotId}
              animPhase={animPhase}
              animDepth={animDepth}
              stationReached={stationReached}
              isZoomingOut={animStage === 'zoomout'}
              justBloomed={justBloomed}
            />

            {/* Glowing traveling explorer dot(s) gliding along the line and resting on each arrived station */}
            {animPhase === 'lines' &&
              (animStage === 'travel' || animStage === 'station') &&
              measuredEdges.length > 0 && (
                <svg
                  ref={svgDotsRef}
                  className="pointer-events-none absolute inset-0 z-20 overflow-visible"
                  width={Math.max(1, contentSize.width)}
                  height={Math.max(1, contentSize.height)}
                  aria-hidden="true"
                >
                  {measuredEdges
                    .filter((edge) => edge.depth === animDepth && !edge.dimmed)
                    .map((edge) => {
                      const anchorPt =
                        animStage === 'station'
                          ? edge.waypoints[edge.waypoints.length - 1]
                          : edge.waypoints[0];
                      return (
                        <g
                          key={edge.id}
                          data-travel-dot={edge.id}
                          transform={`translate(${anchorPt.x.toFixed(1)}, ${anchorPt.y.toFixed(1)})`}
                        >
                          <circle r={18} fill={edge.color} opacity={0.18} />
                          <circle r={11} fill={edge.color} opacity={0.36} />
                          <circle r={6.5} fill={edge.color} stroke="#FFFFFF" strokeWidth={2.4} />
                        </g>
                      );
                    })}
                </svg>
              )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
