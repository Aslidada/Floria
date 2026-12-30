import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom';
import { Compass, Puzzle, RefreshCw, AlertCircle, Leaf } from 'lucide-react';
import type { SpeciesRecord } from './types/species';
import {
  buildTaxonomyTree,
  computePathComparison,
  findNodeById,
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
import { SiteLayout } from './components/SiteLayout';
import { ExploreView } from './components/ExploreView';
import { BuildView } from './components/BuildView';
import { DiscoveryLabView } from './components/DiscoveryLabView';
import { SpeciesModal } from './components/SpeciesModal';
import type { TreeOrientation } from './components/TreeCanvas';
import { LandingPage } from './pages/LandingPage';
import { FieldGuidePage } from './pages/FieldGuidePage';
import { AnimalDetailPage } from './pages/AnimalDetailPage';

// Dev-only studio walkthrough — Vite replaces import.meta.env.DEV with false during
// production builds so src/dev/* is completely tree-shaken out of dist/.
const DevTeachMeDrawer = import.meta.env.DEV
  ? lazy(() =>
      import('./dev/DevTeachMeDrawer').then((mod) => ({
        default: mod.DevTeachMeDrawer,
      })),
    )
  : null;

type TreeModeTab = 'explore' | 'build';

interface TreeWorkspaceProps {
  speciesList: SpeciesRecord[];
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
  onQuickComparePair: (firstId: string, secondId: string) => void;
  onFocusSingleSpecies: (speciesId: string) => void;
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
}

function TreeWorkspacePage(props: TreeWorkspaceProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const modeParam = searchParams.get('mode');
  const compareParam = searchParams.get('compare');
  const focusParam = searchParams.get('focus');

  const activeMode: TreeModeTab = modeParam === 'build' ? 'build' : 'explore';

  // React to deep links like /tree?compare=hippopotamus,orca or /tree?focus=red-panda
  useEffect(() => {
    if (props.loadState !== 'ready' || props.speciesList.length === 0) return;

    if (compareParam) {
      const [idA, idB] = compareParam.split(',').map((s) => s.trim());
      if (idA && idB) {
        props.onQuickComparePair(idA, idB);
        const next = new URLSearchParams(searchParams);
        next.delete('compare');
        setSearchParams(next, { replace: true });
      }
      return;
    }

    if (focusParam) {
      props.onFocusSingleSpecies(focusParam.trim());
      const next = new URLSearchParams(searchParams);
      next.delete('focus');
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.loadState, props.speciesList.length, compareParam, focusParam]);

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

  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Workspace Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-[#15803D]">Interactive workspace</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B24] mt-0.5">
            {activeMode === 'build' ? 'Build the Branch Game' : 'Interactive Tree of Life'}
          </h1>
          <p className="text-sm text-[#4B6359] mt-1">
            {props.loadState === 'ready' ? (
              <>
                Grown from all{' '}
                <strong className="font-semibold text-[#15803D] tabular-nums">
                  {props.speciesList.length}
                </strong>{' '}
                animals in our guide — explore branches, compare cousins, or play the placement
                game.
              </>
            ) : (
              'Growing the tree of life from our animal collection…'
            )}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Tree modes"
          className="inline-flex items-center p-1 rounded-2xl bg-[#F3EFE0] border border-[#E5DEC9] self-start sm:self-auto gap-1 shrink-0"
        >
          <button
            type="button"
            role="tab"
            id="tab-explore"
            aria-selected={activeMode === 'explore'}
            aria-controls="panel-explore"
            onClick={() => handleSwitchMode('explore')}
            className={`inline-flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
              activeMode === 'explore'
                ? 'bg-white text-[#14532D] shadow-xs'
                : 'text-[#4B6359] hover:text-[#172B24]'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Explore the tree</span>
          </button>

          <button
            type="button"
            role="tab"
            id="tab-build"
            aria-selected={activeMode === 'build'}
            aria-controls="panel-build"
            onClick={() => handleSwitchMode('build')}
            className={`inline-flex items-center gap-2 px-4 h-10 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
              activeMode === 'build'
                ? 'bg-white text-[#14532D] shadow-xs'
                : 'text-[#4B6359] hover:text-[#172B24]'
            }`}
          >
            <Puzzle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Build the branch</span>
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

      {props.loadState === 'ready' && props.speciesList.length > 0 && (
        <>
          {activeMode === 'explore' ? (
            <div id="panel-explore" role="tabpanel" aria-labelledby="tab-explore">
              <ExploreView
                speciesList={props.speciesList}
                treeRoot={props.exploreTreeRoot}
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
              />
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default function App() {
  const navigate = useNavigate();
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

  // Shared modal state (used when tapping leaf species inside Tree / Build / Lab)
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
      if (prev) stopSpeaking();
      return !prev;
    });
  }, []);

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

  const handleFocusSingleSpecies = useCallback(
    (speciesId: string) => {
      const leafNode = findNodeById(exploreTreeRoot, `species:${speciesId}`);
      if (!leafNode) return;
      setActiveTraitLens('all');
      setTimeMachineMya(0);
      setComparison(null);
      setShowFullComparisonTree(false);
      setFirstAnimalId(speciesId);
      setSecondAnimalId('');
      setExploreExpandedIds(new Set(leafNode.pathIds));
      setExploreAnimTrigger((c) => c + 1);
    },
    [exploreTreeRoot],
  );

  const handleCompareFromLab = useCallback(
    (firstId: string, secondId: string) => {
      stopSpeaking();
      navigate(`/tree?compare=${encodeURIComponent(firstId)},${encodeURIComponent(secondId)}`);
    },
    [navigate],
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
    navigate('/tree');
  };

  const handleFinishPathFromModal = (species: SpeciesRecord) => {
    if (!firstAnimalId) {
      handleStartPathFromModal(species);
      return;
    }
    const startId = firstAnimalId;
    setActiveSpeciesModal(null);
    navigate(`/tree?compare=${encodeURIComponent(startId)},${encodeURIComponent(species.id)}`);
  };

  return (
    <SiteLayout>
      <Routes>
        <Route
          path="/"
          element={
            <LandingPage
              speciesList={speciesList}
              loadState={loadState}
              onRetry={loadSpecies}
            />
          }
        />

        <Route
          path="/animals"
          element={
            <FieldGuidePage
              speciesList={speciesList}
              loadState={loadState}
              errorMessage={errorMessage}
              onRetry={loadSpecies}
            />
          }
        />

        <Route
          path="/animals/:slug"
          element={
            <AnimalDetailPage
              speciesList={speciesList}
              loadState={loadState}
              errorMessage={errorMessage}
              onRetry={loadSpecies}
            />
          }
        />

        <Route
          path="/tree"
          element={
            <TreeWorkspacePage
              speciesList={speciesList}
              stageCatalog={stageCatalog}
              loadState={loadState}
              errorMessage={errorMessage}
              onRetry={loadSpecies}
              orientation={orientation}
              onOrientationChange={setOrientation}
              animationSpeed={animationSpeed}
              onAnimationSpeedChange={setAnimationSpeed}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
              voiceEnabled={voiceEnabled}
              onToggleVoice={handleToggleVoice}
              exploreTreeRoot={exploreTreeRoot}
              exploreExpandedIds={exploreExpandedIds}
              onToggleExploreNode={handleToggleExploreNode}
              onExpandAllExplore={handleExpandAllExplore}
              onCollapseAllExplore={handleCollapseAllExplore}
              onResetExplore={handleResetExplore}
              exploreZoom={exploreZoom}
              onExploreZoomChange={setExploreZoom}
              exploreAnimTrigger={exploreAnimTrigger}
              firstAnimalId={firstAnimalId}
              secondAnimalId={secondAnimalId}
              onFirstAnimalChange={setFirstAnimalId}
              onSecondAnimalChange={setSecondAnimalId}
              comparison={comparison}
              showFullComparisonTree={showFullComparisonTree}
              onToggleFullComparisonTree={() => setShowFullComparisonTree((p) => !p)}
              onHighlightPath={handleHighlightPath}
              onQuickComparePair={handleQuickComparePair}
              onFocusSingleSpecies={handleFocusSingleSpecies}
              onClearComparison={handleClearComparison}
              activeTraitLens={activeTraitLens}
              traitHighlight={traitHighlight}
              onSelectTraitLens={handleSelectTraitLens}
              timeMachineMya={timeMachineMya}
              timeMachineOpen={timeMachineOpen}
              timeMachineHighlight={timeMachineHighlight}
              onSelectTimeMachineMya={handleSelectTimeMachineMya}
              onToggleTimeMachine={handleToggleTimeMachine}
              onOpenSpecies={setActiveSpeciesModal}
            />
          }
        />

        <Route
          path="/lab"
          element={
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
              <div>
                <p className="text-sm font-semibold text-[#BE123C]">Hands-on science</p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#172B24] mt-0.5">
                  Discovery Lab
                </h1>
              </div>

              {loadState === 'loading' ? (
                <div className="rounded-3xl bg-white border border-[#E6DFC8] p-10 text-center text-sm text-[#4B6359]">
                  Setting up the lab scanners…
                </div>
              ) : loadState === 'error' ? (
                <div className="rounded-3xl bg-white border border-rose-200 p-8 max-w-xl mx-auto text-center space-y-3">
                  <p className="font-display text-xl font-bold text-[#172B24]">
                    Could not load the Discovery Lab
                  </p>
                  <button
                    type="button"
                    onClick={loadSpecies}
                    className="px-5 h-11 rounded-2xl bg-[#15803D] text-white text-sm font-semibold cursor-pointer"
                  >
                    Try again
                  </button>
                </div>
              ) : (
                <DiscoveryLabView
                  speciesList={speciesList}
                  onOpenSpecies={setActiveSpeciesModal}
                  onCompareOnTree={handleCompareFromLab}
                />
              )}
            </main>
          }
        />

        {/* Fallback for unknown routes */}
        <Route
          path="*"
          element={
            <main className="flex-1 py-16 px-4">
              <div className="rounded-3xl bg-white border border-[#E6DFC8] p-10 max-w-lg mx-auto text-center space-y-4">
                <h1 className="font-display text-3xl font-bold text-[#172B24]">Page not found</h1>
                <p className="text-sm text-[#4B6359]">
                  That branch doesn&apos;t exist on our map. Head back home or browse all{' '}
                  {speciesList.length || 355} animals!
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-1">
                  <Link
                    to="/"
                    className="px-5 h-11 inline-flex items-center rounded-2xl bg-[#15803D] text-white text-sm font-semibold"
                  >
                    Back to Home
                  </Link>
                  <Link
                    to="/animals"
                    className="px-5 h-11 inline-flex items-center rounded-2xl bg-white border border-[#DFD7BF] text-[#172B24] text-sm font-semibold"
                  >
                    Explore all animals
                  </Link>
                </div>
              </div>
            </main>
          }
        />
      </Routes>

      {/* Quick Species Modal (used when clicking animals inside Tree / Build / Discovery Lab) */}
      <SpeciesModal
        species={activeSpeciesModal}
        compareFirstAnimal={compareFirstAnimal}
        onClose={() => setActiveSpeciesModal(null)}
        onStartPath={handleStartPathFromModal}
        onFinishPath={handleFinishPathFromModal}
      />

      {/* AI Studio Dev-Only Teach Me Walkthrough (zero bytes in published builds) */}
      {DevTeachMeDrawer && (
        <Suspense fallback={null}>
          <DevTeachMeDrawer speciesCount={speciesList.length} />
        </Suspense>
      )}
    </SiteLayout>
  );
}
