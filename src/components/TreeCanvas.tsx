import { useCallback, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import type { SpeciesRecord, TreeNode } from '../types/species';
import type { AnimationSpeed, PathComparisonResult } from '../utils/taxonomy';
import { DEFAULT_STAGE_CATALOG_MAP } from '../utils/stageCatalog';
import type { StageCatalogMap } from '../utils/stageCatalog';
import type { TraitHighlightResult } from '../utils/traitExplorer';
import type { TimeMachineHighlight } from '../utils/scienceEngine';
import { isSpeechSupported, speakText } from '../utils/soundAndSpeech';
import { getRovingTabNodeId, resolveTreeKeyAction } from '../utils/treeKeyboardNav';
import { FloatingStageViewer } from './FloatingStageViewer';
import { formatPresentationNarration } from './tree/treeStyles';
import type { TreeMode, TreeOrientation } from './tree/treeStyles';
import { TreeBranchRow } from './tree/TreeNodeCards';
import { TreeCanvasToolbar } from './tree/TreeCanvasToolbar';
import { useTreeViewportGestures } from './tree/useTreeViewportGestures';
import { useTreeGrowthAnimation } from './tree/useTreeGrowthAnimation';
import {
  TreeAnimationDotsOverlay,
  TreeAnimationLinesOverlay,
} from './tree/TreeAnimationOverlays';

export type { TreeMode, TreeOrientation } from './tree/treeStyles';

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
  const svgLinesRef = useRef<SVGSVGElement>(null);
  const svgDotsRef = useRef<SVGSVGElement>(null);

  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);

  const userScale = zoom / 100;
  const speechAvailable = isSpeechSupported();

  const {
    animPhase,
    animStage,
    animDepth,
    stationReached,
    justBloomed,
    viewerCollapsed,
    toggleViewerCollapsed,
    measuredEdges,
    maxVisibleDepth,
    stepSummary,
    activeStagePresentation,
    replayJourney,
    finishAnimationNow,
  } = useTreeGrowthAnimation({
    scrollRef,
    contentRef,
    svgLinesRef,
    svgDotsRef,
    root,
    mode,
    orientation,
    expandedIds,
    stageCatalog,
    animationSpeed,
    animateTrigger,
    userScale,
    comparison,
    placedBySlotId,
    soundEnabled,
    voiceEnabled,
  });

  const {
    contentSize,
    isDragging,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleZoomOut,
    handleZoomIn,
    handleZoomReset,
    handleZoomFit,
    focusAndScrollNode,
  } = useTreeViewportGestures({
    scrollRef,
    contentRef,
    root,
    mode,
    orientation,
    expandedIds,
    zoom,
    onZoomChange,
    animPhase,
    comparison,
    focusedSpeciesId,
    placedBySlotId,
  });

  const rovingTabNodeId = useMemo(
    () => getRovingTabNodeId(root, expandedIds, focusedNodeId),
    [root, expandedIds, focusedNodeId],
  );

  const handleNodeKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, node: TreeNode, parentNode: TreeNode | null) => {
      if (animPhase === 'lines') return;

      const action = resolveTreeKeyAction({
        key: e.key,
        nodeId: node.id,
        orientation,
        expandedIds,
        root,
      });

      if (action.type === 'none') return;
      e.preventDefault();

      if (action.type === 'focus') {
        setFocusedNodeId(action.targetId);
        focusAndScrollNode(action.targetId);
        return;
      }

      if (action.type === 'toggle') {
        onToggleNode(action.nodeId);
        return;
      }

      if (action.type === 'activate') {
        const placedAnimal = mode === 'build' ? placedBySlotId[node.id] : node.speciesRecord;
        if (mode === 'build' && !placedAnimal && parentNode) {
          onAttemptSlotPlace?.(node.id, parentNode);
        } else if (placedAnimal) {
          onSelectSpecies?.(placedAnimal);
        }
      }
    },
    [
      animPhase,
      orientation,
      expandedIds,
      root,
      focusAndScrollNode,
      onToggleNode,
      mode,
      placedBySlotId,
      onAttemptSlotPlace,
      onSelectSpecies,
    ],
  );

  return (
    <div
      className={
        embedded || isFullScreen
          ? `bg-white flex flex-col${isFullScreen ? ' flex-1 min-h-0' : ''}`
          : 'rounded-3xl border border-slate-200/90 bg-white shadow-xs overflow-hidden flex flex-col'
      }
    >
      <TreeCanvasToolbar
        animPhase={animPhase}
        animStage={animStage}
        animDepth={animDepth}
        maxVisibleDepth={maxVisibleDepth}
        stepSummary={stepSummary}
        canvasHint={canvasHint}
        onPlayJourney={replayJourney}
        onFinishAnimationNow={finishAnimationNow}
        isAllExpanded={isAllExpanded}
        onToggleExpandAll={onToggleExpandAll}
        zoom={zoom}
        onZoomOut={handleZoomOut}
        onZoomIn={handleZoomIn}
        onZoomReset={handleZoomReset}
        onZoomFit={handleZoomFit}
        onResetTree={onResetTree}
        orientation={orientation}
        onOrientationChange={onOrientationChange}
        animationSpeed={animationSpeed}
        onAnimationSpeedChange={onAnimationSpeedChange}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        voiceEnabled={voiceEnabled}
        onToggleVoice={onToggleVoice}
        speechAvailable={speechAvailable}
        isFullScreen={isFullScreen}
        onToggleFullScreen={onToggleFullScreen}
      />

      <div className={isFullScreen ? 'relative flex-1 min-h-0 flex flex-col' : 'relative'}>
        {animPhase === 'lines' && activeStagePresentation && (
          <div className="p-3 pb-0 bg-[#FAFDFB] border-b border-slate-100 lg:border-b-0 lg:bg-transparent lg:p-0 lg:absolute lg:top-4 lg:right-4 lg:z-30">
            <FloatingStageViewer
              presentation={activeStagePresentation}
              stepNumber={Math.min(animDepth + 1, maxVisibleDepth + 1)}
              totalSteps={maxVisibleDepth + 1}
              isZoomingOut={animStage === 'zoomout'}
              collapsed={viewerCollapsed}
              onToggleCollapse={toggleViewerCollapsed}
              voiceSupported={speechAvailable}
              onSpeakStage={() => speakText(formatPresentationNarration(activeStagePresentation))}
            />
          </div>
        )}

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
              role="tree"
              aria-label={mode === 'build' ? 'Build the animal tree game' : 'Interactive Tree of Life'}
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
              {animPhase === 'lines' && (
                <TreeAnimationLinesOverlay
                  svgRef={svgLinesRef}
                  measuredEdges={measuredEdges}
                  contentWidth={contentSize.width}
                  contentHeight={contentSize.height}
                  animDepth={animDepth}
                  animStage={animStage}
                  stationReached={stationReached}
                />
              )}

              <TreeBranchRow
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
                rovingTabNodeId={rovingTabNodeId}
                onFocusNode={setFocusedNodeId}
                onNodeKeyDown={handleNodeKeyDown}
              />

              {animPhase === 'lines' && (
                <TreeAnimationDotsOverlay
                  svgRef={svgDotsRef}
                  measuredEdges={measuredEdges}
                  contentWidth={contentSize.width}
                  contentHeight={contentSize.height}
                  animDepth={animDepth}
                  animStage={animStage}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
