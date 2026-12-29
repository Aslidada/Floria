import { useMemo } from 'react';
import {
  GitFork,
  RotateCcw,
  ChevronsUpDown,
  X,
  Layers,
  Search,
  Sparkles,
  History,
} from 'lucide-react';
import type { SpeciesRecord, TreeNode } from '../types/species';
import { getAllExpandableNodeIds, pruneTreeToComparison } from '../utils/taxonomy';
import type { AnimationSpeed, PathComparisonResult } from '../utils/taxonomy';
import type { StageCatalogMap } from '../utils/stageCatalog';
import { TRAIT_LENSES } from '../utils/traitExplorer';
import type { TraitHighlightResult, TraitLensId } from '../utils/traitExplorer';
import { SURPRISING_COUSIN_PAIRS } from '../utils/scienceEngine';
import type { TimeMachineHighlight } from '../utils/scienceEngine';
import { AnimalSearchPicker } from './AnimalSearchPicker';
import { TimeMachineBar } from './TimeMachineBar';
import { EngineeringBlueprintCard } from './EngineeringBlueprintCard';
import { TreeCanvas } from './TreeCanvas';
import type { TreeOrientation } from './TreeCanvas';

interface ExploreViewProps {
  speciesList: SpeciesRecord[];
  treeRoot: TreeNode;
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
  onHighlightPath,
  onQuickComparePair,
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
  const sortedSpecies = useMemo(
    () => [...speciesList].sort((a, b) => a.name.localeCompare(b.name)),
    [speciesList],
  );

  const displayedRoot = useMemo(() => {
    if (comparison && !showFullComparisonTree) {
      return pruneTreeToComparison(treeRoot, comparison);
    }
    return treeRoot;
  }, [treeRoot, comparison, showFullComparisonTree]);

  const allExpandableIds = useMemo(() => getAllExpandableNodeIds(treeRoot), [treeRoot]);
  const isAllExpanded = allExpandableIds.size > 0 && expandedIds.size >= allExpandableIds.size;

  const canHighlight = Boolean(firstAnimalId && secondAnimalId);
  const showTimeMachine = (timeMachineOpen || timeMachineMya > 0) && !comparison;

  return (
    <div className="space-y-4">
      {/* Explore Controls Bar */}
      <section
        aria-label="Explore controls"
        className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs space-y-3.5"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          {/* Highlight path between two animals */}
          <div className="flex-1 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <GitFork className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>Highlight the path between two animals</span>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-2.5">
              <AnimalSearchPicker
                id="compare-first-animal"
                label="First animal"
                placeholder="Type an animal name…"
                speciesList={sortedSpecies}
                selectedId={firstAnimalId}
                onChange={onFirstAnimalChange}
                accent="amber"
              />

              <AnimalSearchPicker
                id="compare-second-animal"
                label="Second animal"
                placeholder="Type a second animal…"
                speciesList={sortedSpecies}
                selectedId={secondAnimalId}
                onChange={onSecondAnimalChange}
                accent="indigo"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onHighlightPath}
                  disabled={!canHighlight}
                  className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <GitFork className="w-4 h-4" aria-hidden="true" />
                  <span>Highlight path</span>
                </button>

                {(comparison || firstAnimalId || secondAnimalId) && (
                  <button
                    type="button"
                    onClick={onClearComparison}
                    className="inline-flex items-center justify-center gap-1 px-3.5 h-11 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {/* One-tap Surprising Cousins starters */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 mr-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                <span>Try a surprising pair:</span>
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
                    onClick={() => onQuickComparePair(pair.firstId, pair.secondId)}
                    title={pair.teaser}
                    className={`px-2.5 min-h-[34px] rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      isSelectedPair
                        ? 'bg-amber-50 border-amber-400 text-amber-950'
                        : 'bg-slate-50/70 border-slate-200/90 text-slate-700 hover:bg-teal-50/70 hover:border-teal-300 hover:text-teal-900'
                    }`}
                  >
                    {pair.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tree utility buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 self-start lg:self-end">
            <button
              type="button"
              onClick={isAllExpanded ? onCollapseAll : onExpandAll}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 h-11 rounded-xl border border-slate-200 bg-slate-50/80 text-slate-800 text-sm font-medium hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronsUpDown className="w-4 h-4 text-slate-600" aria-hidden="true" />
              <span>{isAllExpanded ? 'Collapse all' : 'Expand all'}</span>
            </button>

            <button
              type="button"
              onClick={onResetTree}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 h-11 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Reset tree</span>
            </button>
          </div>
        </div>

        {/* Trait Explorer Lens + Time Machine Toggle */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 mr-1">
                <Search className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Find animals with…</span>
              </span>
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
                      className={`px-3 min-h-[38px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${
                        isActive
                          ? 'bg-teal-700 border-teal-700 text-white shadow-2xs'
                          : 'bg-slate-50/90 border-slate-200 text-slate-700 hover:bg-teal-50/70 hover:border-teal-200 hover:text-teal-900'
                      }`}
                    >
                      {lens.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              aria-pressed={showTimeMachine}
              data-testid="time-machine-toggle"
              onClick={onToggleTimeMachine}
              className={`inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${
                showTimeMachine
                  ? 'bg-amber-700 border-amber-700 text-white shadow-2xs'
                  : 'bg-amber-50/75 border-amber-200 text-amber-950 hover:bg-amber-100/75 hover:border-amber-300'
              }`}
            >
              <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {timeMachineMya > 0 ? `Time Machine (${timeMachineMya} MYA)` : 'Time Machine'}
              </span>
            </button>
          </div>

          {showTimeMachine && (
            <TimeMachineBar
              selectedMya={timeMachineMya}
              onSelectMya={onSelectTimeMachineMya}
              highlight={timeMachineHighlight}
              totalSpeciesCount={speciesList.length}
              onClose={onToggleTimeMachine}
            />
          )}

          {traitHighlight && !comparison && timeMachineMya === 0 && (
            <div
              role="status"
              aria-live="polite"
              data-testid="trait-discovery-banner"
              className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px] text-slate-700 bg-teal-50/60 border border-teal-200/70 rounded-xl px-3.5 py-2.5 animate-branch-in"
            >
              <p className="leading-relaxed">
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
                className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-semibold text-teal-800 hover:bg-teal-100/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Show all</span>
              </button>
            </div>
          )}
        </div>

        {/* Comparison status message, accessible colour legend, Direct paths / Full tree toggle & Engineering Blueprint */}
        {comparison && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl bg-gradient-to-r from-teal-50/90 via-white to-indigo-50/70 border border-teal-200/80 p-3.5 sm:p-4 space-y-2.5 animate-branch-in"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <p className="text-sm sm:text-[15px] font-medium text-slate-900 leading-relaxed">
                {comparison.statusMessage}
              </p>

              <button
                type="button"
                aria-pressed={showFullComparisonTree}
                onClick={onToggleFullComparisonTree}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-xl border border-teal-300 bg-white text-teal-900 text-xs font-semibold hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
              >
                {showFullComparisonTree ? (
                  <>
                    <GitFork className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                    <span>Direct paths only</span>
                  </>
                ) : (
                  <>
                    <Layers className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                    <span>Show full tree</span>
                  </>
                )}
              </button>
            </div>

            {!comparison.sameSpecies && (
              <>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-700">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="inline-block w-3.5 h-3.5 rounded bg-teal-700 border border-teal-800"
                      aria-hidden="true"
                    />
                    <span>Shared path</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="inline-block w-3.5 h-3.5 rounded bg-amber-100 border-2 border-amber-500"
                      aria-hidden="true"
                    />
                    <span>{comparison.speciesA.name} branch</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span
                      className="inline-block w-3.5 h-3.5 rounded bg-indigo-100 border-2 border-indigo-500"
                      aria-hidden="true"
                    />
                    <span>{comparison.speciesB.name} branch</span>
                  </span>
                </div>

                <EngineeringBlueprintCard
                  speciesA={comparison.speciesA}
                  speciesB={comparison.speciesB}
                  onOpenSpecies={onOpenSpecies}
                />
              </>
            )}
          </div>
        )}
      </section>

      {/* Interactive horizontal or vertical tree */}
      <TreeCanvas
        root={displayedRoot}
        mode="explore"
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
    </div>
  );
}

