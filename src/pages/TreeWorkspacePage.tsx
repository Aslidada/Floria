import { Suspense, lazy, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Compass, GitBranch, Leaf, Puzzle, RefreshCw, X } from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import type { DynamicAnimalRecord } from '../types/wildDiscovery';
import type {
  AnimationSpeed,
  PathComparisonResult,
  buildTaxonomyTree,
  findNodeById,
} from '../utils/taxonomy';
import type { TreeLearningMode } from '../utils/evolutionTree';
import type { StageCatalogMap } from '../utils/stageCatalog';
import type { TraitLensId, computeTraitHighlight } from '../utils/traitExplorer';
import type { computeTimeMachineHighlight } from '../utils/scienceEngine';
import { stopSpeaking } from '../utils/soundAndSpeech';
import { ExploreView } from '../components/ExploreView';
import type { TreeOrientation } from '../components/TreeCanvas';
import { ErrorBoundary } from '../components/ErrorBoundary';

const BuildView = lazy(() =>
  import('../components/BuildView').then((mod) => ({ default: mod.BuildView })),
);

type TreeModeTab = 'explore' | 'build';

export interface TreeWorkspaceProps {
  speciesList: SpeciesRecord[];
  exploreSpeciesList?: SpeciesRecord[];
  wildPreview?: { species: SpeciesRecord; animal: DynamicAnimalRecord } | null;
  onClearWildPreview?: () => void;
  stageCatalog: StageCatalogMap;
  loadState: 'loading' | 'ready' | 'error';
  errorMessage: string;
  onRetry: () => void;
  orientation: TreeOrientation;
  onOrientationChange: (next: TreeOrientation) => void;
  animationSpeed: AnimationSpeed;
  onAnimationSpeedChange: (speed: AnimationSpeed) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  exploreTreeRoot: ReturnType<typeof buildTaxonomyTree>;
  learningMode: TreeLearningMode;
  onLearningModeChange: (mode: TreeLearningMode) => void;
  activeCladeNode: ReturnType<typeof findNodeById>;
  onDismissCladeNote: () => void;
  exploreExpandedIds: Set<string>;
  onToggleExploreNode: (nodeId: string) => void;
  onExpandAllExplore: () => void;
  onCollapseAllExplore: () => void;
  onResetExplore: () => void;
  exploreZoom: number;
  onExploreZoomChange: (z: number) => void;
  exploreAnimTrigger: number;
  firstAnimalId: string;
  secondAnimalId: string;
  onFirstAnimalChange: (id: string) => void;
  onSecondAnimalChange: (id: string) => void;
  comparison: PathComparisonResult | null;
  showFullComparisonTree: boolean;
  onToggleFullComparisonTree: () => void;
  onHighlightPath: () => void;
  onQuickComparePair: (firstId: string, secondId: string, modeOverride?: TreeLearningMode) => void;
  onShowEvolutionaryRelationship: (firstId: string, secondId: string) => void;
  onFocusSingleSpecies: (speciesId: string, modeOverride?: TreeLearningMode) => void;
  onClearComparison: () => void;
  activeTraitLens: TraitLensId;
  traitHighlight: ReturnType<typeof computeTraitHighlight>;
  onSelectTraitLens: (lens: TraitLensId) => void;
  timeMachineMya: number;
  timeMachineOpen: boolean;
  timeMachineHighlight: ReturnType<typeof computeTimeMachineHighlight>;
  onSelectTimeMachineMya: (mya: number) => void;
  onToggleTimeMachine: () => void;
  onOpenSpecies: (species: SpeciesRecord) => void;
  onStampSpecies: (speciesId: string) => void;
  onBuildRoundComplete: () => void;
}

export function TreeWorkspacePage(props: TreeWorkspaceProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');
  const viewParam = searchParams.get('view');
  const compareParam = searchParams.get('compare');
  const focusParam = searchParams.get('focus');

  const activeMode: TreeModeTab = modeParam === 'build' ? 'build' : 'explore';

  // React to deep links like /tree?view=evolution&compare=emperor-penguin,saltwater-crocodile or /tree?view=evolution&focus=emperor-penguin
  useEffect(() => {
    if (props.loadState !== 'ready' || props.speciesList.length === 0) return;

    const requestedLearningMode: TreeLearningMode | undefined =
      viewParam === 'evolution'
        ? 'evolution'
        : viewParam === 'classification'
          ? 'classification'
          : undefined;

    if (compareParam) {
      const [idA, idB] = compareParam.split(',').map((s) => s.trim());
      if (idA && idB) {
        props.onQuickComparePair(idA, idB, requestedLearningMode);
        const next = new URLSearchParams(searchParams);
        next.delete('compare');
        if (requestedLearningMode === 'evolution') {
          next.set('view', 'evolution');
        }
        setSearchParams(next, { replace: true });
      }
      return;
    }

    if (focusParam) {
      props.onFocusSingleSpecies(focusParam.trim(), requestedLearningMode);
      const next = new URLSearchParams(searchParams);
      next.delete('focus');
      if (requestedLearningMode === 'evolution') {
        next.set('view', 'evolution');
      }
      setSearchParams(next, { replace: true });
      return;
    }

    if (requestedLearningMode && requestedLearningMode !== props.learningMode) {
      props.onLearningModeChange(requestedLearningMode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.loadState, props.speciesList.length, compareParam, focusParam, viewParam]);

  const handleSwitchMode = (nextMode: TreeModeTab) => {
    stopSpeaking();
    const next = new URLSearchParams(searchParams);
    if (nextMode === 'build') {
      next.set('mode', 'build');
    } else {
      next.delete('mode');
    }
    setSearchParams(next, { replace: true });
  };

  const handleSelectLearningMode = (nextLearningMode: TreeLearningMode) => {
    props.onLearningModeChange(nextLearningMode);
    const next = new URLSearchParams(searchParams);
    if (nextLearningMode === 'evolution') {
      next.set('view', 'evolution');
    } else {
      next.delete('view');
    }
    setSearchParams(next, { replace: true });
  };

  const handleShowRelated = (firstId: string, secondId: string) => {
    props.onShowEvolutionaryRelationship(firstId, secondId);
    const next = new URLSearchParams(searchParams);
    next.set('view', 'evolution');
    setSearchParams(next, { replace: true });
  };

  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-2.5 sm:px-6 py-2 sm:py-4 space-y-2 sm:space-y-3">
      {/* Slim single-row Workspace Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-x-2.5 min-w-0">
          <h1 className="font-display text-lg sm:text-2xl font-bold text-[#172B24] truncate">
            {activeMode === 'build' ? 'Build Game' : 'Tree of Life'}
          </h1>
          <p className="hidden sm:inline text-xs sm:text-sm text-[#4B6359] whitespace-nowrap">
            {props.loadState === 'ready' ? (
              <>
                <strong className="font-semibold text-[#15803D] tabular-nums">
                  {props.speciesList.length}
                </strong>{' '}
                animals to explore
              </>
            ) : (
              'Loading animals…'
            )}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Workspace activity"
          className="inline-flex items-center gap-0.5 sm:gap-1 rounded-xl border border-[#E5DEC9] bg-white/90 p-0.5 shrink-0"
        >
          <button
            type="button"
            role="tab"
            id="tab-explore"
            aria-selected={activeMode === 'explore'}
            aria-controls="panel-explore"
            onClick={() => handleSwitchMode('explore')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 sm:h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
              activeMode === 'explore'
                ? 'bg-[#ECFDF3] text-[#14532D]'
                : 'text-[#4B6359] hover:text-[#172B24] hover:bg-[#FAF6EA]'
            }`}
          >
            <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Explore Tree</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-build"
            aria-selected={activeMode === 'build'}
            aria-controls="panel-build"
            onClick={() => handleSwitchMode('build')}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 sm:h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
              activeMode === 'build'
                ? 'bg-[#ECFDF3] text-[#14532D]'
                : 'text-[#4B6359] hover:text-[#172B24] hover:bg-[#FAF6EA]'
            }`}
          >
            <Puzzle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Build Game</span>
          </button>
        </div>
      </div>

      {props.loadState === 'loading' && (
        <div
          className="rounded-3xl bg-white border border-[#E6DFC8] p-10 text-center space-y-4"
          aria-busy="true"
          role="status"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#ECFDF3] text-[#15803D] mx-auto flex items-center justify-center animate-pulse">
            <Leaf className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="font-display text-xl text-[#172B24]">Gathering all the animals…</p>
        </div>
      )}

      {props.loadState === 'error' && (
        <div
          role="alert"
          className="rounded-3xl bg-white border border-rose-200 p-8 max-w-xl mx-auto text-center space-y-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-bold text-[#172B24]">
            Couldn&apos;t load the animal tree
          </h2>
          <p className="text-sm text-[#4B6359]">{props.errorMessage}</p>
          <button
            type="button"
            onClick={props.onRetry}
            className="inline-flex items-center gap-2 px-5 h-11 rounded-2xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Try again</span>
          </button>
        </div>
      )}

      {props.wildPreview && activeMode === 'explore' && (
        <div
          role="status"
          data-testid="wild-tree-preview-banner"
          className="rounded-2xl bg-[#FAF7EE] border border-[#DFD6BC] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs sm:text-sm"
        >
          <div className="flex items-center gap-2 text-[#172B24] min-w-0">
            <GitBranch className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
            <p className="truncate sm:whitespace-normal">
              <strong className="font-semibold text-[#15803D]">Temporary Tree Preview:</strong>{' '}
              <span className="font-semibold">{props.wildPreview.animal.commonName}</span>{' '}
              <span className="italic text-[#526B60]">
                ({props.wildPreview.animal.scientificName})
              </span>
              <span aria-hidden="true" className="mx-1.5 text-[#B8C4BE]">
                ·
              </span>
              <span className="text-[#4B6359]">
                Not added to curated catalog or Passport
              </span>
            </p>
          </div>

          {props.onClearWildPreview && (
            <button
              type="button"
              data-testid="clear-wild-preview-btn"
              onClick={props.onClearWildPreview}
              className="inline-flex items-center gap-1 px-3 h-8 rounded-xl bg-white border border-[#D8CEB2] text-[#172B24] text-xs font-semibold hover:bg-[#F3ECD6] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
            >
              <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Clear preview</span>
            </button>
          )}
        </div>
      )}

      {props.loadState === 'ready' && props.speciesList.length > 0 && (
        <ErrorBoundary sectionName={activeMode === 'build' ? 'Build the Branch Game' : 'Tree of Life'}>
          {activeMode === 'explore' ? (
            <div id="panel-explore" role="tabpanel" aria-labelledby="tab-explore">
              <ExploreView
                speciesList={props.exploreSpeciesList ?? props.speciesList}
                treeRoot={props.exploreTreeRoot}
                learningMode={props.learningMode}
                onLearningModeChange={handleSelectLearningMode}
                activeCladeNode={props.activeCladeNode}
                onDismissCladeNote={props.onDismissCladeNote}
                stageCatalog={props.stageCatalog}
                orientation={props.orientation}
                onOrientationChange={props.onOrientationChange}
                expandedIds={props.exploreExpandedIds}
                onToggleNode={props.onToggleExploreNode}
                onExpandAll={props.onExpandAllExplore}
                onCollapseAll={props.onCollapseAllExplore}
                onResetTree={props.onResetExplore}
                zoom={props.exploreZoom}
                onZoomChange={props.onExploreZoomChange}
                animationSpeed={props.animationSpeed}
                onAnimationSpeedChange={props.onAnimationSpeedChange}
                animateTrigger={props.exploreAnimTrigger}
                firstAnimalId={props.firstAnimalId}
                secondAnimalId={props.secondAnimalId}
                onFirstAnimalChange={props.onFirstAnimalChange}
                onSecondAnimalChange={props.onSecondAnimalChange}
                comparison={props.comparison}
                showFullComparisonTree={props.showFullComparisonTree}
                onToggleFullComparisonTree={props.onToggleFullComparisonTree}
                onHighlightPath={props.onHighlightPath}
                onQuickComparePair={props.onQuickComparePair}
                onShowEvolutionaryRelationship={handleShowRelated}
                onFocusSingleSpecies={(id) => props.onFocusSingleSpecies(id)}
                onClearComparison={props.onClearComparison}
                activeTraitLens={props.activeTraitLens}
                traitHighlight={props.traitHighlight}
                onSelectTraitLens={props.onSelectTraitLens}
                timeMachineMya={props.timeMachineMya}
                timeMachineOpen={props.timeMachineOpen}
                timeMachineHighlight={props.timeMachineHighlight}
                onSelectTimeMachineMya={props.onSelectTimeMachineMya}
                onToggleTimeMachine={props.onToggleTimeMachine}
                soundEnabled={props.soundEnabled}
                onToggleSound={props.onToggleSound}
                voiceEnabled={props.voiceEnabled}
                onToggleVoice={props.onToggleVoice}
                onOpenSpecies={props.onOpenSpecies}
              />
            </div>
          ) : (
            <div id="panel-build" role="tabpanel" aria-labelledby="tab-build">
              <Suspense
                fallback={
                  <div className="rounded-3xl bg-white border border-[#E6DFC8] p-10 text-center text-sm text-[#4B6359]">
                    Setting up Build the Branch Game…
                  </div>
                }
              >
                <BuildView
                  allSpecies={props.speciesList}
                  stageCatalog={props.stageCatalog}
                  orientation={props.orientation}
                  onOrientationChange={props.onOrientationChange}
                  animationSpeed={props.animationSpeed}
                  onAnimationSpeedChange={props.onAnimationSpeedChange}
                  soundEnabled={props.soundEnabled}
                  onToggleSound={props.onToggleSound}
                  voiceEnabled={props.voiceEnabled}
                  onToggleVoice={props.onToggleVoice}
                  onOpenSpecies={props.onOpenSpecies}
                  onStampSpecies={props.onStampSpecies}
                  onRoundComplete={props.onBuildRoundComplete}
                />
              </Suspense>
            </div>
          )}
        </ErrorBoundary>
      )}
    </main>
  );
}
