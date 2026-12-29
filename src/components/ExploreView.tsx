import { useMemo } from 'react';
import { GitFork, RotateCcw, ChevronsUpDown, X, Layers } from 'lucide-react';
import type { SpeciesRecord, TreeNode } from '../types/species';
import { getAllExpandableNodeIds, pruneTreeToComparison } from '../utils/taxonomy';
import type { AnimationSpeed, PathComparisonResult } from '../utils/taxonomy';
import { TreeCanvas } from './TreeCanvas';
import type { TreeOrientation } from './TreeCanvas';

interface ExploreViewProps {
  speciesList: SpeciesRecord[];
  treeRoot: TreeNode;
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
  onClearComparison: () => void;
  onOpenSpecies: (species: SpeciesRecord) => void;
}

export function ExploreView({
  speciesList,
  treeRoot,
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
  onClearComparison,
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

  return (
    <div className="space-y-4">
      {/* Explore Controls Bar */}
      <section
        aria-label="Explore controls"
        className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs space-y-3.5"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          {/* Highlight path between two animals */}
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <GitFork className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>Highlight the path between two animals</span>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-end gap-2.5">
              <div className="flex-1 min-w-[175px] max-w-full sm:max-w-[230px]">
                <label
                  htmlFor="compare-first-animal"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  First animal
                </label>
                <select
                  id="compare-first-animal"
                  value={firstAnimalId}
                  onChange={(e) => onFirstAnimalChange(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
                >
                  <option value="">Choose first animal…</option>
                  {sortedSpecies.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[175px] max-w-full sm:max-w-[230px]">
                <label
                  htmlFor="compare-second-animal"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Second animal
                </label>
                <select
                  id="compare-second-animal"
                  value={secondAnimalId}
                  onChange={(e) => onSecondAnimalChange(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
                >
                  <option value="">Choose second animal…</option>
                  {sortedSpecies.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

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
          </div>

          {/* Tree utility buttons */}
          <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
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

        {/* Comparison status message, accessible colour legend & Direct paths / Full tree toggle */}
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
            )}
          </div>
        )}
      </section>

      {/* Interactive horizontal or vertical tree */}
      <TreeCanvas
        root={displayedRoot}
        mode="explore"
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
        onSelectSpecies={onOpenSpecies}
      />
    </div>
  );
}
