import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, GitBranch, Info, Layers, X } from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import {
  getDualLineageSummary,
  getLineageBadgeExplanation,
} from '../utils/evolutionTree';
import type { LineageBadge } from '../utils/evolutionTree';

interface DualLineageStripProps {
  species: SpeciesRecord;
  /** 'compact' sits cleanly inside banners/drawers; 'modal' renders slightly larger pills for animal cards */
  variant?: 'compact' | 'modal';
  /** Optional class tint highlight for compact inline usage */
  accentLabel?: string;
}

/**
 * Option #4 Dual-Row ID Strip with Interactive Badge Explainers:
 * shows BOTH an animal's formal School Classification (7+) and its Evolutionary
 * Common Ancestors story (9+) side by side, and lets kids tap any badge for a
 * crisp 2-sentence scientific explanation right in place.
 */
export function DualLineageStrip({
  species,
  variant = 'compact',
  accentLabel,
}: DualLineageStripProps) {
  const { classificationSteps, evolutionarySteps } = useMemo(
    () => getDualLineageSummary(species),
    [species],
  );
  const [selectedBadgeKey, setSelectedBadgeKey] = useState<string | null>(null);

  // Reset open explainer cleanly when switching to a different animal
  useEffect(() => {
    setSelectedBadgeKey(null);
  }, [species.id]);

  const selectedBadge: LineageBadge | null = useMemo(() => {
    if (!selectedBadgeKey) return null;
    return (
      classificationSteps.find((s) => s.key === selectedBadgeKey) ??
      evolutionarySteps.find((s) => s.key === selectedBadgeKey) ??
      null
    );
  }, [selectedBadgeKey, classificationSteps, evolutionarySteps]);

  const selectedExplanation = useMemo(
    () => (selectedBadge ? getLineageBadgeExplanation(selectedBadge) : null),
    [selectedBadge],
  );

  const isCompact = variant === 'compact';

  const handleToggleBadge = (key: string) => {
    setSelectedBadgeKey((prev) => (prev === key ? null : key));
  };

  return (
    <div
      data-testid={`dual-lineage-strip-${species.id}`}
      className={isCompact ? 'space-y-1.5' : 'space-y-2.5'}
    >
      {accentLabel && (
        <p className="text-xs font-semibold text-slate-800">{accentLabel}</p>
      )}

      {/* Row 1: Formal School Classification (7+) */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-1 font-semibold text-slate-600 shrink-0 ${
            isCompact ? 'text-[11px] min-w-[122px]' : 'text-xs min-w-[132px]'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
          <span>Classification (7+):</span>
        </span>

        <ol className="flex flex-wrap items-center gap-1">
          {classificationSteps.map((step, idx) => {
            const primaryText =
              step.rank === 'genus'
                ? step.label
                : step.commonName ?? step.label;
            const isSelected = selectedBadgeKey === step.key;
            return (
              <li key={step.key} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  data-badge-key={step.key}
                  aria-expanded={isSelected}
                  title={`Tap to learn about ${step.rankLabel}: ${step.label}`}
                  onClick={() => handleToggleBadge(step.key)}
                  className={`inline-flex items-center gap-1 rounded-lg border leading-tight transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    isSelected
                      ? 'bg-teal-50 border-teal-500 text-teal-950 ring-1 ring-teal-400/50'
                      : 'bg-white border-slate-200/90 text-slate-800 hover:border-teal-300 hover:bg-teal-50/40'
                  } ${isCompact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'}`}
                >
                  <span className="text-[10px] font-medium text-slate-400">
                    {step.rankLabel}
                  </span>
                  <span className={`font-semibold ${step.italic ? 'italic font-display' : ''}`}>
                    {primaryText}
                  </span>
                </button>
                {idx < classificationSteps.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-slate-300 shrink-0" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Row 2: Evolutionary Story / Common Ancestors (9+) */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-1 font-semibold text-[#15803D] shrink-0 ${
            isCompact ? 'text-[11px] min-w-[122px]' : 'text-xs min-w-[132px]'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
          <span>Ancestors (9+):</span>
        </span>

        <ol className="flex flex-wrap items-center gap-1">
          {evolutionarySteps.map((step, idx) => {
            const primaryText = step.commonName ?? step.label;
            const isSelected = selectedBadgeKey === step.key;
            return (
              <li key={step.key} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  data-badge-key={step.key}
                  aria-expanded={isSelected}
                  title={`Tap to learn about ${step.rankLabel}: ${step.label}`}
                  onClick={() => handleToggleBadge(step.key)}
                  className={`inline-flex items-center gap-1 rounded-lg border leading-tight transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                    isSelected
                      ? 'bg-[#DCFCE7] border-[#15803D] text-[#14532D] ring-1 ring-[#16A34A]/40'
                      : step.isClade
                        ? 'bg-[#EEF9F2] border-[#B6DEC6] text-[#14532D] hover:border-[#6EC292] hover:bg-[#E2F6EA]'
                        : 'bg-white border-slate-200/90 text-slate-800 hover:border-teal-300 hover:bg-teal-50/40'
                  } ${isCompact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'}`}
                >
                  <span className="font-semibold">{primaryText}</span>
                  {step.isClade &&
                    step.commonName &&
                    step.commonName.toLowerCase() !== step.label.toLowerCase() && (
                      <span className="text-[10px] opacity-70 hidden sm:inline">
                        {step.label}
                      </span>
                    )}
                </button>
                {idx < evolutionarySteps.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-[#9CC7AE] shrink-0" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Inline Interactive Badge Explainer Panel */}
      {selectedBadge && selectedExplanation ? (
        <div
          role="region"
          aria-live="polite"
          data-testid="badge-explainer"
          className={`rounded-xl border px-3 py-2 flex items-start justify-between gap-2.5 animate-branch-in ${
            selectedBadge.isClade
              ? 'bg-[#F0FAF4] border-[#B6DEC6] text-[#14532D]'
              : 'bg-slate-50 border-slate-200 text-slate-800'
          }`}
        >
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <Info
                className={`w-3.5 h-3.5 shrink-0 ${
                  selectedBadge.isClade ? 'text-[#15803D]' : 'text-teal-700'
                }`}
                aria-hidden="true"
              />
              <span className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                {selectedExplanation.categoryLabel}
              </span>
              <span className="font-semibold">{selectedExplanation.title}</span>
              {selectedExplanation.title.toLowerCase() !==
                selectedExplanation.scientificName.toLowerCase() && (
                <span className="italic opacity-75">
                  ({selectedExplanation.scientificName})
                </span>
              )}
              {selectedExplanation.realWorldScale && (
                <span className="text-[11px] font-medium opacity-80">
                  · {selectedExplanation.realWorldScale}
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed opacity-90">
              {selectedExplanation.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedBadgeKey(null)}
            aria-label="Close badge explanation"
            className="inline-flex items-center justify-center w-6 h-6 rounded-lg hover:bg-black/5 shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <p className="text-[11px] text-slate-400">
          Tap any badge above to learn what that group means.
        </p>
      )}
    </div>
  );
}
