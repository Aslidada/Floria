import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  GitFork,
  Sparkles,
} from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import {
  EVOLUTION_PLOT_TWISTS,
  resolvePlotTwist,
} from '../utils/discoveryLab';
import { formatLatinName } from '../utils/taxonomy';
import { SpeciesPortrait } from './SpeciesPortrait';

interface PlotTwistsLabProps {
  speciesList: SpeciesRecord[];
  onOpenSpecies: (species: SpeciesRecord) => void;
  onCompareOnTree: (firstId: string, secondId: string) => void;
}

const STORAGE_KEY = 'tol-twists-explored-v1';

function loadExploredTwists(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function PlotTwistsLab({
  speciesList,
  onOpenSpecies,
  onCompareOnTree,
}: PlotTwistsLabProps) {
  const speciesById = useMemo(
    () => new Map(speciesList.map((s) => [s.id, s])),
    [speciesList],
  );

  const resolvedTwists = useMemo(
    () =>
      EVOLUTION_PLOT_TWISTS.map((def) => resolvePlotTwist(def, speciesById)).filter(
        (item): item is NonNullable<typeof item> => Boolean(item),
      ),
    [speciesById],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);
  const [exploredIds, setExploredIds] = useState<string[]>(() => loadExploredTwists());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(exploredIds));
    } catch {
      // Ignore storage errors
    }
  }, [exploredIds]);

  const current = resolvedTwists[activeIndex];
  if (!current) return null;

  const { definition, target, optionA, optionB, closer, closerAgeMya, fartherAgeMya } = current;
  const isRevealed = pickedOptionId !== null;
  const guessedCloser = pickedOptionId === closer.id;

  const handleSelectTwist = (index: number) => {
    setActiveIndex(index);
    setPickedOptionId(null);
  };

  const handlePredict = (optionId: string) => {
    if (isRevealed) return;
    setPickedOptionId(optionId);
    setExploredIds((prev) =>
      prev.includes(definition.id) ? prev : [...prev, definition.id],
    );
  };

  const handlePrev = () => {
    handleSelectTwist((activeIndex - 1 + resolvedTwists.length) % resolvedTwists.length);
  };

  const handleNext = () => {
    handleSelectTwist((activeIndex + 1) % resolvedTwists.length);
  };

  const renderCandidateCard = (candidate: SpeciesRecord) => {
    const isCloser = candidate.id === closer.id;
    const isPicked = pickedOptionId === candidate.id;
    const ageMya = isCloser ? closerAgeMya : fartherAgeMya;
    const maxAge = Math.max(closerAgeMya, fartherAgeMya, 1);
    const barWidth = Math.max(18, Math.round((ageMya / maxAge) * 100));

    return (
      <button
        key={candidate.id}
        type="button"
        data-testid={`twist-option-${candidate.id}`}
        disabled={isRevealed}
        onClick={() => handlePredict(candidate.id)}
        className={`rounded-2xl border p-4 text-left transition-all flex flex-col justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${
          isRevealed
            ? isCloser
              ? 'bg-teal-50/90 border-teal-600 ring-2 ring-teal-500/30 shadow-xs'
              : 'bg-slate-50/70 border-slate-200 opacity-80'
            : 'bg-white border-slate-200 hover:border-teal-400 hover:bg-teal-50/35 hover:shadow-sm cursor-pointer'
        }`}
      >
        <div className="flex items-start gap-3.5">
          <div className="w-20 sm:w-24 shrink-0">
            <SpeciesPortrait species={candidate} size="md" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-lg font-semibold text-slate-900 leading-tight">
                {candidate.name}
              </h4>
              {isRevealed && isCloser && (
                <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
              )}
            </div>
            <p className="font-display italic text-xs text-slate-600 mt-0.5">
              {formatLatinName(candidate)}
            </p>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {candidate.class}
              <span aria-hidden="true" className="mx-1.5 text-slate-300">
                ·
              </span>
              {candidate.habitat}
            </p>
          </div>
        </div>

        {isRevealed ? (
          <div className="pt-2.5 border-t border-slate-200/80 space-y-1.5 animate-branch-in">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className={`font-semibold ${isCloser ? 'text-teal-900' : 'text-slate-600'}`}>
                {isCloser ? 'Closer cousin!' : 'More distant split'}
                {isPicked && ' (Your pick)'}
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                ~{ageMya} MYA
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200/80 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isCloser ? 'bg-teal-600' : 'bg-slate-400'
                }`}
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="pt-2 border-t border-slate-100 text-xs font-semibold text-teal-800 flex items-center justify-between">
            <span>Predict: closer cousin</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </div>
        )}
      </button>
    );
  };

  return (
    <div data-testid="plot-twists-lab" className="space-y-4">
      {/* Deck navigator */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Plot twist cards">
          {resolvedTwists.map((item, idx) => {
            const isActive = idx === activeIndex;
            const isExplored = exploredIds.includes(item.definition.id);
            return (
              <button
                key={item.definition.id}
                type="button"
                aria-pressed={isActive}
                data-testid={`twist-card-btn-${idx}`}
                onClick={() => handleSelectTwist(idx)}
                className={`px-2.5 min-h-[36px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                  isActive
                    ? 'bg-teal-700 border-teal-700 text-white shadow-2xs'
                    : isExplored
                      ? 'bg-teal-50/70 border-teal-200 text-teal-900 hover:bg-teal-100/70'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="tabular-nums mr-1">{idx + 1}.</span>
                <span>{item.definition.title}</span>
              </button>
            );
          })}
        </div>

        <span className="text-xs font-medium text-slate-600 tabular-nums whitespace-nowrap shrink-0">
          {exploredIds.length} of {resolvedTwists.length} uncovered
        </span>
      </div>

      {/* Active Plot Twist Card */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5">
        {/* Target Animal Spotlight */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-slate-100">
          <div className="w-24 sm:w-28 shrink-0">
            <SpeciesPortrait species={target} size="md" />
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-teal-800 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
              <span>
                Plot Twist {activeIndex + 1} of {resolvedTwists.length}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <button
                type="button"
                onClick={() => onOpenSpecies(target)}
                className="underline decoration-teal-300 hover:text-teal-950 cursor-pointer"
              >
                Inspect {target.name}
              </button>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 leading-snug">
              {definition.questionPrompt}
            </h3>
            <p className="text-xs text-slate-500">
              {target.name} ({formatLatinName(target)}) · {target.habitat}
            </p>
          </div>
        </div>

        {/* Two Candidate Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {renderCandidateCard(optionA)}
          {renderCandidateCard(optionB)}
        </div>

        {/* Plot Twist Reveal Banner */}
        {isRevealed && (
          <div
            role="status"
            aria-live="polite"
            data-testid="twist-reveal-banner"
            className="rounded-2xl bg-gradient-to-r from-teal-50/90 via-white to-amber-50/65 border border-teal-200/90 p-4 sm:p-5 space-y-3 animate-branch-in"
          >
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-teal-900">
              <Clock className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
              <span>
                {guessedCloser
                  ? 'Spot-on intuition!'
                  : 'Classic evolution plot twist!'}
              </span>
              <span aria-hidden="true" className="text-teal-300">
                ·
              </span>
              <span className="text-amber-900">Shared branch: {definition.cladeName}</span>
            </div>

            <div className="space-y-1">
              <h4 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
                {definition.revealHeadline}
              </h4>
              <p className="text-sm text-slate-700 leading-relaxed">
                {definition.revealStory}
              </p>
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                data-testid="twist-see-on-tree"
                onClick={() => onCompareOnTree(target.id, closer.id)}
                className="inline-flex items-center justify-center gap-2 px-4 h-11 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <GitFork className="w-4 h-4" aria-hidden="true" />
                <span>
                  See {target.name} &amp; {closer.name} on the tree
                </span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl border border-teal-300 bg-white text-teal-900 text-xs font-semibold hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
                >
                  <span>Next plot twist</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
