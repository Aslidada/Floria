import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate, useSearchParams } from 'react-router-dom';
import { Compass, Puzzle, RefreshCw, AlertCircle, Leaf, Award, X } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import type { SpeciesRecord } from './types/species';
import {
  buildTaxonomyTree,
  computePathComparison,
  findNodeById,
  getAllExpandableNodeIds,
  getAutoExpandedIdsOnToggle,
  getDefaultExploreExpandedIds,
  getInitialExpandedIds,
  ROOT_ID,
} from './utils/taxonomy';
import type { AnimationSpeed, PathComparisonResult } from './utils/taxonomy';
import {
  buildEvolutionaryTree,
  getInitialEvolutionExpandedIds,
  mapExpandedIdsAcrossMode,
  type TreeLearningMode,
} from './utils/evolutionTree';
import {
  buildStageCatalogMap,
  DEFAULT_STAGE_CATALOG_MAP,
} from './utils/stageCatalog';
import type { StageCatalogFile, StageCatalogMap } from './utils/stageCatalog';
import { computeTraitHighlight } from './utils/traitExplorer';
import type { TraitLensId } from './utils/traitExplorer';
import { computeTimeMachineHighlight } from './utils/scienceEngine';
import {
  createEmptyPassportState,
  evaluatePassportProgress,
  getNewlyUnlockedBadges,
  loadPassportState,
  recordBuildRoundCompleted,
  recordCommonAncestorsUsed,
  recordComparedPair,
  recordDiscoveredSpecies,
  recordExploredEra,
  savePassportState,
  type PassportBadgeStatus,
  type PassportState,
} from './utils/passport';
import { stopSpeaking } from './utils/soundAndSpeech';
import { SiteLayout } from './components/SiteLayout';
import { ExploreView } from './components/ExploreView';
import { BuildView } from './components/BuildView';
import { DiscoveryLabView } from './components/DiscoveryLabView';
import { SpeciesModal } from './components/SpeciesModal';
import { FieldPassportModal } from './components/FieldPassportModal';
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

function TreeWorkspacePage(props: TreeWorkspaceProps) {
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
    <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-3.5 sm:py-4 space-y-3">
      {/* Slim single-row Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#172B24]">
            {activeMode === 'build' ? 'Build the Branch Game' : 'Tree of Life'}
          </h1>
          <p className="text-xs sm:text-sm text-[#4B6359]">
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
          className="inline-flex items-center gap-1 rounded-xl border border-[#E5DEC9] bg-white/80 p-0.5 shrink-0"
        >
          <button
            type="button"
            role="tab"
            id="tab-explore"
            aria-selected={activeMode === 'explore'}
            aria-controls="panel-explore"
            onClick={() => handleSwitchMode('explore')}
            className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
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
            className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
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

      {props.loadState === 'ready' && props.speciesList.length > 0 && (
        <>
          {activeMode === 'explore' ? (
            <div id="panel-explore" role="tabpanel" aria-labelledby="tab-explore">
              <ExploreView
                speciesList={props.speciesList}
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
  const [learningMode, setLearningMode] = useState<TreeLearningMode>('classification');
  const [activeCladeNodeId, setActiveCladeNodeId] = useState<string | null>(null);
  const [exploreExpandedIds, setExploreExpandedIds] = useState<Set<string>>(() =>
    getInitialExpandedIds(),
  );
  const [exploreZoom, setExploreZoom] = useState(100);
  const [exploreAnimTrigger] = useState(0);
  const [firstAnimalId, setFirstAnimalId] = useState('');
  const [secondAnimalId, setSecondAnimalId] = useState('');
  const [comparison, setComparison] = useState<PathComparisonResult | null>(null);
  const [showFullComparisonTree, setShowFullComparisonTree] = useState(false);
  const [activeTraitLens, setActiveTraitLens] = useState<TraitLensId>('all');
  const [timeMachineMya, setTimeMachineMya] = useState(0);
  const [timeMachineOpen, setTimeMachineOpen] = useState(false);

  // Shared modal state (used when tapping leaf species inside Tree / Build / Lab)
  const [activeSpeciesModal, setActiveSpeciesModal] = useState<SpeciesRecord | null>(null);

  // Explorer Field Passport (100% browser localStorage, COPPA-safe)
  const [passportState, setPassportState] = useState<PassportState>(() => loadPassportState());
  const [passportOpen, setPassportOpen] = useState(false);
  const [badgeToast, setBadgeToast] = useState<PassportBadgeStatus | null>(null);

  const passportProgress = useMemo(
    () => evaluatePassportProgress(passportState, speciesList),
    [passportState, speciesList],
  );

  const updatePassport = useCallback(
    (updater: (prev: PassportState) => PassportState) => {
      setPassportState((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        savePassportState(next);
        if (speciesList.length > 0) {
          const newlyUnlocked = getNewlyUnlockedBadges(prev, next, speciesList);
          if (newlyUnlocked.length > 0) {
            setBadgeToast(newlyUnlocked[0]);
          }
        }
        return next;
      });
    },
    [speciesList],
  );

  useEffect(() => {
    if (!badgeToast) return;
    const timer = window.setTimeout(() => setBadgeToast(null), 4800);
    return () => window.clearTimeout(timer);
  }, [badgeToast]);

  const handleStampSpecies = useCallback(
    (speciesId: string) => {
      if (!speciesId) return;
      updatePassport((prev) => recordDiscoveredSpecies(prev, speciesId));
    },
    [updatePassport],
  );

  const handleBuildRoundComplete = useCallback(() => {
    updatePassport((prev) => recordBuildRoundCompleted(prev));
  }, [updatePassport]);

  const handleResetPassport = useCallback(() => {
    const empty = createEmptyPassportState();
    savePassportState(empty);
    setPassportState(empty);
    setBadgeToast(null);
  }, []);

  const handleOpenSpeciesModal = useCallback(
    (species: SpeciesRecord) => {
      setActiveSpeciesModal(species);
      updatePassport((prev) => recordDiscoveredSpecies(prev, species.id));
    },
    [updatePassport],
  );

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

  const classificationTreeRoot = useMemo(() => buildTaxonomyTree(speciesList), [speciesList]);
  const evolutionaryTreeRoot = useMemo(() => buildEvolutionaryTree(speciesList), [speciesList]);

  // Once species load, expand Animal Kingdom one level deeper so the tree feels alive right away
  useEffect(() => {
    if (speciesList.length === 0) return;
    setExploreExpandedIds((prev) => {
      if (prev.size === 1 && prev.has(ROOT_ID)) {
        return learningMode === 'evolution'
          ? getInitialEvolutionExpandedIds(evolutionaryTreeRoot)
          : getDefaultExploreExpandedIds(classificationTreeRoot);
      }
      return prev;
    });
  }, [speciesList.length, classificationTreeRoot, evolutionaryTreeRoot, learningMode]);

  const exploreTreeRoot =
    learningMode === 'evolution' ? evolutionaryTreeRoot : classificationTreeRoot;

  const activeCladeNode = useMemo(() => {
    if (learningMode !== 'evolution' || !activeCladeNodeId) return null;
    const found = findNodeById(evolutionaryTreeRoot, activeCladeNodeId);
    return found && found.rank === 'clade' ? found : null;
  }, [learningMode, activeCladeNodeId, evolutionaryTreeRoot]);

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

  const getDefaultExpandedForMode = useCallback(
    (mode: TreeLearningMode) =>
      mode === 'evolution'
        ? getInitialEvolutionExpandedIds(evolutionaryTreeRoot)
        : getDefaultExploreExpandedIds(classificationTreeRoot),
    [evolutionaryTreeRoot, classificationTreeRoot],
  );

  const handleLearningModeChange = useCallback(
    (nextMode: TreeLearningMode) => {
      stopSpeaking();
      const prevRoot = learningMode === 'evolution' ? evolutionaryTreeRoot : classificationTreeRoot;
      const nextRoot = nextMode === 'evolution' ? evolutionaryTreeRoot : classificationTreeRoot;
      setLearningMode(nextMode);
      setActiveCladeNodeId(null);
      if (nextMode === 'evolution') {
        updatePassport((prev) => recordCommonAncestorsUsed(prev));
      }

      if (comparison && firstAnimalId && secondAnimalId) {
        const nextComp = computePathComparison(nextRoot, firstAnimalId, secondAnimalId);
        if (nextComp) {
          setComparison(nextComp);
          setShowFullComparisonTree(false);
          setExploreExpandedIds(new Set(nextComp.expandedNodeIds));
          return;
        }
      }

      if (timeMachineMya > 0) {
        const nextTm = computeTimeMachineHighlight(nextRoot, timeMachineMya);
        if (nextTm && nextTm.expandedNodeIds.size > 0) {
          setExploreExpandedIds(new Set(nextTm.expandedNodeIds));
          return;
        }
      }

      if (activeTraitLens !== 'all') {
        const nextTrait = computeTraitHighlight(nextRoot, activeTraitLens);
        if (nextTrait && nextTrait.expandedNodeIds.size > 0) {
          setExploreExpandedIds(new Set(nextTrait.expandedNodeIds));
          return;
        }
      }

      // Subway Map behavior: preserve the user's open branches in place while unfolding/tucking ancestor stops
      setExploreExpandedIds((prev) =>
        mapExpandedIdsAcrossMode(prevRoot, nextRoot, prev, getDefaultExpandedForMode(nextMode)),
      );
    },
    [
      learningMode,
      evolutionaryTreeRoot,
      classificationTreeRoot,
      comparison,
      firstAnimalId,
      secondAnimalId,
      timeMachineMya,
      activeTraitLens,
      getDefaultExpandedForMode,
      updatePassport,
    ],
  );

  const handleToggleExploreNode = (nodeId: string) => {
    setExploreExpandedIds((prev) => getAutoExpandedIdsOnToggle(exploreTreeRoot, prev, nodeId));
    if (learningMode === 'evolution') {
      const clicked = findNodeById(evolutionaryTreeRoot, nodeId);
      if (clicked && clicked.rank === 'clade') {
        setActiveCladeNodeId(clicked.id);
      }
    }
  };

  const handleExpandAllExplore = () => {
    setExploreExpandedIds(getAllExpandableNodeIds(exploreTreeRoot));
  };

  const handleCollapseAllExplore = () => {
    setExploreExpandedIds(new Set([ROOT_ID]));
    setActiveCladeNodeId(null);
  };

  const handleResetExplore = () => {
    stopSpeaking();
    setExploreExpandedIds(getDefaultExpandedForMode(learningMode));
    setActiveCladeNodeId(null);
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
      setActiveCladeNodeId(null);
      setFirstAnimalId('');
      setSecondAnimalId('');
      setComparison(null);
      setShowFullComparisonTree(false);
      if (lensId === 'all') {
        setExploreExpandedIds(getDefaultExpandedForMode(learningMode));
        return;
      }
      const highlight = computeTraitHighlight(exploreTreeRoot, lensId);
      if (highlight && highlight.expandedNodeIds.size > 0) {
        setExploreExpandedIds(new Set(highlight.expandedNodeIds));
      }
    },
    [exploreTreeRoot, learningMode, getDefaultExpandedForMode],
  );

  const handleSelectTimeMachineMya = useCallback(
    (mya: number) => {
      setTimeMachineMya(mya);
      setActiveCladeNodeId(null);
      if (mya > 0) {
        updatePassport((prev) => recordExploredEra(prev, mya));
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
        setExploreExpandedIds(getDefaultExpandedForMode(learningMode));
      }
    },
    [exploreTreeRoot, learningMode, getDefaultExpandedForMode, updatePassport],
  );

  const handleToggleTimeMachine = useCallback(() => {
    setTimeMachineOpen((prev) => {
      const next = !prev;
      if (!next && timeMachineMya > 0) {
        setTimeMachineMya(0);
        setExploreExpandedIds(getDefaultExpandedForMode(learningMode));
      }
      return next;
    });
  }, [timeMachineMya, learningMode, getDefaultExpandedForMode]);

  const runHighlightPath = useCallback(
    (idA: string, idB: string, modeOverride?: TreeLearningMode) => {
      const targetMode = modeOverride ?? learningMode;
      const targetRoot = targetMode === 'evolution' ? evolutionaryTreeRoot : classificationTreeRoot;
      const result = computePathComparison(targetRoot, idA, idB);
      if (!result) return;
      if (modeOverride && modeOverride !== learningMode) {
        setLearningMode(modeOverride);
      }
      updatePassport((prev) => {
        let next = recordComparedPair(prev, idA, idB);
        if (targetMode === 'evolution') {
          next = recordCommonAncestorsUsed(next);
        }
        return next;
      });
      setActiveCladeNodeId(null);
      setActiveTraitLens('all');
      setTimeMachineMya(0);
      setComparison(result);
      setShowFullComparisonTree(false);
      setExploreExpandedIds(new Set(result.expandedNodeIds));
    },
    [learningMode, evolutionaryTreeRoot, classificationTreeRoot, updatePassport],
  );

  const handleHighlightPath = () => {
    if (!firstAnimalId || !secondAnimalId) return;
    runHighlightPath(firstAnimalId, secondAnimalId);
  };

  const handleFirstAnimalSelect = useCallback(
    (nextFirstId: string) => {
      setFirstAnimalId(nextFirstId);
      if (nextFirstId && secondAnimalId) {
        runHighlightPath(nextFirstId, secondAnimalId);
      } else if (!nextFirstId && comparison) {
        setComparison(null);
        setShowFullComparisonTree(false);
      }
    },
    [secondAnimalId, comparison, runHighlightPath],
  );

  const handleSecondAnimalSelect = useCallback(
    (nextSecondId: string) => {
      setSecondAnimalId(nextSecondId);
      if (firstAnimalId && nextSecondId) {
        runHighlightPath(firstAnimalId, nextSecondId);
      } else if (!nextSecondId && comparison) {
        setComparison(null);
        setShowFullComparisonTree(false);
      }
    },
    [firstAnimalId, comparison, runHighlightPath],
  );

  const handleQuickComparePair = useCallback(
    (firstId: string, secondId: string, modeOverride?: TreeLearningMode) => {
      setFirstAnimalId(firstId);
      setSecondAnimalId(secondId);
      runHighlightPath(firstId, secondId, modeOverride);
    },
    [runHighlightPath],
  );

  const handleShowEvolutionaryRelationship = useCallback(
    (firstId: string, secondId: string) => {
      setFirstAnimalId(firstId);
      setSecondAnimalId(secondId);
      runHighlightPath(firstId, secondId, 'evolution');
    },
    [runHighlightPath],
  );

  const handleFocusSingleSpecies = useCallback(
    (speciesId: string, modeOverride?: TreeLearningMode) => {
      const targetMode = modeOverride ?? learningMode;
      const targetRoot = targetMode === 'evolution' ? evolutionaryTreeRoot : classificationTreeRoot;
      const leafNode = findNodeById(targetRoot, `species:${speciesId}`);
      if (!leafNode) return;
      if (modeOverride && modeOverride !== learningMode) {
        setLearningMode(modeOverride);
      }
      updatePassport((prev) => {
        let next = recordDiscoveredSpecies(prev, speciesId);
        if (targetMode === 'evolution') {
          next = recordCommonAncestorsUsed(next);
        }
        return next;
      });
      setActiveCladeNodeId(null);
      setActiveTraitLens('all');
      setTimeMachineMya(0);
      setComparison(null);
      setShowFullComparisonTree(false);
      setFirstAnimalId(speciesId);
      setSecondAnimalId('');
      setExploreExpandedIds(new Set(leafNode.pathIds));
    },
    [learningMode, evolutionaryTreeRoot, classificationTreeRoot, updatePassport],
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
    <SiteLayout
      passportStampCount={passportProgress.discoveredCount}
      passportBadgeCount={passportProgress.unlockedBadgeCount}
      onOpenPassport={() => setPassportOpen(true)}
    >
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
              onStampSpecies={handleStampSpecies}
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
              learningMode={learningMode}
              onLearningModeChange={handleLearningModeChange}
              activeCladeNode={activeCladeNode}
              onDismissCladeNote={() => setActiveCladeNodeId(null)}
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
              onFirstAnimalChange={handleFirstAnimalSelect}
              onSecondAnimalChange={handleSecondAnimalSelect}
              comparison={comparison}
              showFullComparisonTree={showFullComparisonTree}
              onToggleFullComparisonTree={() => setShowFullComparisonTree((p) => !p)}
              onHighlightPath={handleHighlightPath}
              onQuickComparePair={handleQuickComparePair}
              onShowEvolutionaryRelationship={handleShowEvolutionaryRelationship}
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
              onOpenSpecies={handleOpenSpeciesModal}
              onStampSpecies={handleStampSpecies}
              onBuildRoundComplete={handleBuildRoundComplete}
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
                  onOpenSpecies={handleOpenSpeciesModal}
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

      {/* Explorer Field Passport Modal */}
      <FieldPassportModal
        open={passportOpen}
        progress={passportProgress}
        onClose={() => setPassportOpen(false)}
        onOpenSpecies={(species) => {
          setPassportOpen(false);
          handleOpenSpeciesModal(species);
        }}
        onResetPassport={handleResetPassport}
      />

      {/* Subtle Badge Unlock Toast */}
      {badgeToast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="badge-unlock-toast"
          className="fixed bottom-4 right-4 z-[55] max-w-sm rounded-2xl bg-[#14532D] text-white border border-[#22C55E]/40 shadow-xl px-4 py-3 flex items-center gap-3 animate-branch-in"
        >
          <span className="w-9 h-9 rounded-xl bg-amber-400 text-[#172B24] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" aria-hidden="true" />
          </span>
          <button
            type="button"
            onClick={() => {
              setBadgeToast(null);
              setPassportOpen(true);
            }}
            className="text-left min-w-0 flex-1 cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-200">
              Field Passport Badge Earned!
            </span>
            <span className="block font-display font-bold text-sm text-white truncate">
              {badgeToast.title}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setBadgeToast(null)}
            aria-label="Dismiss badge notification"
            className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-emerald-200 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* AI Studio Dev-Only Teach Me Walkthrough (zero bytes in published builds) */}
      {DevTeachMeDrawer && (
        <Suspense fallback={null}>
          <DevTeachMeDrawer speciesCount={speciesList.length} />
        </Suspense>
      )}

      {/* Vercel Web Analytics */}
      <Analytics />
    </SiteLayout>
  );
}
