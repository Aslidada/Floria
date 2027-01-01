import { memo } from 'react';
import type { DragEvent, KeyboardEvent } from 'react';
import {
  ChevronRight,
  ChevronDown,
  HelpCircle,
  Sparkles,
  CheckCircle2,
  PartyPopper,
} from 'lucide-react';
import type { SpeciesRecord, TreeNode } from '../../types/species';
import { formatExploreCount, formatTaxonWithCommonName } from '../../data/taxonomyRegistry';
import { getClassPalette, NEUTRAL_PALETTE } from '../../utils/classColors';
import { formatLatinName, RANK_DISPLAY } from '../../utils/taxonomy';
import type { PathComparisonResult } from '../../utils/taxonomy';
import type { TraitHighlightResult } from '../../utils/traitExplorer';
import type { TimeMachineHighlight } from '../../utils/scienceEngine';
import { SpeciesPortrait } from '../SpeciesPortrait';
import {
  countRemainingInSubtree,
  DIMMED_LINE,
  getBranchRole,
  getLineColor,
} from './treeStyles';
import type { TreeMode, TreeOrientation } from './treeStyles';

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

export interface TreeBranchRowProps {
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
  rovingTabNodeId: string;
  onFocusNode: (nodeId: string) => void;
  onNodeKeyDown: (e: KeyboardEvent<HTMLButtonElement>, node: TreeNode, parentNode: TreeNode | null) => void;
}

export const TreeBranchRow = memo(function TreeBranchRow({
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
  rovingTabNodeId,
  onFocusNode,
  onNodeKeyDown,
}: TreeBranchRowProps) {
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

  const isLinesOnly = animPhase === 'lines';
  const bloomClass = justBloomed ? 'animate-card-bloom' : '';
  const tabIndex = rovingTabNodeId === node.id ? 0 : -1;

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
          role="treeitem"
          aria-level={depth + 1}
          tabIndex={tabIndex}
          data-node-id={node.id}
          data-testid={`open-slot-${node.id}`}
          data-family={parentNode.label}
          onFocus={() => onFocusNode(node.id)}
          onKeyDown={(e) => onNodeKeyDown(e, node, parentNode)}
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
          role="treeitem"
          aria-level={depth + 1}
          tabIndex={tabIndex}
          data-node-id={node.id}
          data-rank="species"
          onFocus={() => onFocusNode(node.id)}
          onKeyDown={(e) => onNodeKeyDown(e, node, parentNode)}
          onClick={() => onSelectSpecies?.(placedAnimal)}
          className={`w-[208px] shrink-0 h-[68px] p-2.5 rounded-2xl border flex items-center gap-2.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${
            mode === 'explore' ? 'tree-leaf-contain' : 'tree-node-contain'
          } ${tipBorderBg} ${tipOpacity} ${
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
          role="treeitem"
          aria-level={depth + 1}
          aria-expanded={isExpanded}
          tabIndex={tabIndex}
          data-node-id={node.id}
          data-rank={node.rank}
          title={nodeTitleTooltip}
          onFocus={() => onFocusNode(node.id)}
          onKeyDown={(e) => onNodeKeyDown(e, node, parentNode)}
          onClick={() => onToggleNode(node.id)}
          className={`tree-node-contain w-[178px] shrink-0 min-h-[76px] px-3 py-2.5 rounded-2xl border text-left transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 ${cardStyle} ${opacityStyle} ${bloomClass}`}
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

      {isExpanded && node.children.length > 0 && (
        <div
          role="group"
          className={`${
            isHorizontal ? 'flex flex-row items-center' : 'flex flex-col items-center'
          } ${!isLinesOnly && expandedIds.size <= 40 ? 'animate-branch-in' : ''}`}
        >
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

                  <TreeBranchRow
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
                    rovingTabNodeId={rovingTabNodeId}
                    onFocusNode={onFocusNode}
                    onNodeKeyDown={onNodeKeyDown}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
