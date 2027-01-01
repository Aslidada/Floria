import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Shuffle,
  RotateCcw,
  ChevronsUpDown,
  Sparkles,
  BookOpen,
  PartyPopper,
  Info,
  CheckCircle2,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import type { SpeciesRecord, TreeNode } from '../types/species';
import {
  buildTaxonomyTree,
  evaluateBuildPlacement,
  getAllExpandableNodeIds,
  pickBuildRound,
  ROOT_ID,
} from '../utils/taxonomy';
import type { AnimationSpeed } from '../utils/taxonomy';
import type { StageCatalogMap } from '../utils/stageCatalog';
import { getMysteryClueForAnimal } from '../utils/traitExplorer';
import { getDefaultInitialZoom } from '../utils/touchZoom';
import {
  isSpeechSupported,
  playBranchSuccessChime,
  playGentleNudgeChime,
  speakText,
  stopSpeaking,
} from '../utils/soundAndSpeech';
import { SpeciesPortrait } from './SpeciesPortrait';
import { TreeCanvas } from './TreeCanvas';
import type { TreeOrientation } from './TreeCanvas';

interface BuildViewProps {
  allSpecies: SpeciesRecord[];
  stageCatalog: StageCatalogMap;
  orientation: TreeOrientation;
  onOrientationChange: (next: TreeOrientation) => void;
  animationSpeed: AnimationSpeed;
  onAnimationSpeedChange: (speed: AnimationSpeed) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onOpenSpecies: (species: SpeciesRecord) => void;
  onStampSpecies?: (speciesId: string) => void;
  onRoundComplete?: () => void;
}

interface WhyItFitsState {
  animal: SpeciesRecord;
  breadcrumbs: string[];
  firstClueSentence: string;
}

export function BuildView({
  allSpecies,
  stageCatalog,
  orientation,
  onOrientationChange,
  animationSpeed,
  onAnimationSpeedChange,
  soundEnabled,
  onToggleSound,
  voiceEnabled,
  onToggleVoice,
  onOpenSpecies,
  onStampSpecies,
  onRoundComplete,
}: BuildViewProps) {
  const [isDealing, setIsDealing] = useState(true);
  const [roundSpecies, setRoundSpecies] = useState<SpeciesRecord[]>([]);
  const [trayOrder, setTrayOrder] = useState<SpeciesRecord[]>([]);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [zoom, setZoom] = useState(() =>
    getDefaultInitialZoom(typeof window !== 'undefined' ? window.innerWidth : 1280),
  );
  const [isTouchDevice, setIsTouchDevice] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false,
  );
  const [buildAnimTrigger] = useState(0);

  // Maps leaf slot nodeId -> placed SpeciesRecord
  const [placedBySlotId, setPlacedBySlotId] = useState<Record<string, SpeciesRecord>>({});
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string | null>(null);
  const [peekAnimalId, setPeekAnimalId] = useState<string | null>(null);
  const [justPlacedSlotId, setJustPlacedSlotId] = useState<string | null>(null);
  const [glowNodeIds, setGlowNodeIds] = useState<Set<string>>(new Set());
  const [whyItFits, setWhyItFits] = useState<WhyItFitsState | null>(null);
  const [gentleHint, setGentleHint] = useState<string | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => setIsTouchDevice(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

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

  const miniTree = useMemo(
    () => buildTaxonomyTree(roundSpecies, { includeGenus: false }),
    [roundSpecies],
  );
  const allExpandableIds = useMemo(() => getAllExpandableNodeIds(miniTree), [miniTree]);
  const isAllExpanded = allExpandableIds.size > 0 && expandedIds.size >= allExpandableIds.size;

  const dealFreshRound = useCallback(() => {
    setIsDealing(true);
    const deal = pickBuildRound(allSpecies);
    const nextTree = buildTaxonomyTree(deal.roundSpecies, { includeGenus: false });
    setRoundSpecies(deal.roundSpecies);
    setTrayOrder(deal.trayOrder);
    setExpandedIds(getAllExpandableNodeIds(nextTree));
    setPlacedBySlotId({});
    setSelectedSpeciesId(null);
    setPeekAnimalId(null);
    setJustPlacedSlotId(null);
    setGlowNodeIds(new Set());
    setWhyItFits(null);
    setGentleHint(null);
    stopSpeaking();
    setZoom(getDefaultInitialZoom(typeof window !== 'undefined' ? window.innerWidth : 1280));
    setIsDealing(false);
  }, [allSpecies]);

  // Perform the first random pick strictly after mount (shows skeleton first, avoids hydration mismatch)
  useEffect(() => {
    if (allSpecies.length === 0) {
      setIsDealing(false);
      return;
    }
    const timer = window.setTimeout(() => {
      dealFreshRound();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [allSpecies, dealFreshRound]);

  // Clear sparkle burst flag after animation settles
  useEffect(() => {
    if (!justPlacedSlotId) return;
    const timer = window.setTimeout(() => {
      setJustPlacedSlotId(null);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [justPlacedSlotId]);

  const placedSpeciesIds = useMemo(
    () => new Set(Object.values(placedBySlotId).map((s) => s.id)),
    [placedBySlotId],
  );

  const remainingTrayCards = useMemo(
    () => trayOrder.filter((s) => !placedSpeciesIds.has(s.id)),
    [trayOrder, placedSpeciesIds],
  );

  const placedCount = placedSpeciesIds.size;
  const totalInRound = roundSpecies.length;
  const isRoundComplete = !isDealing && totalInRound > 0 && placedCount === totalInRound;

  const handleToggleNode = (nodeId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const handleExpandAll = () => {
    setExpandedIds(new Set(allExpandableIds));
  };

  const handleCollapseAll = () => {
    setExpandedIds(new Set([ROOT_ID]));
  };

  const handleResetTree = () => {
    stopSpeaking();
    setPlacedBySlotId({});
    setSelectedSpeciesId(null);
    setPeekAnimalId(null);
    setJustPlacedSlotId(null);
    setGlowNodeIds(new Set());
    setWhyItFits(null);
    setGentleHint(null);
    setExpandedIds(new Set(allExpandableIds));
    setZoom(getDefaultInitialZoom(typeof window !== 'undefined' ? window.innerWidth : 1280));
  };

  const handleAttemptSlotPlace = (
    slotId: string,
    familyNode: TreeNode,
    droppedSpeciesId?: string,
  ) => {
    if (placedBySlotId[slotId]) return;

    const candidateId = droppedSpeciesId ?? selectedSpeciesId;
    if (!candidateId) {
      setGentleHint('Choose an animal card below first, then tap an open branch.');
      setWhyItFits(null);
      return;
    }

    const animal = roundSpecies.find((s) => s.id === candidateId);
    if (!animal || placedSpeciesIds.has(animal.id)) {
      return;
    }

    const evaluation = evaluateBuildPlacement(animal, familyNode);

    if (evaluation.isCorrect) {
      setPlacedBySlotId((prev) => ({ ...prev, [slotId]: animal }));
      onStampSpecies?.(animal.id);
      if (totalInRound > 0 && placedCount + 1 === totalInRound) {
        onRoundComplete?.();
      }
      setJustPlacedSlotId(slotId);
      setSelectedSpeciesId(null);
      setPeekAnimalId((prev) => (prev === animal.id ? null : prev));
      setGentleHint(null);
      setWhyItFits({
        animal,
        breadcrumbs: evaluation.pathBreadcrumbs ?? [],
        firstClueSentence: evaluation.firstClueSentence ?? '',
      });
      setGlowNodeIds(new Set([...(evaluation.glowNodeIds ?? []), slotId]));
      if (soundEnabled) {
        playBranchSuccessChime();
      }
      if (voiceEnabled) {
        speakText(`${animal.name} fits right here! ${evaluation.firstClueSentence ?? ''}`);
      }
    } else {
      setGentleHint(evaluation.message);
      setWhyItFits(null);
      if (soundEnabled) {
        playGentleNudgeChime();
      }
      if (voiceEnabled) {
        speakText(evaluation.message);
      }
    }
  };

  const selectedAnimal = useMemo(
    () => remainingTrayCards.find((c) => c.id === selectedSpeciesId) ?? null,
    [remainingTrayCards, selectedSpeciesId],
  );

  const peekAnimal = useMemo(
    () => remainingTrayCards.find((c) => c.id === peekAnimalId) ?? null,
    [remainingTrayCards, peekAnimalId],
  );

  const speechAvailable = isSpeechSupported();

  if (isDealing) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Dealing a fresh branch round">
        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex items-center justify-between gap-3">
          <div className="h-6 w-40 rounded-lg bg-slate-200/80 animate-pulse" />
          <div className="flex items-center gap-2">
            <div className="h-10 w-28 rounded-xl bg-slate-200/80 animate-pulse" />
            <div className="h-10 w-36 rounded-xl bg-teal-100/80 animate-pulse" />
          </div>
        </div>
        <div className="rounded-3xl bg-white border border-slate-200 p-8 min-h-[360px] flex items-center gap-6 overflow-hidden">
          <div className="w-[160px] h-[68px] rounded-2xl bg-teal-100/80 animate-pulse shrink-0" />
          <div className="space-y-3">
            <div className="w-[160px] h-[68px] rounded-2xl bg-amber-100/70 animate-pulse" />
            <div className="w-[160px] h-[68px] rounded-2xl bg-sky-100/70 animate-pulse" />
            <div className="w-[160px] h-[68px] rounded-2xl bg-emerald-100/70 animate-pulse" />
          </div>
          <div className="space-y-3 hidden sm:block">
            <div className="w-[208px] h-[68px] rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 animate-pulse" />
            <div className="w-[208px] h-[68px] rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 animate-pulse" />
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 flex gap-3 overflow-hidden">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="w-[128px] h-[148px] rounded-2xl bg-slate-100 animate-pulse shrink-0"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="build-workspace"
      data-fullscreen={isFullScreen ? 'true' : 'false'}
      className={
        isFullScreen
          ? 'fixed inset-0 z-[45] h-[100dvh] bg-[#FCFBF6] flex flex-col overflow-hidden pb-[env(safe-area-inset-bottom)]'
          : 'space-y-2.5 sm:space-y-4 pb-2 sm:pb-4'
      }
    >
      {/* Compact Build Controls Bar (1 clean row on mobile, full description on md+) */}
      <section
        aria-label="Build controls"
        className={
          isFullScreen
            ? 'bg-[#FCFBF6] border-b border-slate-200 px-2.5 sm:px-4 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0'
            : 'rounded-2xl bg-white border border-slate-200/90 px-3 py-2 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-2 sm:gap-3'
        }
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            data-testid="build-progress-badge"
            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 h-9 sm:h-10 rounded-xl bg-teal-50 border border-teal-200/90 text-teal-900 text-xs sm:text-sm font-semibold tabular-nums whitespace-nowrap shrink-0"
          >
            <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
            <span>
              {placedCount}/{totalInRound}
              <span className="hidden sm:inline"> placed</span>
            </span>
          </div>
          <p className="hidden md:block text-sm text-slate-600">
            {isTouchDevice
              ? 'Tap an animal card below, then tap its matching glowing Family branch.'
              : 'Drag an animal card onto its matching Family branch, or tap a card and tap an open slot.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={isAllExpanded ? handleCollapseAll : handleExpandAll}
            aria-label={isAllExpanded ? 'Collapse all branches' : 'Expand all branches'}
            title={isAllExpanded ? 'Collapse all' : 'Expand all'}
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-xl border border-slate-200 bg-slate-50/80 text-slate-800 text-xs sm:text-sm font-medium hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronsUpDown className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{isAllExpanded ? 'Collapse all' : 'Expand all'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetTree}
            aria-label="Reset tree"
            title="Reset tree"
            className="inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs sm:text-sm font-medium hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Reset tree</span>
          </button>

          <button
            type="button"
            onClick={dealFreshRound}
            className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 h-10 sm:h-11 rounded-xl bg-teal-700 text-white text-xs sm:text-sm font-semibold hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shuffle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">New round</span>
            <span className="hidden sm:inline">New random round</span>
          </button>
        </div>
      </section>

      {/* Completion celebration panel */}
      {isRoundComplete && (
        <section
          role="status"
          aria-live="polite"
          className={`rounded-3xl bg-gradient-to-r from-teal-50 via-emerald-50/80 to-amber-50/80 border border-teal-200 p-5 sm:p-6 shadow-xs animate-slot-pop shrink-0 ${
            isFullScreen ? 'mx-3 mt-2' : ''
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                <PartyPopper className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-teal-950">
                  The whole branch is built!
                </h2>
                <p className="text-sm sm:text-[15px] text-slate-700 mt-1">
                  Every animal found its family home on the tree. Tap any placed animal to read its full card, or deal a brand-new set of 10!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={dealFreshRound}
              className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-4 h-4" aria-hidden="true" />
              <span>New random round</span>
            </button>
          </div>
        </section>
      )}

      {/* Gentle Hint OR "Why it fits here" Panel */}
      {gentleHint && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl bg-amber-50/95 border border-amber-200 px-4 py-3 flex items-center justify-between gap-3 text-amber-950 animate-branch-in shrink-0 ${
            isFullScreen ? 'mx-3 mt-2' : ''
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm sm:text-[15px] leading-relaxed">{gentleHint}</p>
          </div>
          {speechAvailable && (
            <button
              type="button"
              onClick={() => speakText(gentleHint)}
              aria-label="Read hint aloud"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/90 border border-amber-200 text-amber-800 hover:bg-amber-100/70 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {whyItFits && (
        <section
          role="status"
          aria-live="polite"
          aria-label="Why it fits here"
          className={`rounded-2xl bg-gradient-to-r from-teal-50/95 to-emerald-50/70 border border-teal-200 px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-branch-in shrink-0 ${
            isFullScreen ? 'mx-3 mt-2' : ''
          }`}
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-teal-900 font-semibold text-sm">
              <Sparkles className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
              <span>Why {whyItFits.animal.name} fits here</span>
            </div>
            <p className="text-xs font-medium text-teal-800">
              {whyItFits.breadcrumbs.join(' › ')}
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {whyItFits.firstClueSentence}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {speechAvailable && (
              <button
                type="button"
                onClick={() =>
                  speakText(
                    `Why ${whyItFits.animal.name} fits here. ${whyItFits.firstClueSentence}`,
                  )
                }
                aria-label="Read why it fits aloud"
                className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-white border border-teal-200 text-teal-800 hover:bg-teal-50 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenSpecies(whyItFits.animal)}
              className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-xl bg-white border border-teal-300 text-teal-900 text-sm font-semibold hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-teal-700" aria-hidden="true" />
              <span>Read full card</span>
            </button>
          </div>
        </section>
      )}

      {/* Mini-tree canvas */}
      <TreeCanvas
        root={miniTree}
        mode="build"
        embedded={isFullScreen}
        isFullScreen={isFullScreen}
        onToggleFullScreen={() => setIsFullScreen((prev) => !prev)}
        stageCatalog={stageCatalog}
        orientation={orientation}
        onOrientationChange={onOrientationChange}
        expandedIds={expandedIds}
        onToggleNode={handleToggleNode}
        zoom={zoom}
        onZoomChange={setZoom}
        animationSpeed={animationSpeed}
        onAnimationSpeedChange={onAnimationSpeedChange}
        animateTrigger={buildAnimTrigger}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        voiceEnabled={voiceEnabled}
        onToggleVoice={onToggleVoice}
        onSelectSpecies={onOpenSpecies}
        placedBySlotId={placedBySlotId}
        justPlacedSlotId={justPlacedSlotId}
        glowNodeIds={glowNodeIds}
        selectedTraySpeciesId={selectedSpeciesId}
        onAttemptSlotPlace={handleAttemptSlotPlace}
        canvasHint={
          selectedAnimal
            ? `Picked ${selectedAnimal.name} — tap an Open branch slot to place it`
            : isTouchDevice
              ? 'Tap an animal below, then tap its matching Open branch'
              : 'Drag or tap a card below, then place it on an Open branch slot'
        }
      />

      {/* Sticky Bottom Animal Card Tray (clears mobile bottom tab bar cleanly) */}
      {remainingTrayCards.length > 0 && (
        <section
          aria-label="Animal cards tray"
          className={
            isFullScreen
              ? 'shrink-0 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 sm:px-4 sm:py-2.5 space-y-2'
              : 'sticky bottom-[68px] lg:bottom-2 z-20 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/95 shadow-lg px-3 py-2 sm:px-3.5 sm:py-2.5 space-y-1.5 sm:space-y-2'
          }
        >
          {/* Optional Mystery Clue Peek banner (guaranteed taxonomy-free!) */}
          {peekAnimal && (
            <div
              role="status"
              aria-live="polite"
              data-testid="mystery-clue-bar"
              className="rounded-xl bg-teal-50/85 border border-teal-200/80 px-3 py-2 flex items-center justify-between gap-2.5 animate-branch-in"
            >
              <div className="min-w-0 text-xs sm:text-[13px] text-slate-800 leading-snug">
                <span className="font-semibold text-teal-900">
                  Mystery clue · {peekAnimal.name}:
                </span>{' '}
                <span>{getMysteryClueForAnimal(peekAnimal)}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {speechAvailable && (
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `Clue for ${peekAnimal.name}: ${getMysteryClueForAnimal(peekAnimal)}`,
                      )
                    }
                    aria-label={`Read clue for ${peekAnimal.name} aloud`}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-teal-800 hover:bg-teal-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPeekAnimalId(null)}
                  aria-label="Close mystery clue"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-white/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 shrink-0">
              Animals ({remainingTrayCards.length})
            </span>
            {selectedAnimal ? (
              <span className="text-xs font-semibold text-teal-800 truncate">
                Tap an Open branch for <strong>{selectedAnimal.name}</strong>
              </span>
            ) : (
              <span className="text-xs text-slate-500 truncate">
                {isTouchDevice ? (
                  'Tap a card, then tap an open slot'
                ) : (
                  <>
                    <span className="sm:hidden">Tap a card, then tap an open slot</span>
                    <span className="hidden sm:inline">
                      Drag or tap a card · Magnifier for clue
                    </span>
                  </>
                )}
              </span>
            )}
          </div>

          <div
            className="flex flex-row gap-2 overflow-x-auto no-scrollbar snap-x pb-0.5 pt-0.5"
            data-testid="animal-card-tray"
          >
            {remainingTrayCards.map((animal) => {
              const isSelected = selectedSpeciesId === animal.id;
              const isPeeking = peekAnimalId === animal.id;
              return (
                <div key={animal.id} className="relative w-[124px] sm:w-[132px] shrink-0 snap-start">
                  <button
                    type="button"
                    draggable={!isTouchDevice}
                    aria-pressed={isSelected}
                    data-testid={`tray-card-${animal.id}`}
                    onClick={() => {
                      setSelectedSpeciesId((prev) => (prev === animal.id ? null : animal.id));
                      setGentleHint(null);
                    }}
                    onDragStart={(e) => {
                      if (isTouchDevice) return;
                      e.dataTransfer.setData('text/plain', animal.id);
                      e.dataTransfer.effectAllowed = 'move';
                      setSelectedSpeciesId(animal.id);
                    }}
                    className={`w-full rounded-2xl border p-1.5 sm:p-2 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${
                      isTouchDevice ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
                    } ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/90 ring-2 ring-teal-500/35 -translate-y-0.5 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <SpeciesPortrait species={animal} size="md" className="h-[52px] sm:h-[66px] mb-1.5" />
                    <span className="block text-xs font-semibold text-slate-900 leading-snug truncate">
                      {animal.name}
                    </span>
                    <span className="block text-[11px] text-slate-600 leading-tight mt-0.5 line-clamp-1 sm:line-clamp-2">
                      {animal.habitat}
                    </span>
                  </button>

                  {/* Mystery Clue Peek button (never selects or places the card) */}
                  <button
                    type="button"
                    aria-pressed={isPeeking}
                    aria-label={`Peek mystery clue for ${animal.name}`}
                    title="Peek mystery clue"
                    data-testid={`peek-clue-${animal.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPeekAnimalId((prev) => (prev === animal.id ? null : animal.id));
                    }}
                    className={`absolute top-2 right-2 z-10 inline-flex items-center justify-center w-8 h-8 rounded-full border shadow-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                      isPeeking
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'bg-white/95 border-slate-200/90 text-slate-600 hover:bg-teal-50 hover:text-teal-800 hover:border-teal-300'
                    }`}
                  >
                    <Search className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
