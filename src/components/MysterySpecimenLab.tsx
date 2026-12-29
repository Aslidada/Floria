import { useEffect, useMemo, useState } from 'react';
import {
  Bone,
  CheckCircle2,
  Clock,
  Compass,
  Eye,
  GitFork,
  HelpCircle,
  Radar,
  RefreshCw,
  Ruler,
  ScanSearch,
  Sparkles,
} from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import {
  buildMysterySpecimenRound,
  evaluateMysteryGuess,
} from '../utils/discoveryLab';
import type { MysteryGuessFeedback, ScannerToolId } from '../utils/discoveryLab';
import { formatLatinName } from '../utils/taxonomy';
import { SpeciesPortrait } from './SpeciesPortrait';

interface MysterySpecimenLabProps {
  speciesList: SpeciesRecord[];
  onOpenSpecies: (species: SpeciesRecord) => void;
  onCompareOnTree: (firstId: string, secondId: string) => void;
}

const STORAGE_KEY = 'tol-identified-specimens-v1';

const SCANNER_TOOLS: Array<{
  id: ScannerToolId;
  label: string;
  shortPrompt: string;
  icon: typeof Bone;
}> = [
  {
    id: 'skeleton',
    label: 'Skeleton & Body Scan',
    shortPrompt: 'Check bones, body heat, and outer covering',
    icon: Bone,
  },
  {
    id: 'habitat',
    label: 'Size & Habitat Scan',
    shortPrompt: 'Measure against a 9-year-old and locate its home',
    icon: Ruler,
  },
  {
    id: 'superpower',
    label: 'Superpower Sense Scan',
    shortPrompt: 'Detect its standout evolutionary ability',
    icon: Radar,
  },
  {
    id: 'fossil',
    label: 'Fossil Clock & Field Note',
    shortPrompt: 'Check lineage age and field clue',
    icon: Clock,
  },
];

function loadIdentifiedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function MysterySpecimenLab({
  speciesList,
  onOpenSpecies,
  onCompareOnTree,
}: MysterySpecimenLabProps) {
  const [seed, setSeed] = useState(42);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [identifiedIds, setIdentifiedIds] = useState<string[]>(() => loadIdentifiedIds());
  const [scannedTools, setScannedTools] = useState<Set<ScannerToolId>>(() => new Set(['skeleton']));
  const [eliminatedIds, setEliminatedIds] = useState<Set<string>>(() => new Set());
  const [feedback, setFeedback] = useState<MysteryGuessFeedback | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(identifiedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [identifiedIds]);

  const round = useMemo(
    () => buildMysterySpecimenRound(speciesList, new Set(seenIds), seed),
    [speciesList, seenIds, seed],
  );

  if (!round) return null;

  const { target, candidates, clues, twistPartnerId } = round;
  const scannedCount = scannedTools.size;

  const handleToggleScan = (toolId: ScannerToolId) => {
    setScannedTools((prev) => {
      const next = new Set(prev);
      next.add(toolId);
      return next;
    });
  };

  const handleScanAll = () => {
    setScannedTools(new Set(['skeleton', 'habitat', 'superpower', 'fossil']));
  };

  const handleGuessCandidate = (candidate: SpeciesRecord) => {
    if (isRevealed) return;
    const result = evaluateMysteryGuess(target, candidate);
    setFeedback(result);
    if (result.isCorrect) {
      setIsRevealed(true);
      setScannedTools(new Set(['skeleton', 'habitat', 'superpower', 'fossil']));
      setIdentifiedIds((prev) => (prev.includes(target.id) ? prev : [...prev, target.id]));
    } else {
      setEliminatedIds((prev) => {
        const next = new Set(prev);
        next.add(candidate.id);
        return next;
      });
    }
  };

  const handleRevealNow = () => {
    setIsRevealed(true);
    setScannedTools(new Set(['skeleton', 'habitat', 'superpower', 'fossil']));
    setFeedback({
      isCorrect: true,
      headline: `Specimen revealed: ${target.name}`,
      detail: `Meet ${target.name} (${formatLatinName(target)})! Check out how its clues match its engineering.`,
    });
  };

  const handleNextSpecimen = () => {
    setSeenIds((prev) => (prev.length >= 24 ? [target.id] : [...prev, target.id]));
    setSeed((prev) => prev + 37);
    setScannedTools(new Set(['skeleton']));
    setEliminatedIds(new Set());
    setFeedback(null);
    setIsRevealed(false);
  };

  return (
    <div data-testid="mystery-specimen-lab" className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-5 items-start">
      {/* Left column: Specimen Field Case */}
      <aside className="rounded-2xl bg-gradient-to-b from-[#F4FAF7] via-white to-white border border-slate-200/90 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-semibold text-teal-900">
            <ScanSearch className="w-4 h-4 text-teal-700" aria-hidden="true" />
            <span>Field Case</span>
          </span>
          <span className="tabular-nums font-medium">
            {identifiedIds.length} identified
          </span>
        </div>

        {isRevealed ? (
          <div className="space-y-3 animate-branch-in">
            <SpeciesPortrait
              species={target}
              size="lg"
              className="w-full h-44 rounded-2xl border border-teal-200/80 shadow-xs"
            />
            <div>
              <h3 className="font-display text-2xl font-semibold text-slate-900 leading-tight">
                {target.name}
              </h3>
              <p className="font-display italic text-sm text-slate-600 mt-0.5">
                {formatLatinName(target)}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Phylum {target.phylum}
                <span aria-hidden="true" className="mx-1.5 text-slate-300">
                  ·
                </span>
                Class {target.class}
              </p>
            </div>

            <div className="rounded-xl bg-teal-50/75 border border-teal-200/70 p-3 text-xs text-slate-700 leading-relaxed">
              <strong className="text-teal-950 font-semibold block mb-0.5">
                Surprising Cousin
              </strong>
              {target.cousin}
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleNextSpecimen}
                data-testid="next-mystery-specimen"
                className="w-full inline-flex items-center justify-center gap-2 px-4 h-11 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Next mystery specimen</span>
              </button>

              <button
                type="button"
                onClick={() => onCompareOnTree(target.id, twistPartnerId)}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 h-10 rounded-xl border border-teal-300 bg-white text-teal-900 text-xs font-semibold hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-colors cursor-pointer"
              >
                <GitFork className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                <span>Compare cousin on the tree</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenSpecies(target)}
                className="w-full inline-flex items-center justify-center gap-2 px-3.5 h-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-semibold hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                <span>Open full animal card</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="h-44 rounded-2xl border-2 border-dashed border-teal-300/80 bg-gradient-to-br from-teal-50/70 via-white to-amber-50/50 flex flex-col items-center justify-center text-center p-4">
              <div className="w-16 h-16 rounded-2xl bg-teal-100/90 text-teal-800 flex items-center justify-center mb-2.5 shadow-2xs">
                <HelpCircle className="w-8 h-8" aria-hidden="true" />
              </div>
              <p className="font-display text-lg font-semibold text-slate-900">
                Unidentified Specimen
              </p>
              <p className="text-xs text-slate-600 mt-1 tabular-nums">
                {scannedCount} of 4 lab scans complete
              </p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Run the scientific scanners on the right to gather real biological clues—then deduce which animal is inside the case!
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {scannedCount < 4 && (
                <button
                  type="button"
                  onClick={handleScanAll}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 h-10 rounded-xl border border-teal-300 bg-teal-50/70 text-teal-900 text-xs font-semibold hover:bg-teal-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  <span>Run all scans</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRevealNow}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 h-10 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Reveal specimen</span>
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Right column: 4 Scientific Scanners + 4 Candidates */}
      <div className="space-y-5 min-w-0">
        {/* Scanner Panel */}
        <section
          aria-label="Scientific scanner tools"
          className="rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3.5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                1. Run Your Field Scanners
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Tap any scanner below to uncover how this mystery animal is built.
              </p>
            </div>
            <span className="text-xs font-medium text-teal-800 tabular-nums">
              {scannedCount}/4 unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SCANNER_TOOLS.map((tool) => {
              const Icon = tool.icon;
              const isScanned = scannedTools.has(tool.id);
              const clue = clues[tool.id];
              return (
                <button
                  key={tool.id}
                  type="button"
                  data-testid={`scanner-tool-${tool.id}`}
                  aria-expanded={isScanned}
                  onClick={() => handleToggleScan(tool.id)}
                  className={`rounded-2xl border p-3.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${
                    isScanned
                      ? 'bg-[#F5FAF7] border-teal-300/90 shadow-2xs'
                      : 'bg-slate-50/75 border-slate-200 hover:bg-teal-50/50 hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-teal-950">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                          isScanned ? 'bg-teal-700 text-white' : 'bg-white border border-slate-200 text-teal-700'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <span>{tool.label}</span>
                    </span>
                    <span className="text-[11px] font-semibold text-teal-700 shrink-0">
                      {isScanned ? 'Scanned' : 'Tap to scan'}
                    </span>
                  </div>

                  {isScanned ? (
                    <div className="space-y-1 animate-branch-in">
                      <p className="text-xs sm:text-[13px] font-semibold text-slate-900 leading-snug">
                        {clue.headline}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">{clue.detail}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 leading-relaxed">{tool.shortPrompt}</p>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Deduction Candidates */}
        <section
          aria-label="Identify the mystery specimen"
          className="rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-3.5"
        >
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              2. Identify the Specimen
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Compare your scanner readings against these four animals—every guess teaches a clue!
            </p>
          </div>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              data-testid="mystery-feedback"
              className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed animate-branch-in ${
                feedback.isCorrect
                  ? 'bg-teal-50/90 border-teal-300 text-teal-950'
                  : 'bg-amber-50/85 border-amber-300/80 text-amber-950'
              }`}
            >
              <strong className="font-semibold block">{feedback.headline}</strong>
              <span className="text-slate-700">{feedback.detail}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {candidates.map((candidate) => {
              const isEliminated = eliminatedIds.has(candidate.id);
              const isWinner = isRevealed && candidate.id === target.id;
              return (
                <button
                  key={candidate.id}
                  type="button"
                  data-testid={`mystery-candidate-${candidate.id}`}
                  disabled={isRevealed || isEliminated}
                  onClick={() => handleGuessCandidate(candidate)}
                  className={`flex items-center gap-3 p-3 min-h-[68px] rounded-2xl border text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${
                    isWinner
                      ? 'bg-teal-50 border-teal-600 ring-2 ring-teal-500/30 shadow-xs'
                      : isEliminated
                        ? 'bg-slate-50/60 border-slate-200 opacity-45 cursor-not-allowed'
                        : isRevealed
                          ? 'bg-white border-slate-200 opacity-60 cursor-default'
                          : 'bg-white border-slate-200 hover:border-teal-400 hover:bg-teal-50/40 hover:shadow-2xs cursor-pointer'
                  }`}
                >
                  <SpeciesPortrait species={candidate} size="sm" />
                  <div className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-900 truncate">
                      {candidate.name}
                    </span>
                    <span className="block text-xs text-slate-500 truncate mt-0.5">
                      {isEliminated ? (
                        'Ruled out by scan clues'
                      ) : (
                        <span className="font-display italic">{formatLatinName(candidate)}</span>
                      )}
                    </span>
                  </div>
                  {isWinner && (
                    <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
