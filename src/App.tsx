import { Suspense, lazy, startTransition, useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { Award, Leaf, X } from 'lucide-react';
import type { SpeciesRecord } from './types/species';
import type { DynamicAnimalRecord } from './types/wildDiscovery';
import { isWildPreviewSpeciesId } from './utils/taxonomyReconciliation';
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
  evaluatePassportProgress,
  getNewlyUnlockedBadges,
  recordBuildRoundCompleted,
  recordCommonAncestorsUsed,
  recordComparedPair,
  recordDiscoveredSpecies,
  recordExploredEra,
  type PassportBadgeStatus,
  type PassportState,
} from './utils/passport';
import {
  addExplorerProfile,
  deleteExplorerProfile,
  getActiveProfile,
  importProfileFromBackup,
  loadExplorerProfilesStore,
  resetActiveProfileProgress,
  saveExplorerProfilesStore,
  setActiveProfile,
  toggleFavoriteSpeciesInStore,
  updateActiveProfilePassport,
  updateActiveProfilePreferences,
  updateProfileIdentity,
  type ExplorerAvatarId,
  type ExplorerPreferences,
  type ExplorerProfilesStore,
} from './utils/explorerProfiles';
import { stopSpeaking } from './utils/soundAndSpeech';
import { getDefaultInitialZoom } from './utils/touchZoom';
import { SiteLayout } from './components/SiteLayout';
import { ErrorBoundary } from './components/ErrorBoundary';
import type { TreeOrientation } from './components/TreeCanvas';
import { LandingPage } from './pages/LandingPage';

// Route-level code splitting so Landing visitors don't download TreeCanvas, Discovery Lab, or Field Guide upfront
const FieldGuidePage = lazy(() =>
  import('./pages/FieldGuidePage').then((mod) => ({ default: mod.FieldGuidePage })),
);
const AnimalDetailPage = lazy(() =>
  import('./pages/AnimalDetailPage').then((mod) => ({ default: mod.AnimalDetailPage })),
);
const TreeWorkspacePage = lazy(() =>
  import('./pages/TreeWorkspacePage').then((mod) => ({ default: mod.TreeWorkspacePage })),
);
const DiscoveryLabView = lazy(() =>
  import('./components/DiscoveryLabView').then((mod) => ({ default: mod.DiscoveryLabView })),
);
const SpeciesModal = lazy(() =>
  import('./components/SpeciesModal').then((mod) => ({ default: mod.SpeciesModal })),
);
const FieldPassportModal = lazy(() =>
  import('./components/FieldPassportModal').then((mod) => ({ default: mod.FieldPassportModal })),
);

// Dev-only studio tools — Vite replaces import.meta.env.DEV with false during
// production builds so src/dev/* is completely tree-shaken out of dist/.
const DevTools = import.meta.env.DEV
  ? {
      Drawer: lazy(() =>
        import('./dev/DevTeachMeDrawer').then((mod) => ({
          default: mod.DevTeachMeDrawer,
        })),
      ),
      MasteryPage: lazy(() =>
        import('./dev/EngineeringMasteryPage').then((mod) => ({
          default: mod.EngineeringMasteryPage,
        })),
      ),
    }
  : null;

function RouteLoadingFallback() {
  return (
    <main className="flex-1 min-h-[85dvh] py-16 px-4">
      <div className="max-w-lg mx-auto rounded-3xl bg-white border border-[#E6DFC8] p-10 text-center space-y-3">
        <div className="w-11 h-11 rounded-2xl bg-[#ECFDF3] text-[#15803D] mx-auto flex items-center justify-center animate-pulse">
          <Leaf className="w-5 h-5" aria-hidden="true" />
        </div>
        <p className="font-display text-lg font-semibold text-[#172B24]">Opening trail…</p>
      </div>
    </main>
  );
}



export default function App() {
  const navigate = useNavigate();
  const [speciesList, setSpeciesList] = useState<SpeciesRecord[]>([]);
  const [stageCatalog, setStageCatalog] = useState<StageCatalogMap>(DEFAULT_STAGE_CATALOG_MAP);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Privacy-First Local Explorer Profiles (100% browser localStorage, zero PII, lossless v1 migration)
  const [profilesStore, setProfilesStore] = useState<ExplorerProfilesStore>(() =>
    loadExplorerProfilesStore(),
  );
  const activeProfile = useMemo(() => getActiveProfile(profilesStore), [profilesStore]);
  const passportState = activeProfile.passport;
  const favoriteIds = activeProfile.favoriteSpeciesIds;
  const { soundEnabled, voiceEnabled, learningMode, orientation, animationSpeed } =
    activeProfile.preferences;

  // Explore mode state
  const [activeCladeNodeId, setActiveCladeNodeId] = useState<string | null>(null);
  const [exploreExpandedIds, setExploreExpandedIds] = useState<Set<string>>(() =>
    getInitialExpandedIds(),
  );
  const [exploreZoom, setExploreZoom] = useState(() =>
    getDefaultInitialZoom(typeof window !== 'undefined' ? window.innerWidth : 1280),
  );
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

  // Session-only temporary Tree preview for verified external Wild Discoveries
  // (never mutates curated speciesList, never enters Passport or Build Game)
  const [wildPreview, setWildPreview] = useState<{
    species: SpeciesRecord;
    animal: DynamicAnimalRecord;
  } | null>(null);

  const [passportOpen, setPassportOpen] = useState(false);
  const [badgeToast, setBadgeToast] = useState<PassportBadgeStatus | null>(null);

  const passportProgress = useMemo(
    () => evaluatePassportProgress(passportState, speciesList),
    [passportState, speciesList],
  );

  const favoriteSpecies = useMemo(() => {
    if (favoriteIds.length === 0 || speciesList.length === 0) return [];
    const byId = new Map(speciesList.map((s) => [s.id, s]));
    return favoriteIds.map((id) => byId.get(id)).filter((s): s is SpeciesRecord => Boolean(s));
  }, [favoriteIds, speciesList]);

  const updatePreferences = useCallback((patch: Partial<ExplorerPreferences>) => {
    setProfilesStore((prev) => {
      const next = updateActiveProfilePreferences(prev, patch);
      if (next !== prev) saveExplorerProfilesStore(next);
      return next;
    });
  }, []);

  const handleOrientationChange = useCallback(
    (nextOrientation: TreeOrientation) => {
      updatePreferences({ orientation: nextOrientation });
    },
    [updatePreferences],
  );

  const handleAnimationSpeedChange = useCallback(
    (nextSpeed: AnimationSpeed) => {
      updatePreferences({ animationSpeed: nextSpeed });
    },
    [updatePreferences],
  );

  const updatePassport = useCallback(
    (updater: (prev: PassportState) => PassportState) => {
      setProfilesStore((prevStore) => {
        const prevPassport = getActiveProfile(prevStore).passport;
        const nextStore = updateActiveProfilePassport(prevStore, updater);
        if (nextStore === prevStore) return prevStore;
        saveExplorerProfilesStore(nextStore);
        const nextPassport = getActiveProfile(nextStore).passport;
        if (speciesList.length > 0) {
          const newlyUnlocked = getNewlyUnlockedBadges(prevPassport, nextPassport, speciesList);
          if (newlyUnlocked.length > 0) {
            setBadgeToast(newlyUnlocked[0]);
          }
        }
        return nextStore;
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
      if (!speciesId || isWildPreviewSpeciesId(speciesId)) return;
      updatePassport((prev) => recordDiscoveredSpecies(prev, speciesId));
    },
    [updatePassport],
  );

  const handleToggleFavorite = useCallback((speciesId: string) => {
    if (!speciesId || isWildPreviewSpeciesId(speciesId)) return;
    setProfilesStore((prev) => {
      const next = toggleFavoriteSpeciesInStore(prev, speciesId);
      if (next !== prev) saveExplorerProfilesStore(next);
      return next;
    });
  }, []);

  const handleBuildRoundComplete = useCallback(() => {
    updatePassport((prev) => recordBuildRoundCompleted(prev));
  }, [updatePassport]);

  const handleResetPassport = useCallback(() => {
    setProfilesStore((prev) => {
      const next = resetActiveProfileProgress(prev);
      saveExplorerProfilesStore(next);
      return next;
    });
    setBadgeToast(null);
  }, []);

  const handleSelectProfile = useCallback((profileId: string) => {
    stopSpeaking();
    setBadgeToast(null);
    setProfilesStore((prev) => {
      const next = setActiveProfile(prev, profileId);
      if (next !== prev) saveExplorerProfilesStore(next);
      return next;
    });
  }, []);

  const handleCreateProfile = useCallback(
    (options: { avatarId: ExplorerAvatarId; nickname: string }) => {
      const added = addExplorerProfile(profilesStore, options);
      if (!added.created) {
        return { ok: false, error: added.error };
      }
      saveExplorerProfilesStore(added.store);
      setProfilesStore(added.store);
      stopSpeaking();
      setBadgeToast(null);
      return { ok: true };
    },
    [profilesStore],
  );

  const handleUpdateActiveIdentity = useCallback(
    (updates: { avatarId?: ExplorerAvatarId; nickname?: string }) => {
      setProfilesStore((prev) => {
        const activeId = getActiveProfile(prev).id;
        const next = updateProfileIdentity(prev, activeId, updates);
        saveExplorerProfilesStore(next);
        return next;
      });
    },
    [],
  );

  const handleDeleteProfile = useCallback(
    (profileId: string) => {
      const del = deleteExplorerProfile(profilesStore, profileId);
      if (!del.deleted) {
        return { ok: false, error: del.error };
      }
      saveExplorerProfilesStore(del.store);
      setProfilesStore(del.store);
      stopSpeaking();
      setBadgeToast(null);
      return { ok: true };
    },
    [profilesStore],
  );

  const handleImportBackup = useCallback(
    (code: string, mode: 'new-profile' | 'merge-active') => {
      const imported = importProfileFromBackup(profilesStore, code, mode);
      if (!imported.ok) {
        return { ok: false, message: imported.error ?? 'Invalid transfer code.' };
      }
      saveExplorerProfilesStore(imported.store);
      setProfilesStore(imported.store);
      stopSpeaking();
      setBadgeToast(null);
      const name = imported.importedProfile?.nickname ?? 'Explorer';
      return {
        ok: true,
        message:
          mode === 'merge-active'
            ? `Merged stamps and favorites into ${name}.`
            : `Imported ${name} onto this device.`,
      };
    },
    [profilesStore],
  );

  const handleOpenSpeciesModal = useCallback(
    (species: SpeciesRecord) => {
      setActiveSpeciesModal(species);
      if (!isWildPreviewSpeciesId(species.id)) {
        updatePassport((prev) => recordDiscoveredSpecies(prev, species.id));
      }
    },
    [updatePassport],
  );

  const loadSpecies = useCallback(async () => {
    setLoadState('loading');
    setErrorMessage('');
    try {
      const fetchOptions: RequestInit | undefined = import.meta.env.DEV
        ? { cache: 'no-cache' }
        : undefined;
      const [speciesResponse, catalogResponse] = await Promise.all([
        fetch('/species.json', fetchOptions),
        fetch('/stage-catalog.json', fetchOptions).catch(() => null),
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

  const exploreSpeciesList = useMemo(
    () => (wildPreview ? [...speciesList, wildPreview.species] : speciesList),
    [speciesList, wildPreview],
  );

  const classificationTreeRoot = useMemo(
    () => buildTaxonomyTree(exploreSpeciesList),
    [exploreSpeciesList],
  );
  const evolutionaryTreeRoot = useMemo(
    () => buildEvolutionaryTree(exploreSpeciesList),
    [exploreSpeciesList],
  );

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
    () => exploreSpeciesList.find((s) => s.id === firstAnimalId) ?? null,
    [exploreSpeciesList, firstAnimalId],
  );

  const handleToggleSound = useCallback(() => {
    updatePreferences({ soundEnabled: !soundEnabled });
  }, [soundEnabled, updatePreferences]);

  const handleToggleVoice = useCallback(() => {
    if (voiceEnabled) stopSpeaking();
    updatePreferences({ voiceEnabled: !voiceEnabled });
  }, [voiceEnabled, updatePreferences]);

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
      if (nextMode === 'evolution') {
        updatePassport((prev) => recordCommonAncestorsUsed(prev));
      }

      startTransition(() => {
        updatePreferences({ learningMode: nextMode });
        setActiveCladeNodeId(null);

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
      });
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
      updatePreferences,
    ],
  );

  const handleToggleExploreNode = useCallback(
    (nodeId: string) => {
      startTransition(() => {
        setExploreExpandedIds((prev) => getAutoExpandedIdsOnToggle(exploreTreeRoot, prev, nodeId));
      });
      if (learningMode === 'evolution') {
        const clicked = findNodeById(evolutionaryTreeRoot, nodeId);
        if (clicked && clicked.rank === 'clade') {
          setActiveCladeNodeId(clicked.id);
        }
      }
    },
    [exploreTreeRoot, learningMode, evolutionaryTreeRoot],
  );

  const handleExpandAllExplore = useCallback(() => {
    startTransition(() => {
      setExploreExpandedIds(getAllExpandableNodeIds(exploreTreeRoot));
    });
  }, [exploreTreeRoot]);

  const handleCollapseAllExplore = useCallback(() => {
    startTransition(() => {
      setExploreExpandedIds(new Set([ROOT_ID]));
      setActiveCladeNodeId(null);
    });
  }, []);

  const handleResetExplore = useCallback(() => {
    stopSpeaking();
    startTransition(() => {
      setExploreExpandedIds(getDefaultExpandedForMode(learningMode));
      setActiveCladeNodeId(null);
      setExploreZoom(getDefaultInitialZoom(typeof window !== 'undefined' ? window.innerWidth : 1280));
      setFirstAnimalId('');
      setSecondAnimalId('');
      setComparison(null);
      setShowFullComparisonTree(false);
      setActiveTraitLens('all');
      setTimeMachineMya(0);
      setTimeMachineOpen(false);
    });
  }, [getDefaultExpandedForMode, learningMode]);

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
        updatePreferences({ learningMode: modeOverride });
      }
      updatePassport((prev) => {
        let next =
          isWildPreviewSpeciesId(idA) || isWildPreviewSpeciesId(idB)
            ? prev
            : recordComparedPair(prev, idA, idB);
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
    [learningMode, evolutionaryTreeRoot, classificationTreeRoot, updatePassport, updatePreferences],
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
        updatePreferences({ learningMode: modeOverride });
      }
      updatePassport((prev) => {
        let next = isWildPreviewSpeciesId(speciesId)
          ? prev
          : recordDiscoveredSpecies(prev, speciesId);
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
    [learningMode, evolutionaryTreeRoot, classificationTreeRoot, updatePassport, updatePreferences],
  );

  const handlePreviewWildAnimal = useCallback(
    (species: SpeciesRecord, animal: DynamicAnimalRecord) => {
      stopSpeaking();
      const previewList = [...speciesList, species];
      const nextRoot =
        learningMode === 'evolution'
          ? buildEvolutionaryTree(previewList)
          : buildTaxonomyTree(previewList);
      const leafNode = findNodeById(nextRoot, `species:${species.id}`);

      setWildPreview({ species, animal });
      setActiveCladeNodeId(null);
      setActiveTraitLens('all');
      setTimeMachineMya(0);
      setTimeMachineOpen(false);
      setComparison(null);
      setShowFullComparisonTree(false);
      setFirstAnimalId(species.id);
      setSecondAnimalId('');
      if (leafNode) {
        setExploreExpandedIds(new Set(leafNode.pathIds));
      }
      navigate('/tree');
    },
    [speciesList, learningMode, navigate],
  );

  const handleClearWildPreview = useCallback(() => {
    stopSpeaking();
    setWildPreview(null);
    setActiveSpeciesModal((prev) => (prev && isWildPreviewSpeciesId(prev.id) ? null : prev));
    if (isWildPreviewSpeciesId(firstAnimalId) || isWildPreviewSpeciesId(secondAnimalId)) {
      setFirstAnimalId('');
      setSecondAnimalId('');
      setComparison(null);
      setShowFullComparisonTree(false);
    }
    const baseRoot =
      learningMode === 'evolution'
        ? buildEvolutionaryTree(speciesList)
        : buildTaxonomyTree(speciesList);
    setExploreExpandedIds(
      learningMode === 'evolution'
        ? getInitialEvolutionExpandedIds(baseRoot)
        : getDefaultExploreExpandedIds(baseRoot),
    );
  }, [firstAnimalId, secondAnimalId, learningMode, speciesList]);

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
      activeExplorerAvatar={activeProfile.avatarId}
      activeExplorerNickname={activeProfile.nickname}
      onOpenPassport={() => setPassportOpen(true)}
    >
      <ErrorBoundary>
        <Suspense fallback={<RouteLoadingFallback />}>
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
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onPreviewWildAnimal={handlePreviewWildAnimal}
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
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
            />
          }
        />

        <Route
          path="/tree"
          element={
            <TreeWorkspacePage
              speciesList={speciesList}
              exploreSpeciesList={exploreSpeciesList}
              wildPreview={wildPreview}
              onClearWildPreview={handleClearWildPreview}
              stageCatalog={stageCatalog}
              loadState={loadState}
              errorMessage={errorMessage}
              onRetry={loadSpecies}
              orientation={orientation}
              onOrientationChange={handleOrientationChange}
              animationSpeed={animationSpeed}
              onAnimationSpeedChange={handleAnimationSpeedChange}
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

        {/* Dev-Only Engineering Mastery Route (0 bytes in production builds) */}
        {DevTools && (
          <Route
            path="/engineering"
            element={
              <Suspense
                fallback={
                  <main className="flex-1 py-16 px-4 text-center text-sm text-[#4B6359]">
                    Loading Engineering Mastery…
                  </main>
                }
              >
                <DevTools.MasteryPage />
              </Suspense>
            }
          />
        )}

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
        </Suspense>
      </ErrorBoundary>

      {/* Quick Species Modal (lazy-loaded strictly when opened) */}
      {activeSpeciesModal && (
        <Suspense fallback={null}>
          <SpeciesModal
            species={activeSpeciesModal}
            compareFirstAnimal={compareFirstAnimal}
            isFavorite={favoriteIds.includes(activeSpeciesModal.id)}
            onToggleFavorite={handleToggleFavorite}
            wildAttributions={
              wildPreview && wildPreview.species.id === activeSpeciesModal.id
                ? wildPreview.animal.attributions
                : undefined
            }
            onClose={() => setActiveSpeciesModal(null)}
            onStartPath={handleStartPathFromModal}
            onFinishPath={handleFinishPathFromModal}
          />
        </Suspense>
      )}

      {/* Explorer Field Passport Modal (lazy-loaded strictly when opened) */}
      {passportOpen && (
        <Suspense fallback={null}>
          <FieldPassportModal
            open={passportOpen}
            progress={passportProgress}
            profiles={profilesStore.profiles}
            activeProfile={activeProfile}
            favoriteSpecies={favoriteSpecies}
            onClose={() => setPassportOpen(false)}
            onOpenSpecies={(species) => {
              setPassportOpen(false);
              handleOpenSpeciesModal(species);
            }}
            onToggleFavorite={handleToggleFavorite}
            onSelectProfile={handleSelectProfile}
            onCreateProfile={handleCreateProfile}
            onUpdateActiveIdentity={handleUpdateActiveIdentity}
            onDeleteProfile={handleDeleteProfile}
            onResetPassport={handleResetPassport}
            onImportBackup={handleImportBackup}
          />
        </Suspense>
      )}

      {/* Subtle Badge Unlock Toast */}
      {badgeToast && (
        <div
          role="status"
          aria-live="polite"
          data-testid="badge-unlock-toast"
          className="fixed bottom-[76px] lg:bottom-4 left-3 right-3 sm:left-auto sm:right-4 z-[55] sm:max-w-sm rounded-2xl bg-[#14532D] text-white border border-[#22C55E]/40 shadow-xl px-4 py-3 flex items-center gap-3 animate-branch-in"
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
      {DevTools && (
        <Suspense fallback={null}>
          <DevTools.Drawer speciesCount={speciesList.length} />
        </Suspense>
      )}
    </SiteLayout>
  );
}
