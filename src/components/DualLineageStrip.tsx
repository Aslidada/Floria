import { useMemo } from 'react';
import { ChevronRight, GitBranch, Layers } from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import { getDualLineageSummary } from '../utils/evolutionTree';

interface DualLineageStripProps {
  species: SpeciesRecord;
  /** 'compact' sits cleanly inside banners/drawers; 'modal' renders slightly larger pills for animal cards */
  variant?: 'compact' | 'modal';
  /** Optional class tint highlight for compact inline usage */
  accentLabel?: string;
}

/**
 * Option #4 Dual-Row ID Strip: shows BOTH an animal's formal School Classification (7+)
 * and its Evolutionary Common Ancestors story (9+) side by side in two clean rows.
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

  const isCompact = variant === 'compact';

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
            return (
              <li key={step.key} className="inline-flex items-center gap-1">
                <span
                  title={`${step.rankLabel}: ${step.label}${step.commonName ? ` (${step.commonName})` : ''}`}
                  className={`inline-flex items-center gap-1 rounded-lg border bg-white border-slate-200/90 text-slate-800 leading-tight ${
                    isCompact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
                  }`}
                >
                  <span className="text-[10px] font-medium text-slate-400">
                    {step.rankLabel}
                  </span>
                  <span className={`font-semibold ${step.italic ? 'italic font-display' : ''}`}>
                    {primaryText}
                  </span>
                </span>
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
            return (
              <li key={step.key} className="inline-flex items-center gap-1">
                <span
                  title={`${step.rankLabel}: ${step.label}${step.commonName ? ` (${step.commonName})` : ''}`}
                  className={`inline-flex items-center gap-1 rounded-lg border leading-tight ${
                    step.isClade
                      ? 'bg-[#EEF9F2] border-[#B6DEC6] text-[#14532D]'
                      : 'bg-white border-slate-200/90 text-slate-800'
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
                </span>
                {idx < evolutionarySteps.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-[#9CC7AE] shrink-0" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
