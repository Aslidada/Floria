import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Clock, Ruler, Wrench } from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import {
  estimateDivergenceAge,
  getSpeciesEngineeringProfile,
} from '../utils/scienceEngine';
import { SpeciesPortrait } from './SpeciesPortrait';

interface EngineeringBlueprintCardProps {
  speciesA: SpeciesRecord;
  speciesB: SpeciesRecord;
  onOpenSpecies?: (species: SpeciesRecord) => void;
}

const NINE_YEAR_OLD_HEIGHT_M = 1.35;

/**
 * Smooth log-scale percentage mapper across [0.0005 m (tardigrade), 27 m (blue whale)]
 * so both tiny and colossal animals stay clearly visible and accurately ordered on the scale bar.
 */
function sizeToBarPercent(meters: number): number {
  const minLog = Math.log10(0.0005);
  const maxLog = Math.log10(30);
  const clamped = Math.max(0.0005, Math.min(30, meters));
  const ratio = (Math.log10(clamped) - minLog) / (maxLog - minLog);
  return Math.max(5, Math.min(100, Math.round(ratio * 100)));
}

export function EngineeringBlueprintCard({
  speciesA,
  speciesB,
  onOpenSpecies,
}: EngineeringBlueprintCardProps) {
  const [expanded, setExpanded] = useState(false);

  const divergence = useMemo(
    () => estimateDivergenceAge(speciesA, speciesB),
    [speciesA, speciesB],
  );
  const profileA = useMemo(() => getSpeciesEngineeringProfile(speciesA), [speciesA]);
  const profileB = useMemo(() => getSpeciesEngineeringProfile(speciesB), [speciesB]);

  const kidBarPct = sizeToBarPercent(NINE_YEAR_OLD_HEIGHT_M);
  const barAPct = sizeToBarPercent(profileA.lengthMeters);
  const barBPct = sizeToBarPercent(profileB.lengthMeters);

  const specRows: Array<{ label: string; valueA: string; valueB: string }> = [
    { label: 'Skeleton', valueA: profileA.skeleton, valueB: profileB.skeleton },
    { label: 'Body heat', valueA: profileA.thermal, valueB: profileB.thermal },
    { label: 'Covering', valueA: profileA.covering, valueB: profileB.covering },
    { label: 'Superpower sense', valueA: profileA.superpowerSense, valueB: profileB.superpowerSense },
  ];

  return (
    <div
      data-testid="engineering-blueprint-card"
      className="mt-2.5 pt-2.5 border-t border-teal-200/70 space-y-3"
    >
      {/* Deep-time shared ancestor header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-[13px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-teal-900">
              <Clock className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
              <span>Last shared ancestor:</span>
            </span>
            <strong className="font-semibold text-slate-900 tabular-nums">
              {divergence.ageLabel}
            </strong>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-medium text-teal-800">{divergence.eraName}</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">{divergence.storyNote}</p>
        </div>

        <button
          type="button"
          data-testid="toggle-engineering-specs"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className={`inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
            expanded
              ? 'border-teal-600 bg-teal-700 text-white hover:bg-teal-800'
              : 'border-teal-300 bg-white text-teal-900 hover:bg-teal-50'
          }`}
        >
          <Wrench
            className={`w-3.5 h-3.5 ${expanded ? 'text-teal-100' : 'text-teal-700'}`}
            aria-hidden="true"
          />
          <span>{expanded ? 'Hide blueprint & size' : 'Compare blueprint & size'}</span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div className="rounded-2xl bg-white/95 border border-slate-200/85 p-3.5 sm:p-4 space-y-4">
          {/* Animal column headers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Species A header */}
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-amber-200/80">
              <SpeciesPortrait species={speciesA} size="sm" />
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onOpenSpecies?.(speciesA)}
                  className="font-display font-semibold text-base text-amber-950 hover:underline text-left truncate block max-w-full cursor-pointer"
                >
                  {speciesA.name}
                </button>
                <p className="text-xs text-slate-600 tabular-nums truncate">
                  {speciesA.class}
                  <span aria-hidden="true" className="mx-1.5 text-slate-300">
                    ·
                  </span>
                  Lineage ~{profileA.originMya} MYA
                  {profileA.isLivingTimeCapsule && (
                    <>
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">
                        ·
                      </span>
                      <span className="text-amber-800 font-semibold">Living Time Capsule</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Species B header */}
            <div className="flex items-center gap-2.5 pb-2.5 border-b border-indigo-200/80">
              <SpeciesPortrait species={speciesB} size="sm" />
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onOpenSpecies?.(speciesB)}
                  className="font-display font-semibold text-base text-indigo-950 hover:underline text-left truncate block max-w-full cursor-pointer"
                >
                  {speciesB.name}
                </button>
                <p className="text-xs text-slate-600 tabular-nums truncate">
                  {speciesB.class}
                  <span aria-hidden="true" className="mx-1.5 text-slate-300">
                    ·
                  </span>
                  Lineage ~{profileB.originMya} MYA
                  {profileB.isLivingTimeCapsule && (
                    <>
                      <span aria-hidden="true" className="mx-1.5 text-slate-300">
                        ·
                      </span>
                      <span className="text-indigo-800 font-semibold">Living Time Capsule</span>
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* 4 Nature's Engineering rows */}
          <dl className="divide-y divide-slate-100">
            {specRows.map((row) => (
              <div
                key={row.label}
                className="py-2 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-[128px_1fr_1fr] gap-1.5 md:gap-3 items-baseline text-xs sm:text-[13px]"
              >
                <dt className="font-semibold text-slate-500 uppercase tracking-wide text-[11px]">
                  {row.label}
                </dt>
                <dd className="text-slate-800 leading-snug">
                  <span className="md:hidden font-semibold text-amber-800 mr-1.5">
                    {speciesA.name}:
                  </span>
                  {row.valueA}
                </dd>
                <dd className="text-slate-800 leading-snug">
                  <span className="md:hidden font-semibold text-indigo-800 mr-1.5">
                    {speciesB.name}:
                  </span>
                  {row.valueB}
                </dd>
              </div>
            ))}
          </dl>

          {/* Proportional Size Scale vs. a 9-Year-Old */}
          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Ruler className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Size Scale vs. a 9-Year-Old Explorer (1.35 m / 4.4 ft)</span>
              </span>
              <span className="text-[11px] text-slate-500">
                Log scale from 0.5 mm to 30 m
              </span>
            </div>

            <div className="space-y-2">
              {/* Species A bar */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-amber-950">{speciesA.name}</span>
                  <span className="text-slate-600 tabular-nums">
                    <strong className="text-slate-900">{profileA.sizeLabel}</strong>
                    <span aria-hidden="true" className="mx-1.5 text-slate-300">
                      ·
                    </span>
                    {profileA.kidComparison}
                  </span>
                </div>
                <div className="relative h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${barAPct}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-teal-700/75"
                    style={{ left: `${kidBarPct}%` }}
                    title="9-year-old height (1.35 m)"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* 9-year-old explorer reference bar */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-teal-900">9-Year-Old Explorer</span>
                  <span className="text-slate-600 tabular-nums">
                    <strong className="text-teal-900">1.35 m (4.4 ft)</strong>
                    <span aria-hidden="true" className="mx-1.5 text-slate-300">
                      ·
                    </span>
                    Your yardstick on the Tree of Life
                  </span>
                </div>
                <div className="relative h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-600"
                    style={{ width: `${kidBarPct}%` }}
                  />
                </div>
              </div>

              {/* Species B bar */}
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                  <span className="font-semibold text-indigo-950">{speciesB.name}</span>
                  <span className="text-slate-600 tabular-nums">
                    <strong className="text-slate-900">{profileB.sizeLabel}</strong>
                    <span aria-hidden="true" className="mx-1.5 text-slate-300">
                      ·
                    </span>
                    {profileB.kidComparison}
                  </span>
                </div>
                <div className="relative h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                    style={{ width: `${barBPct}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-teal-700/75"
                    style={{ left: `${kidBarPct}%` }}
                    title="9-year-old height (1.35 m)"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
