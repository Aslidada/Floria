import { useCallback, useEffect, useMemo, useState } from 'react';
import { Compass, Puzzle, FlaskConical, RefreshCw, AlertCircle, Leaf } from 'lucide-react';
import type { SpeciesRecord } from './types/species';
import {
  buildTaxonomyTree,
  computePathComparison,
  getAllExpandableNodeIds,
  getInitialExpandedIds,
  ROOT_ID,
} from './utils/taxonomy';
import type { AnimationSpeed, PathComparisonResult } from './utils/taxonomy';
import {
  buildStageCatalogMap,
  DEFAULT_STAGE_CATALOG_MAP,
} from './utils/stageCatalog';
import type { StageCatalogFile, StageCatalogMap } from './utils/stageCatalog';
import { computeTraitHighlight } from './utils/traitExplorer';
import type { TraitLensId } from './utils/traitExplorer';
import { computeTimeMachineHighlight } from './utils/scienceEngine';
import { stopSpeaking } from './utils/soundAndSpeech';
import { ExploreView } from './components/ExploreView';
import { BuildView } from './components/BuildView';
import { DiscoveryLabView } from './components/DiscoveryLabView';
import { SpeciesModal } from './components/SpeciesModal';
import type { TreeOrientation } from './components/TreeCanvas';

type AppTab = 'explore' | 'build' | 'lab';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('explore');
  const [orientation, setOrientation] = useState<TreeOrientation>('horizontal');
  const [animationSpeed, setAnimationSpeed] = useState<AnimationSpeed>(1);
  const [speciesList, setSpeciesList] = useState<SpeciesRecord[]>([]);
  const [stageCatalog, setStageCatalog] = useState<StageCatalogMap>(DEFAULT_STAGE_CATALOG_MAP);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Calm audio & narration toggles — muted/off by default
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  // Explore mode state
  const [exploreExpandedIds, setExploreExpandedIds] = useState<Set<string>>(() =>
    getInitialExpandedIds(),
  );
  const [exploreZoom, setExploreZoom] = useState(100);
  const [exploreAnimTrigger, setExploreAnimTrigger] = useState(0);
  const [firstAnimalId, setFirstAnimalId] = useState('');
  const [secondAnimalId, setSecondAnimalId] = useState('');
  const [comparison, setComparison] = useState<PathComparisonResult | null>(null);
  const [showFullComparisonTree, setShowFullComparisonTree] = useState(false);
  const [activeTraitLens, setActiveTraitLens] = useState<TraitLensId>('all');
  const [timeMachineMya, setTimeMachineMya] = useState(0);
  const [timeMachineOpen, setTimeMachineOpen] = useState(false);

  // Shared modal state
  const [activeSpeciesModal, setActiveSpeciesModal] = useState<SpeciesRecord | null>(null);

  const loadSpecies = useCallback(async () => {
    setLoadState('loading');
    setErrorMessage('');
    try {
      const [speciesResponse, catalogResponse] = await Promise.all([
        fetch('/species.json', { cache: 'no-cache' }),
        fetch('/stage-catalog.json', { cache: 'no-cache' }).catch(() => null),
      ]);
      if (!speciesResponse.ok) {
        throw new Error(`Could not load species data (status ${speciesResponse.status}).`);
      }
      const data = await speciesResponse.json();
      if (!Array.isArray(data)) {
        throw new Error('Species data file did not contain a list of animals.');
      }
      setSpeciesList(data as SpeciesRecord[]);

      if (catalogResponse && catalogResponse.ok) {
        try {
          const catalogData = (await catalogResponse.json()) as StageCatalogFile;
          if (catalogData && Array.isArray(catalogData.stages) && catalogData.stages.length > 0) {
            setStageCatalog(buildStageCatalogMap(catalogData.stages));
          }
        } catch {
          // Keep fallback stage catalog if catalog JSON is malformed
        }
      }

      setLoadState('ready');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Something went wrong while loading the animals.',
      );
      setLoadState('error');
    }
  }, []);

  useEffect(() => {
    loadSpecies();
  }, [loadSpecies]);

  const exploreTreeRoot = useMemo(() => buildTaxonomyTree(speciesList), [speciesList]);

  const traitHighlight = useMemo(
    () => computeTraitHighlight(exploreTreeRoot, activeTraitLens),
    [exploreTreeRoot, activeTraitLens],
  );

  const timeMachineHighlight = useMemo(
    () => computeTimeMachineHighlight(exploreTreeRoot, timeMachineMya),
    [exploreTreeRoot, timeMachineMya],
  );

  const compareFirstAnimal = useMemo(
    () => speciesList.find((s) => s.id === firstAnimalId) ?? null,
    [speciesList, firstAnimalId],
  );

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const handleToggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      if (prev) {
        stopSpeaking();
      }
      return !prev;
    });
  }, []);

  const handleTabChange = (nextTab: AppTab) => {
    stopSpeaking();
    setActiveTab(nextTab);
  };

  const handleToggleExploreNode = (nodeId: string) => {
    setExploreExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const handleExpandAllExplore = () => {
    setExploreExpandedIds(getAllExpandableNodeIds(exploreTreeRoot));
  };

  const handleCollapseAllExplore = () => {
    setExploreExpandedIds(new Set([ROOT_ID]));
  };

  const handleResetExplore = () => {
    stopSpeaking();
    setExploreExpandedIds(getInitialExpandedIds());
    setExploreZoom(100);
    setFirstAnimalId('');
    setSecondAnimalId('');
    setComparison(null);
    setShowFullComparisonTree(false);
    setActiveTraitLens('all');
    setTimeMachineMya(0);
    setTimeMachineOpen(false);
  };

  const handleSelectTraitLens = useCallback(
    (lensId: TraitLensId) => {
      setActiveTraitLens(lensId);
      setTimeMachineMya(0);
      setFirstAnimalId('');
      setSecondAnimalId('');
      setComparison(null);
      setShowFullComparisonTree(false);
      if (lensId === 'all') {
        setExploreExpandedIds(getInitialExpandedIds());
        return;
      }
      const highlight = computeTraitHighlight(exploreTreeRoot, lensId);
      if (highlight && highlight.expandedNodeIds.size > 0) {
        setExploreExpandedIds(new Set(highlight.expandedNodeIds));
      }
    },
    [exploreTreeRoot],
  );

  const handleSelectTimeMachineMya = useCallback(
    (mya: number) => {
      setTimeMachineMya(mya);
      if (mya > 0) {
        setTimeMachineOpen(true);
        setActiveTraitLens('all');
        setFirstAnimalId('');
        setSecondAnimalId('');
        setComparison(null);
        setShowFullComparisonTree(false);
        const highlight = computeTimeMachineHighlight(exploreTreeRoot, mya);
        if (highlight && highlight.expandedNodeIds.size > 0) {
          setExploreExpandedIds(new Set(highlight.expandedNodeIds));
        }
      } else {
        setExploreExpandedIds(getInitialExpandedIds());
      }
    },
    [exploreTreeRoot],
  );

  const handleToggleTimeMachine = useCallback(() => {
    setTimeMachineOpen((prev) => {
      const next = !prev;
      if (!next && timeMachineMya > 0) {
        setTimeMachineMya(0);
        setExploreExpandedIds(getInitialExpandedIds());
      }
      return next;
    });
  }, [timeMachineMya]);

  const runHighlightPath = useCallback(
    (idA: string, idB: string) => {
      const result = computePathComparison(exploreTreeRoot, idA, idB);
      if (!result) return;
      setActiveTraitLens('all');
      setTimeMachineMya(0);
      setComparison(result);
      setShowFullComparisonTree(false);
      setExploreExpandedIds(new Set(result.expandedNodeIds));
      setExploreAnimTrigger((c) => c + 1);
    },
    [exploreTreeRoot],
  );

  const handleHighlightPath = () => {
    if (!firstAnimalId || !secondAnimalId) return;
    runHighlightPath(firstAnimalId, secondAnimalId);
  };

  const handleQuickComparePair = useCallback(
    (firstId: string, secondId: string) => {
      setFirstAnimalId(firstId);
      setSecondAnimalId(secondId);
      runHighlightPath(firstId, secondId);
    },
    [runHighlightPath],
  );

  const handleCompareFromLab = useCallback(
    (firstId: string, secondId: string) => {
      stopSpeaking();
      setActiveTab('explore');
      setFirstAnimalId(firstId);
      setSecondAnimalId(secondId);
      runHighlightPath(firstId, secondId);
    },
    [runHighlightPath],
  );

  const handleClearComparison = () => {
    setFirstAnimalId('');
    setSecondAnimalId('');
    setComparison(null);
    setShowFullComparisonTree(false);
  };

  const handleStartPathFromModal = (species: SpeciesRecord) => {
    setFirstAnimalId(species.id);
    setSecondAnimalId('');
    setComparison(null);
    setActiveTraitLens('all');
    setTimeMachineMya(0);
    setActiveSpeciesModal(null);
    setActiveTab('explore');
  };

  const handleFinishPathFromModal = (species: SpeciesRecord) => {
    if (!firstAnimalId) {
      handleStartPathFromModal(species);
      return;
    }
    setSecondAnimalId(species.id);
    setActiveSpeciesModal(null);
    setActiveTab('explore');
    runHighlightPath(firstAnimalId, species.id);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#F5FAF7] via-[#F7F9FB] to-[#F3F7F5] text-slate-900">
      {/* Top Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sm:sticky sm:top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs"
              aria-hidden="true"
            >
              <Leaf className="w-5 h-5" />
            </span>
            <h1 className="font-display text-lg sm:text-xl font-semibold tracking-tight text-slate-900 truncate">
              Tree of Life Explorer and Builder
            </h1>
          </div>

          <nav
            role="tablist"
            aria-label="Learning modes"
            className="inline-flex flex-wrap items-center p-1 rounded-2xl bg-slate-100/90 border border-slate-200/70 self-start sm:self-auto gap-0.5"
          >
            <button
              type="button"
              role="tab"
              id="tab-explore"
              aria-selected={activeTab === 'explore'}
              aria-controls="panel-explore"
              onClick={() => handleTabChange('explore')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                activeTab === 'explore'
                  ? 'bg-white text-teal-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Explore the tree</span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-build"
              aria-selected={activeTab === 'build'}
              aria-controls="panel-build"
              onClick={() => handleTabChange('build')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                activeTab === 'build'
                  ? 'bg-white text-teal-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Puzzle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Build the branch</span>
            </button>

            <button
              type="button"
              role="tab"
              id="tab-lab"
              data-testid="tab-discovery-lab"
              aria-selected={activeTab === 'lab'}
              aria-controls="panel-lab"
              onClick={() => handleTabChange('lab')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                activeTab === 'lab'
                  ? 'bg-white text-teal-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FlaskConical className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Discovery Lab</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Short Intro Banner */}
      <div className="bg-gradient-to-r from-teal-50/90 via-sky-50/70 to-amber-50/75 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-slate-700 leading-snug">
            {loadState === 'ready' ? (
              <>
                This tree is grown from all{' '}
                <strong className="font-semibold text-teal-900 tabular-nums">
                  {speciesList.length}
                </strong>{' '}
                {speciesList.length === 1 ? 'animal' : 'animals'} in our collection — take your time exploring branches and discovering surprising cousins.
              </>
            ) : loadState === 'loading' ? (
              'Growing the tree of life from our animal collection…'
            ) : (
              'We could not reach the animal collection right now.'
            )}
          </p>
        </div>
      </div>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5">
        {loadState === 'loading' && (
          <div
            className="rounded-3xl bg-white border border-slate-200 p-8 sm:p-12 text-center space-y-4"
            aria-busy="true"
            role="status"
          >
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-700 mx-auto flex items-center justify-center animate-pulse">
              <Leaf className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="font-display text-xl text-slate-800">Gathering all the animals…</p>
            <p className="text-sm text-slate-500">
              Setting up branches from Life down to each genus and species.
            </p>
          </div>
        )}

        {loadState === 'error' && (
          <div
            role="alert"
            className="rounded-3xl bg-white border border-rose-200 p-8 sm:p-10 max-w-xl mx-auto text-center space-y-4 shadow-xs"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 mx-auto flex items-center justify-center">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              Couldn&apos;t load the animal tree
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{errorMessage}</p>
            <button
              type="button"
              onClick={loadSpecies}
              className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Try again</span>
            </button>
          </div>
        )}

        {loadState === 'ready' && speciesList.length === 0 && (
          <div
            role="status"
            className="rounded-3xl bg-white border border-slate-200 p-8 sm:p-12 max-w-xl mx-auto text-center space-y-3 shadow-xs"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 mx-auto flex items-center justify-center">
              <Leaf className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              No animals on the tree yet
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              The species list is currently empty. Add animals to <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs">species.json</code> and reload to watch the branches grow automatically!
            </p>
          </div>
        )}

        {loadState === 'ready' && speciesList.length > 0 && (
          <>
            {activeTab === 'explore' ? (
              <div id="panel-explore" role="tabpanel" aria-labelledby="tab-explore">
                <ExploreView
                  speciesList={speciesList}
                  treeRoot={exploreTreeRoot}
                  stageCatalog={stageCatalog}
                  orientation={orientation}
                  onOrientationChange={setOrientation}
                  expandedIds={exploreExpandedIds}
                  onToggleNode={handleToggleExploreNode}
                  onExpandAll={handleExpandAllExplore}
                  onCollapseAll={handleCollapseAllExplore}
                  onResetTree={handleResetExplore}
                  zoom={exploreZoom}
                  onZoomChange={setExploreZoom}
                  animationSpeed={animationSpeed}
                  onAnimationSpeedChange={setAnimationSpeed}
                  animateTrigger={exploreAnimTrigger}
                  firstAnimalId={firstAnimalId}
                  secondAnimalId={secondAnimalId}
                  onFirstAnimalChange={setFirstAnimalId}
                  onSecondAnimalChange={setSecondAnimalId}
                  comparison={comparison}
                  showFullComparisonTree={showFullComparisonTree}
                  onToggleFullComparisonTree={() => setShowFullComparisonTree((prev) => !prev)}
                  onHighlightPath={handleHighlightPath}
                  onQuickComparePair={handleQuickComparePair}
                  onClearComparison={handleClearComparison}
                  activeTraitLens={activeTraitLens}
                  traitHighlight={traitHighlight}
                  onSelectTraitLens={handleSelectTraitLens}
                  timeMachineMya={timeMachineMya}
                  timeMachineOpen={timeMachineOpen}
                  timeMachineHighlight={timeMachineHighlight}
                  onSelectTimeMachineMya={handleSelectTimeMachineMya}
                  onToggleTimeMachine={handleToggleTimeMachine}
                  soundEnabled={soundEnabled}
                  onToggleSound={handleToggleSound}
                  voiceEnabled={voiceEnabled}
                  onToggleVoice={handleToggleVoice}
                  onOpenSpecies={setActiveSpeciesModal}
                />
              </div>
            ) : activeTab === 'build' ? (
              <div id="panel-build" role="tabpanel" aria-labelledby="tab-build">
                <BuildView
                  allSpecies={speciesList}
                  stageCatalog={stageCatalog}
                  orientation={orientation}
                  onOrientationChange={setOrientation}
                  animationSpeed={animationSpeed}
                  onAnimationSpeedChange={setAnimationSpeed}
                  soundEnabled={soundEnabled}
                  onToggleSound={handleToggleSound}
                  voiceEnabled={voiceEnabled}
                  onToggleVoice={handleToggleVoice}
                  onOpenSpecies={setActiveSpeciesModal}
                />
              </div>
            ) : (
              <div id="panel-lab" role="tabpanel" aria-labelledby="tab-lab">
                <DiscoveryLabView
                  speciesList={speciesList}
                  onOpenSpecies={setActiveSpeciesModal}
                  onCompareOnTree={handleCompareFromLab}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Full Species Card Modal */}
      <SpeciesModal
        species={activeSpeciesModal}
        compareFirstAnimal={compareFirstAnimal}
        onClose={() => setActiveSpeciesModal(null)}
        onStartPath={handleStartPathFromModal}
        onFinishPath={handleFinishPathFromModal}
      />
    </div>
  );
}
