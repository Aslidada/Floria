import { useEffect, useMemo, useState } from 'react';
import {
  GitFork,
  GitBranch,
  X,
  Layers,
  Search,
  Sparkles,
  History,
  Check,
} from 'lucide-react';
import type { SpeciesRecord, TreeNode } from '../types/species';
import { getAllExpandableNodeIds, pruneTreeToComparison } from '../utils/taxonomy';
import type { AnimationSpeed, PathComparisonResult } from '../utils/taxonomy';
import type { TreeLearningMode } from '../utils/evolutionTree';
import type { StageCatalogMap } from '../utils/stageCatalog';
import { TRAIT_LENSES } from '../utils/traitExplorer';
import type { TraitHighlightResult, TraitLensId } from '../utils/traitExplorer';
import { SURPRISING_COUSIN_PAIRS } from '../utils/scienceEngine';
import type { TimeMachineHighlight } from '../utils/scienceEngine';
import { AnimalSearchPicker } from './AnimalSearchPicker';
import { TimeMachineBar } from './TimeMachineBar';
import { RelationshipDiscoveryCard } from './RelationshipDiscoveryCard';
import { DualLineageStrip } from './DualLineageStrip';
import { TreeCanvas } from './TreeCanvas';
import type { TreeOrientation } from './TreeCanvas';

type ExploreToolPanel = 'none' | 'find' | 'compare' | 'traits' | 'time';

interface ExploreViewProps {
  speciesList: SpeciesRecord[];
  treeRoot: TreeNode;
  learningMode: TreeLearningMode;
  onLearningModeChange: (mode: TreeLearningMode) => void;
  activeCladeNode: TreeNode | null;
  onDismissCladeNote: () => void;
  stageCatalog: StageCatalogMap;
  orientation: TreeOrientation;
  onOrientationChange: (next: TreeOrientation) => void;
  expandedIds: Set<string>;
  onToggleNode: (nodeId: string) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onResetTree: () => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  animationSpeed: AnimationSpeed;
  onAnimationSpeedChange: (speed: AnimationSpeed) => void;
  animateTrigger: number;
  firstAnimalId: string;
  secondAnimalId: string;
  onFirstAnimalChange: (id: string) => void;
  onSecondAnimalChange: (id: string) => void;
  comparison: PathComparisonResult | null;
  showFullComparisonTree: boolean;
  onToggleFullComparisonTree: () => void;
  onHighlightPath: () => void;
  onQuickComparePair: (firstId: string, secondId: string) => void;
  onShowEvolutionaryRelationship: (firstId: string, secondId: string) => void;
  onFocusSingleSpecies: (speciesId: string) => void;
  onClearComparison: () => void;
  activeTraitLens: TraitLensId;
  traitHighlight: TraitHighlightResult | null;
  onSelectTraitLens: (lensId: TraitLensId) => void;
  timeMachineMya: number;
  timeMachineOpen: boolean;
  timeMachineHighlight: TimeMachineHighlight | null;
  onSelectTimeMachineMya: (mya: number) => void;
  onToggleTimeMachine: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onOpenSpecies: (species: SpeciesRecord) => void;
}

export function ExploreView({
  speciesList,
  treeRoot,
  learningMode,
  onLearningModeChange,
  activeCladeNode,
  onDismissCladeNote,
  stageCatalog,
  orientation,
  onOrientationChange,
  expandedIds,
  onToggleNode,
  onExpandAll,
  onCollapseAll,
  onResetTree,
  zoom,
  onZoomChange,
  animationSpeed,
  onAnimationSpeedChange,
  animateTrigger,
  firstAnimalId,
  secondAnimalId,
  onFirstAnimalChange,
  onSecondAnimalChange,
  comparison,
  showFullComparisonTree,
  onToggleFullComparisonTree,
  onQuickComparePair,
  onShowEvolutionaryRelationship,
  onFocusSingleSpecies,
  onClearComparison,
  activeTraitLens,
  traitHighlight,
  onSelectTraitLens,
  timeMachineMya,
  timeMachineOpen,
  timeMachineHighlight,
  onSelectTimeMachineMya,
  onToggleTimeMachine,
  soundEnabled,
  onToggleSound,
  voiceEnabled,
  onToggleVoice,
  onOpenSpecies,
}: ExploreViewProps) {
  const [activeTool, setActiveTool] = useState<ExploreToolPanel>('none');
  const [isFullScreen, setIsFullScreen] = useState(false);

  // Lock background page scroll and allow Escape to return from full screen (only when no modal/popover dialog is open)
  useEffect(() => {
    if (!isFullScreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !document.querySelector('[role="dialog"]')) {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullScreen]);

  // Keep Time Machine panel synced if toggled externally or reset
  useEffect(() => {
    if (timeMachineOpen && !comparison) {
      setActiveTool('time');
    } else if (!timeMachineOpen && activeTool === 'time' && timeMachineMya === 0) {
      setActiveTool('none');
    }
  }, [timeMachineOpen, comparison, timeMachineMya, activeTool]);

  const sortedSpecies = useMemo(
    () => [...speciesList].sort((a, b) => a.name.localeCompare(b.name)),
    [speciesList],
  );

  const selectedFirstSpecies = useMemo(
    () => speciesList.find((s) => s.id === firstAnimalId) ?? null,
    [speciesList, firstAnimalId],
  );
  const selectedSecondSpecies = useMemo(
    () => speciesList.find((s) => s.id === secondAnimalId) ?? null,
    [speciesList, secondAnimalId],
  );

  const displayedRoot = useMemo(() => {
    if (comparison && !showFullComparisonTree) {
      return pruneTreeToComparison(treeRoot, comparison);
    }
    return treeRoot;
  }, [treeRoot, comparison, showFullComparisonTree]);

  const allExpandableIds = useMemo(() => getAllExpandableNodeIds(treeRoot), [treeRoot]);
  const isAllExpanded = allExpandableIds.size > 0 && expandedIds.size >= allExpandableIds.size;

  const showCommonAncestors = learningMode === 'evolution';
  const discoverySpeciesA = comparison ? comparison.speciesA : selectedFirstSpecies;
  const discoverySpeciesB = comparison ? comparison.speciesB : selectedSecondSpecies;
  const showRelationshipDiscovery = Boolean(discoverySpeciesA && discoverySpeciesB);
  const showFocusedSingleAnimalStrip = Boolean(
    selectedFirstSpecies && !selectedSecondSpecies && !comparison,
  );

  const handleToggleCommonAncestors = () => {
    onLearningModeChange(showCommonAncestors ? 'classification' : 'evolution');
  };

  const handleToggleTool = (tool: Exclude<ExploreToolPanel, 'none'>) => {
    if (tool === 'time') {
      if (activeTool === 'time') {
        setActiveTool('none');
        if (timeMachineOpen) onToggleTimeMachine();
      } else {
        setActiveTool('time');
        if (!timeMachineOpen) onToggleTimeMachine();
      }
      return;
    }

    // Closing Time Machine cleanly when switching to Compare or Traits
    if (activeTool === 'time' && timeMachineOpen) {
      onToggleTimeMachine();
    }
    setActiveTool((prev) => (prev === tool ? 'none' : tool));
  };

  const handleQuickPairClick = (firstId: string, secondId: string) => {
    onQuickComparePair(firstId, secondId);
    // Close the picker strip right away so the spotlight bar + family tree shine without scrolling
    setActiveTool('none');
  };

  const handleSecondPickerSelect = (nextId: string) => {
    onSecondAnimalChange(nextId);
    if (firstAnimalId && nextId) {
      setActiveTool('none');
    }
  };

  const handleFirstPickerSelect = (nextId: string) => {
    onFirstAnimalChange(nextId);
    if (nextId && secondAnimalId) {
      setActiveTool('none');
    }
  };

  const handleFindAnimalSelect = (nextId: string) => {
    if (!nextId) {
      onClearComparison();
      return;
    }
    onFocusSingleSpecies(nextId);
    setActiveTool('none');
  };

  const handleResetAll = () => {
    setActiveTool('none');
    onResetTree();
  };

  const activeTraitMeta =
    activeTraitLens !== 'all' ? TRAIT_LENSES.find((t) => t.id === activeTraitLens) : null;

  return (
    <section
      aria-label="Tree of Life workspace"
      data-testid="explore-workspace"
      data-fullscreen={isFullScreen ? 'true' : 'false'}
      className={
        isFullScreen
          ? 'fixed inset-0 z-[45] h-[100dvh] bg-white flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]'
          : 'rounded-2xl sm:rounded-3xl border border-[#E5DEC9] bg-white shadow-xs overflow-hidden'
      }
    >
      {/* Integrated Single-Row Control Bar (horizontally scrollable pill rail on phones, split left/right on desktop) */}
      <div className="flex items-center md:justify-between gap-1.5 sm:gap-2.5 px-2.5 sm:px-4 py-2 sm:py-2.5 bg-[#FCFBF6] border-b border-[#ECE5D2] overflow-x-auto no-scrollbar shrink-0">
        {/* Single-Tree Subway Map Switch: unfolds/tucks common ancestor milestones right in place */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            role="switch"
            aria-checked={showCommonAncestors}
            aria-label="Show common ancestors"
            data-testid="toggle-common-ancestors"
            onClick={handleToggleCommonAncestors}
            className={`inline-flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 h-9 sm:h-10 rounded-xl border text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-1 ${
              showCommonAncestors
                ? 'bg-[#EEF9F2] border-[#9CD3B2] text-[#14532D] shadow-2xs'
                : 'bg-white border-[#E2DAC3] text-[#172B24] hover:border-[#BBDAC8] hover:bg-[#FAFDFB]'
            }`}
          >
            {/* Tactile switch track + sliding thumb */}
            <span
              aria-hidden="true"
              className={`relative inline-flex w-8 sm:w-9 h-5 rounded-full transition-colors shrink-0 ${
                showCommonAncestors ? 'bg-[#15803D]' : 'bg-[#D6D0BE]'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow-xs transition-transform ${
                  showCommonAncestors ? 'translate-x-3 sm:translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>

            <GitBranch
              className={`w-3.5 h-3.5 shrink-0 ${
                showCommonAncestors ? 'text-[#15803D]' : 'text-[#526B60]'
              }`}
              aria-hidden="true"
            />
            <span className="whitespace-nowrap sm:hidden">Ancestors</span>
            <span className="whitespace-nowrap hidden sm:inline">Show common ancestors</span>
          </button>

          <span className="hidden lg:inline-flex items-center gap-1.5 text-xs text-[#4B6359]">
            {showCommonAncestors ? (
              <>
                <span
                  className="inline-block w-2 h-2 rounded-full bg-[#15803D]"
                  aria-hidden="true"
                />
                <span>
                  Unfolding <strong className="font-semibold text-[#14532D]">Dinosaurs, Archosaurs &amp; cousins</strong> (9+)
                </span>
              </>
            ) : (
              <>
                <Layers className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>Formal ranks · Kingdom to Genus (7+)</span>
              </>
            )}
          </span>
        </div>

        {/* Compact Mutually-Exclusive Tool Launchers */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            data-testid="tool-find-btn"
            aria-expanded={activeTool === 'find'}
            onClick={() => handleToggleTool('find')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              activeTool === 'find'
                ? 'bg-teal-700 border-teal-700 text-white shadow-2xs'
                : showFocusedSingleAnimalStrip
                  ? 'bg-teal-50 border-teal-300 text-teal-900 hover:bg-teal-100/75'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-teal-50/70 hover:border-teal-200 hover:text-teal-900'
            }`}
          >
            <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Find</span>
          </button>

          <button
            type="button"
            data-testid="tool-compare-btn"
            aria-expanded={activeTool === 'compare'}
            onClick={() => handleToggleTool('compare')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              activeTool === 'compare'
                ? 'bg-teal-700 border-teal-700 text-white shadow-2xs'
                : comparison
                  ? 'bg-teal-50 border-teal-300 text-teal-900 hover:bg-teal-100/75'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-teal-50/70 hover:border-teal-200 hover:text-teal-900'
            }`}
          >
            <GitFork className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">{comparison ? 'Pair' : 'Compare'}</span>
            <span className="hidden sm:inline">{comparison ? 'Change pair' : 'Compare 2 animals'}</span>
          </button>

          <button
            type="button"
            data-testid="tool-traits-btn"
            aria-expanded={activeTool === 'traits'}
            onClick={() => handleToggleTool('traits')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              activeTool === 'traits'
                ? 'bg-teal-700 border-teal-700 text-white shadow-2xs'
                : activeTraitMeta && !comparison
                  ? 'bg-teal-50 border-teal-300 text-teal-900 hover:bg-teal-100/75'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-teal-50/70 hover:border-teal-200 hover:text-teal-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{activeTraitMeta && !comparison ? activeTraitMeta.label : 'Traits'}</span>
          </button>

          <button
            type="button"
            data-testid="time-machine-toggle"
            aria-expanded={activeTool === 'time'}
            onClick={() => handleToggleTool('time')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              activeTool === 'time' || timeMachineMya > 0
                ? 'bg-amber-700 border-amber-700 text-white shadow-2xs'
                : 'bg-amber-50/80 border-amber-200 text-amber-950 hover:bg-amber-100/80 hover:border-amber-300'
            }`}
          >
            <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{timeMachineMya > 0 ? `${timeMachineMya} MYA` : 'Time Machine'}</span>
          </button>
        </div>
      </div>

      {/* Single Active Tool Drawer (never stacks multiple tools at once) */}
      {activeTool === 'find' && (
        <div
          data-testid="find-tool-drawer"
          className="px-3 sm:px-4 py-3 bg-[#F9FBFA] border-b border-slate-200/80 animate-branch-in shrink-0"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
            <div className="flex-1 max-w-md">
              <AnimalSearchPicker
                id="find-single-animal"
                label="Jump straight to any animal on the tree"
                placeholder="Type an animal (e.g. Penguin, Orca, Jellyfish, Komodo)…"
                speciesList={sortedSpecies}
                selectedId={showFocusedSingleAnimalStrip ? firstAnimalId : ''}
                onChange={handleFindAnimalSelect}
                accent="amber"
              />
            </div>
            <button
              type="button"
              onClick={() => setActiveTool('none')}
              className="inline-flex items-center justify-center gap-1 px-3 h-10 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-semibold hover:bg-slate-50 cursor-pointer shrink-0 self-start sm:self-end"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Close</span>
            </button>
          </div>
        </div>
      )}

      {activeTool === 'compare' && (
        <div
          data-testid="compare-tool-drawer"
          className="px-3 sm:px-4 py-3 bg-[#F9FBFA] border-b border-slate-200/80 space-y-2.5 animate-branch-in"
        >
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-2.5">
            <AnimalSearchPicker
              id="compare-first-animal"
              label="First animal"
              placeholder="Pick an animal…"
              speciesList={sortedSpecies}
              selectedId={firstAnimalId}
              onChange={handleFirstPickerSelect}
              accent="amber"
            />

            <AnimalSearchPicker
              id="compare-second-animal"
              label="Second animal"
              placeholder="Pick a second animal…"
              speciesList={sortedSpecies}
              selectedId={secondAnimalId}
              onChange={handleSecondPickerSelect}
              accent="indigo"
            />

            <div className="flex items-center gap-1.5 shrink-0">
              {(comparison || firstAnimalId || secondAnimalId) && (
                <button
                  type="button"
                  onClick={onClearComparison}
                  className="inline-flex items-center justify-center gap-1 px-3 h-11 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveTool('none')}
                className="inline-flex items-center justify-center gap-1 px-3 h-11 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200/80 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Done</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
              <span>Try a surprise pair:</span>
            </span>
            {SURPRISING_COUSIN_PAIRS.map((pair) => {
              const isSelectedPair =
                comparison &&
                !comparison.sameSpecies &&
                ((comparison.speciesA.id === pair.firstId &&
                  comparison.speciesB.id === pair.secondId) ||
                  (comparison.speciesA.id === pair.secondId &&
                    comparison.speciesB.id === pair.firstId));
              return (
                <button
                  key={pair.id}
                  type="button"
                  data-testid={`surprising-pair-${pair.id}`}
                  onClick={() => handleQuickPairClick(pair.firstId, pair.secondId)}
                  title={pair.teaser}
                  className={`px-2.5 min-h-[32px] rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    isSelectedPair
                      ? 'bg-amber-50 border-amber-400 text-amber-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-teal-50/70 hover:border-teal-300 hover:text-teal-900'
                  }`}
                >
                  {pair.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTool === 'traits' && (
        <div
          data-testid="traits-tool-drawer"
          className="px-3 sm:px-4 py-3 bg-[#F9FBFA] border-b border-slate-200/80 space-y-2 animate-branch-in"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Find animals by trait">
              {TRAIT_LENSES.map((lens) => {
                const isActive = activeTraitLens === lens.id && timeMachineMya === 0;
                return (
                  <button
                    key={lens.id}
                    type="button"
                    aria-pressed={isActive}
                    data-testid={`trait-lens-${lens.id}`}
                    onClick={() => onSelectTraitLens(lens.id)}
                    className={`px-3 min-h-[34px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      isActive
                        ? 'bg-teal-700 border-teal-700 text-white shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-teal-50/70 hover:border-teal-200 hover:text-teal-900'
                    }`}
                  >
                    {lens.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setActiveTool('none')}
              aria-label="Close trait filters"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {activeTool === 'time' && !comparison && (
        <div className="px-3 sm:px-4 py-3 bg-[#FFFDF7] border-b border-amber-200/70 animate-branch-in">
          <TimeMachineBar
            selectedMya={timeMachineMya}
            onSelectMya={onSelectTimeMachineMya}
            highlight={timeMachineHighlight}
            totalSpeciesCount={speciesList.length}
            onClose={() => {
              setActiveTool('none');
              if (timeMachineOpen) onToggleTimeMachine();
            }}
          />
        </div>
      )}

      {/* Focused Single-Animal Dual-Row ID Strip (School Classification + Common Ancestors) */}
      {showFocusedSingleAnimalStrip && selectedFirstSpecies && (
        <div
          data-testid="focused-animal-id-strip"
          className="px-4 py-2.5 bg-[#F8FCF9] border-b border-[#D7EBDF] flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 animate-branch-in"
        >
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-sm sm:text-base font-bold text-[#142B22]">
                {selectedFirstSpecies.name}
              </span>
              <span className="text-xs italic text-[#4B6359]">
                {selectedFirstSpecies.genus} {selectedFirstSpecies.species}
              </span>
            </div>
            <DualLineageStrip species={selectedFirstSpecies} variant="compact" />
          </div>

          <div className="flex items-center gap-1.5 shrink-0 self-start lg:self-center">
            <button
              type="button"
              onClick={() => setActiveTool('compare')}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-xl border border-[#BBDAC8] bg-white text-[#14532D] text-xs font-semibold hover:bg-[#EFF9F3] transition-colors whitespace-nowrap cursor-pointer"
            >
              <GitFork className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
              <span>Compare with another</span>
            </button>
            <button
              type="button"
              onClick={onClearComparison}
              aria-label="Clear focused animal"
              className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Unified Comparison Spotlight Bar (compact, keeps tree visible on the same screen!) */}
      {showRelationshipDiscovery && discoverySpeciesA && discoverySpeciesB && (
        <RelationshipDiscoveryCard
          speciesA={discoverySpeciesA}
          speciesB={discoverySpeciesB}
          learningMode={learningMode}
          comparison={comparison}
          showFullComparisonTree={showFullComparisonTree}
          onToggleFullComparisonTree={onToggleFullComparisonTree}
          onShowEvolutionaryRelationship={onShowEvolutionaryRelationship}
          onSwitchToClassification={() => onLearningModeChange('classification')}
          onOpenSpecies={onOpenSpecies}
          onClearComparison={onClearComparison}
        />
      )}

      {/* Compact Active Trait Note (when comparing is off and a trait filter is active) */}
      {traitHighlight && !comparison && timeMachineMya === 0 && (
        <div
          role="status"
          aria-live="polite"
          data-testid="trait-discovery-banner"
          className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px] text-slate-700 bg-teal-50/75 border-b border-teal-200/70 px-4 py-2 animate-branch-in"
        >
          <p className="leading-snug">
            <strong className="font-semibold text-teal-900 tabular-nums">
              {traitHighlight.matchingCount}{' '}
              {traitHighlight.matchingCount === 1 ? 'animal' : 'animals'} across{' '}
              {traitHighlight.classCount}{' '}
              {traitHighlight.classCount === 1 ? 'class' : 'classes'}
            </strong>
            <span aria-hidden="true" className="mx-2 text-teal-300">
              ·
            </span>
            <span>{traitHighlight.trait.discoveryNote}</span>
          </p>
          <button
            type="button"
            onClick={() => onSelectTraitLens('all')}
            className="inline-flex items-center gap-1 px-2.5 h-7 rounded-lg text-xs font-semibold text-teal-800 hover:bg-teal-100/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Show all</span>
          </button>
        </div>
      )}

      {/* Contextual evolutionary clade note when browsing Evolutionary Family Tree */}
      {learningMode === 'evolution' && !comparison && activeCladeNode && activeCladeNode.summary && (
        <div
          role="status"
          aria-live="polite"
          data-testid="clade-discovery-note"
          className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px] text-[#173828] bg-[#F2FAF6] border-b border-[#C5E2D1] px-4 py-2 animate-branch-in"
        >
          <p className="leading-snug">
            <strong className="font-semibold text-[#14532D]">
              {activeCladeNode.commonName ?? activeCladeNode.label}
            </strong>
            {activeCladeNode.commonName &&
              activeCladeNode.commonName.toLowerCase() !== activeCladeNode.label.toLowerCase() && (
                <span className="text-[#3C7058]"> ({activeCladeNode.label})</span>
              )}
            <span aria-hidden="true" className="mx-2 text-[#9CC7AE]">
              ·
            </span>
            <span>{activeCladeNode.summary}</span>
          </p>
          <button
            type="button"
            onClick={onDismissCladeNote}
            aria-label="Dismiss evolutionary group note"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#286649] hover:bg-[#E2F3EA] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Interactive Tree Canvas seamlessly embedded inside the unified frame */}
      <TreeCanvas
        root={displayedRoot}
        mode="explore"
        embedded
        isFullScreen={isFullScreen}
        onToggleFullScreen={() => setIsFullScreen((prev) => !prev)}
        focusedSpeciesId={showFocusedSingleAnimalStrip && selectedFirstSpecies ? selectedFirstSpecies.id : null}
        isAllExpanded={isAllExpanded}
        onToggleExpandAll={isAllExpanded ? onCollapseAll : onExpandAll}
        onResetTree={handleResetAll}
        stageCatalog={stageCatalog}
        orientation={orientation}
        onOrientationChange={onOrientationChange}
        expandedIds={expandedIds}
        onToggleNode={onToggleNode}
        zoom={zoom}
        onZoomChange={onZoomChange}
        animationSpeed={animationSpeed}
        onAnimationSpeedChange={onAnimationSpeedChange}
        animateTrigger={animateTrigger}
        comparison={comparison}
        traitHighlight={comparison || timeMachineMya > 0 ? null : traitHighlight}
        timeMachineHighlight={comparison ? null : timeMachineHighlight}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        voiceEnabled={voiceEnabled}
        onToggleVoice={onToggleVoice}
        onSelectSpecies={onOpenSpecies}
      />
    </section>
  );
}
