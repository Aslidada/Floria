import { useMemo, useState } from 'react';
import {
  Bike,
  Bus,
  Car,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Ruler,
  Wrench,
} from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import {
  computeTrueSizeScale,
  estimateDivergenceAge,
  getSpeciesEngineeringProfile,
} from '../utils/scienceEngine';
import type { EverydayReference } from '../utils/scienceEngine';
import { SpeciesPortrait } from './SpeciesPortrait';

interface EngineeringBlueprintCardProps {
  speciesA: SpeciesRecord;
  speciesB: SpeciesRecord;
  onOpenSpecies?: (species: SpeciesRecord) => void;
  hideHeader?: boolean;
  defaultExpanded?: boolean;
}

function ReferenceIcon({ id }: { id: EverydayReference['id'] }) {
  if (id === 'bus') return <Bus className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />;
  if (id === 'car') return <Car className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />;
  if (id === 'bicycle') return <Bike className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />;
  return <Circle className="w-3 h-3 text-teal-700 shrink-0" aria-hidden="true" />;
}

export function EngineeringBlueprintCard({
  speciesA,
  speciesB,
  onOpenSpecies,
  hideHeader = false,
  defaultExpanded = false,
}: EngineeringBlueprintCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const divergence = useMemo(
    () => estimateDivergenceAge(speciesA, speciesB),
    [speciesA, speciesB],
  );
  const profileA = useMemo(() => getSpeciesEngineeringProfile(speciesA), [speciesA]);
  const profileB = useMemo(() => getSpeciesEngineeringProfile(speciesB), [speciesB]);
  const sizeScale = useMemo(
    () => computeTrueSizeScale(speciesA, speciesB),
    [speciesA, speciesB],
  );

  const specRows: Array<{ label: string; valueA: string; valueB: string }> = [
    { label: 'Skeleton', valueA: profileA.skeleton, valueB: profileB.skeleton },
    { label: 'Body heat', valueA: profileA.thermal, valueB: profileB.thermal },
    { label: 'Covering', valueA: profileA.covering, valueB: profileB.covering },
    { label: 'Superpower sense', valueA: profileA.superpowerSense, valueB: profileB.superpowerSense },
  ];

  const isVisible = hideHeader || expanded;

  return (
    <div
      data-testid="engineering-blueprint-card"
      className={hideHeader ? 'space-y-3' : 'mt-2.5 pt-2.5 border-t border-teal-200/70 space-y-3'}
    >
      {/* Deep-time shared ancestor header */}
      {!hideHeader && (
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
      )}

      {isVisible && (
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

          {/* True-to-Scale Linear Size Comparison */}
          <div
            data-testid="true-size-scale"
            className="pt-3 border-t border-slate-100 space-y-2.5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Ruler className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>True-to-Scale Size Comparison</span>
              </span>
              <span
                data-testid="size-ratio-headline"
                className="text-xs font-semibold text-teal-900 tabular-nums"
              >
                {sizeScale.ratioHeadline}
              </span>
            </div>

            <div className="rounded-xl bg-[#F8FBFA] border border-slate-200/80 p-3 sm:p-3.5 space-y-3">
              {/* Animal A true-proportion bar */}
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
                <div className="relative h-4 rounded-lg bg-slate-200/65 overflow-hidden flex items-center">
                  {/* Subtle vertical grid guides matching ruler ticks */}
                  {sizeScale.ticks.slice(1, -1).map((tick) => (
                    <span
                      key={tick.label}
                      className="pointer-events-none absolute top-0 bottom-0 w-px bg-white/80"
                      style={{ left: `${tick.pct}%` }}
                      aria-hidden="true"
                    />
                  ))}
                  <div
                    data-testid="size-bar-a"
                    className="relative h-full rounded-lg bg-amber-500 transition-all duration-300"
                    style={{ width: sizeScale.isTinyA ? '6px' : `${sizeScale.pctA}%` }}
                  />
                  {sizeScale.isTinyA && (
                    <span className="ml-2 text-[11px] font-medium text-amber-900 whitespace-nowrap">
                      Too tiny to see at true scale!
                    </span>
                  )}
                </div>
              </div>

              {/* Animal B true-proportion bar */}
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
                <div className="relative h-4 rounded-lg bg-slate-200/65 overflow-hidden flex items-center">
                  {sizeScale.ticks.slice(1, -1).map((tick) => (
                    <span
                      key={tick.label}
                      className="pointer-events-none absolute top-0 bottom-0 w-px bg-white/80"
                      style={{ left: `${tick.pct}%` }}
                      aria-hidden="true"
                    />
                  ))}
                  <div
                    data-testid="size-bar-b"
                    className="relative h-full rounded-lg bg-indigo-500 transition-all duration-300"
                    style={{ width: sizeScale.isTinyB ? '6px' : `${sizeScale.pctB}%` }}
                  />
                  {sizeScale.isTinyB && (
                    <span className="ml-2 text-[11px] font-medium text-indigo-900 whitespace-nowrap">
                      Too tiny to see at true scale!
                    </span>
                  )}
                </div>
              </div>

              {/* Scale-matched Everyday Reference Object on the exact same linear ruler */}
              {sizeScale.reference && (
                <div className="space-y-1 pt-0.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-teal-900">
                      <ReferenceIcon id={sizeScale.reference.id} />
                      <span>Everyday scale: {sizeScale.reference.label}</span>
                    </span>
                    <span className="text-slate-600 font-medium tabular-nums">
                      {sizeScale.reference.sizeLabel}
                    </span>
                  </div>
                  <div className="relative h-2.5 rounded-full bg-slate-200/60 overflow-hidden">
                    {sizeScale.ticks.slice(1, -1).map((tick) => (
                      <span
                        key={tick.label}
                        className="pointer-events-none absolute top-0 bottom-0 w-px bg-white/80"
                        style={{ left: `${tick.pct}%` }}
                        aria-hidden="true"
                      />
                    ))}
                    <div
                      className="relative h-full rounded-full bg-teal-600/80 transition-all duration-300"
                      style={{
                        width: sizeScale.reference.isTiny
                          ? '6px'
                          : `${sizeScale.reference.pct}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Calibrated Ruler Axis */}
              <div className="pt-1.5 border-t border-slate-200/90" aria-hidden="true">
                <div className="relative h-5">
                  {sizeScale.ticks.map((tick, idx) => {
                    const isFirst = idx === 0;
                    const isLast = idx === sizeScale.ticks.length - 1;
                    return (
                      <div
                        key={tick.label}
                        className={`absolute top-0 flex flex-col ${
                          isFirst
                            ? 'items-start'
                            : isLast
                              ? 'items-end -translate-x-full'
                              : 'items-center -translate-x-1/2'
                        }`}
                        style={{ left: `${tick.pct}%` }}
                      >
                        <span className="w-px h-1.5 bg-slate-400" />
                        <span className="text-[10px] font-medium text-slate-500 tabular-nums whitespace-nowrap mt-0.5">
                          {tick.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

