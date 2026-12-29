import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Clock,
  GitBranch,
  GitFork,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import {
  EVOLUTION_FORK_JOURNEYS,
  resolveForkJourneyState,
} from '../utils/discoveryLab';
import { getSpeciesEngineeringProfile } from '../utils/scienceEngine';
import { formatLatinName } from '../utils/taxonomy';
import { SpeciesPortrait } from './SpeciesPortrait';

interface EvolutionForkLabProps {
  speciesList: SpeciesRecord[];
  onOpenSpecies: (species: SpeciesRecord) => void;
  onCompareOnTree: (firstId: string, secondId: string) => void;
}

export function EvolutionForkLab({
  speciesList,
  onOpenSpecies,
  onCompareOnTree,
}: EvolutionForkLabProps) {
  const speciesById = useMemo(
    () => new Map(speciesList.map((s) => [s.id, s])),
    [speciesList],
  );

  const [journeyId, setJourneyId] = useState(EVOLUTION_FORK_JOURNEYS[0].id);
  const [chosenOptionIds, setChosenOptionIds] = useState<string[]>([]);

  const activeJourney = useMemo(
    () =>
      EVOLUTION_FORK_JOURNEYS.find((j) => j.id === journeyId) ??
      EVOLUTION_FORK_JOURNEYS[0],
    [journeyId],
  );

  const resolved = useMemo(
    () => resolveForkJourneyState(activeJourney, chosenOptionIds, speciesById),
    [activeJourney, chosenOptionIds, speciesById],
  );

  const handleSelectJourney = (nextId: string) => {
    setJourneyId(nextId);
    setChosenOptionIds([]);
  };

  const handleChooseOption = (optionId: string) => {
    setChosenOptionIds((prev) => [...prev, optionId]);
  };

  const handleRewindTo = (stepCount: number) => {
    setChosenOptionIds((prev) => prev.slice(0, stepCount));
  };

  return (
    <div data-testid="evolution-fork-lab" className="space-y-4">
      {/* 3 Journey Pickers */}
      <div
        role="group"
        aria-label="Evolutionary journeys"
        className="grid grid-cols-1 md:grid-cols-3 gap-3"
      >
        {EVOLUTION_FORK_JOURNEYS.map((journey) => {
          const isActive = journey.id === activeJourney.id;
          return (
            <button
              key={journey.id}
              type="button"
              aria-pressed={isActive}
              data-testid={`fork-journey-${journey.id}`}
              onClick={() => handleSelectJourney(journey.id)}
              className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${
                isActive
                  ? 'bg-teal-700 border-teal-700 text-white shadow-xs'
                  : 'bg-white border-slate-200/90 text-slate-800 hover:border-teal-300 hover:bg-teal-50/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-1">
                <span className="inline-flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">Start: {journey.startEra}</span>
                </span>
              </div>
              <span className="block font-display text-base font-semibold leading-snug">
                {journey.title}
              </span>
              <span
                className={`block text-xs mt-1 leading-relaxed ${
                  isActive ? 'text-teal-100' : 'text-slate-500'
                }`}
              >
                {journey.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Fork Workbench */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-5">
        {/* Interactive Rewindable Journey Trail */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <nav aria-label="Evolutionary fork trail" className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => handleRewindTo(0)}
              className={`px-2.5 h-8 rounded-lg font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                resolved.trail.length === 0
                  ? 'bg-teal-50 text-teal-900 border border-teal-200'
                  : 'bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-900'
              }`}
            >
              Start ({activeJourney.startEra})
            </button>

            {resolved.trail.map((entry, idx) => (
              <span key={entry.stepId} className="inline-flex items-center gap-1.5">
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => handleRewindTo(idx + 1)}
                  title="Jump back to this fork"
                  className="px-2.5 h-8 rounded-lg bg-teal-50/80 border border-teal-200/80 text-teal-950 font-semibold hover:bg-teal-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                >
                  {entry.chosenLabel}
                </button>
              </span>
            ))}
          </nav>

          {resolved.trail.length > 0 && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleRewindTo(resolved.trail.length - 1)}
                className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Rewind 1 fork</span>
              </button>
              <button
                type="button"
                onClick={() => handleRewindTo(0)}
                className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 text-xs font-semibold hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restart</span>
              </button>
            </div>
          )}
        </div>

        {/* Active Evolutionary Fork Step */}
        {resolved.currentStep && (
          <div className="space-y-4 animate-branch-in">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
                <Clock className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>{resolved.currentStep.eraLabel}</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
                {resolved.currentStep.prompt}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                {resolved.currentStep.challenge}
              </p>
            </div>

            <div
              className={`grid grid-cols-1 ${
                resolved.currentStep.options.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
              } gap-3.5`}
            >
              {resolved.currentStep.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  data-testid={`fork-option-${option.id}`}
                  onClick={() => handleChooseOption(option.id)}
                  className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-[#F7FBF9] p-4 text-left flex flex-col justify-between gap-3 hover:border-teal-400 hover:shadow-sm transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1"
                >
                  <div className="space-y-2">
                    <h4 className="font-display text-lg font-semibold text-slate-900 leading-snug">
                      {option.label}
                    </h4>
                    <p className="text-xs sm:text-[13px] font-medium text-teal-900 leading-snug">
                      {option.traitNote}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-700">Trade-off:</span>{' '}
                      {option.tradeOff}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 text-xs font-semibold text-teal-800 flex items-center justify-between">
                    <span>Evolve down this branch</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Real Modern Species Outcome */}
        {resolved.outcome && (
          <div data-testid="fork-outcome" className="space-y-5 animate-branch-in">
            <div className="rounded-2xl bg-gradient-to-r from-teal-50/90 via-white to-amber-50/60 border border-teal-200/85 p-4 sm:p-5 space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-900">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
                <span>Evolutionary Destination</span>
                <span aria-hidden="true" className="text-teal-300">
                  ·
                </span>
                <span className="text-teal-800">{resolved.outcome.eraSummary}</span>
              </div>
              <h3 className="font-display text-2xl font-semibold text-slate-900">
                {resolved.outcome.title}
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
                {resolved.outcome.scienceSummary}
              </p>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Real animals that evolved down your exact branch
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {resolved.outcome.species.map((animal) => {
                  const eng = getSpeciesEngineeringProfile(animal);
                  return (
                    <button
                      key={animal.id}
                      type="button"
                      onClick={() => onOpenSpecies(animal)}
                      className="rounded-2xl border border-slate-200 bg-white p-3.5 text-left hover:border-teal-400 hover:bg-teal-50/35 hover:shadow-xs transition-all space-y-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                    >
                      <div className="flex items-center gap-3">
                        <SpeciesPortrait species={animal} size="sm" />
                        <div className="min-w-0 flex-1">
                          <span className="block font-display text-base font-semibold text-slate-900 truncate">
                            {animal.name}
                          </span>
                          <span className="block font-display italic text-xs text-slate-500 truncate">
                            {formatLatinName(animal)}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        <strong className="text-slate-800 tabular-nums">{eng.sizeLabel}</strong>
                        <span aria-hidden="true" className="mx-1.5 text-slate-300">
                          ·
                        </span>
                        {eng.superpowerSense}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              {resolved.outcome.species.length >= 2 && (
                <button
                  type="button"
                  data-testid="fork-compare-on-tree"
                  onClick={() =>
                    onCompareOnTree(
                      resolved.outcome!.species[0].id,
                      resolved.outcome!.species[1].id,
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 px-4 h-11 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <GitFork className="w-4 h-4" aria-hidden="true" />
                  <span>
                    Compare {resolved.outcome.species[0].name} &amp;{' '}
                    {resolved.outcome.species[1].name} on the tree
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => handleRewindTo(Math.max(0, resolved.trail.length - 1))}
                className="inline-flex items-center justify-center gap-2 px-4 h-11 rounded-xl border border-teal-300 bg-white text-teal-900 text-sm font-semibold hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Undo2 className="w-4 h-4 text-teal-700" aria-hidden="true" />
                <span>Rewind &amp; test the other mutation</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
