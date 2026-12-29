import { History, RotateCcw, X } from 'lucide-react';
import { TIME_MACHINE_STOPS } from '../utils/scienceEngine';
import type { TimeMachineHighlight } from '../utils/scienceEngine';

interface TimeMachineBarProps {
  selectedMya: number;
  onSelectMya: (mya: number) => void;
  highlight: TimeMachineHighlight | null;
  totalSpeciesCount: number;
  onClose: () => void;
}

export function TimeMachineBar({
  selectedMya,
  onSelectMya,
  highlight,
  totalSpeciesCount,
  onClose,
}: TimeMachineBarProps) {
  const activeIndex = Math.max(
    0,
    TIME_MACHINE_STOPS.findIndex((stop) => stop.mya === selectedMya),
  );
  const activeStop = TIME_MACHINE_STOPS[activeIndex] ?? TIME_MACHINE_STOPS[0];
  const survivingCount = highlight ? highlight.survivingCount : totalSpeciesCount;
  const timeCapsuleCount = highlight ? highlight.timeCapsuleCount : 0;

  return (
    <div
      data-testid="time-machine-bar"
      className="rounded-2xl bg-gradient-to-br from-[#F4FAF8] via-white to-amber-50/45 border border-teal-200/80 p-3.5 sm:p-4 space-y-3 animate-branch-in"
    >
      {/* Top header + live readout */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-950">
            <History className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
            <span>600-Million-Year Time Machine</span>
          </span>
          <span aria-hidden="true" className="text-slate-300 hidden sm:inline">
            ·
          </span>
          <span
            role="status"
            aria-live="polite"
            data-testid="time-machine-readout"
            className="text-xs sm:text-[13px] font-medium text-slate-700 tabular-nums"
          >
            <strong className="font-semibold text-teal-900">{survivingCount}</strong> of{' '}
            {totalSpeciesCount} animal lineages already existed
            {selectedMya > 0 && timeCapsuleCount > 0 && (
              <>
                <span aria-hidden="true" className="mx-1.5 text-slate-300">
                  ·
                </span>
                <span className="text-amber-800 font-semibold">
                  {timeCapsuleCount} Living Time Capsules
                </span>
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {selectedMya > 0 && (
            <button
              type="button"
              onClick={() => onSelectMya(0)}
              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg border border-teal-200 bg-white text-teal-900 text-xs font-semibold hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Today</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Time Machine"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrubbable range slider */}
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap shrink-0">
            Today
          </span>
          <input
            type="range"
            min={0}
            max={TIME_MACHINE_STOPS.length - 1}
            step={1}
            value={activeIndex}
            aria-label="Travel back in Earth's history"
            aria-valuetext={`${activeStop.shortLabel} — ${activeStop.eraName}`}
            onChange={(e) => {
              const nextStop = TIME_MACHINE_STOPS[Number(e.target.value)];
              if (nextStop) onSelectMya(nextStop.mya);
            }}
            className="w-full h-2 accent-teal-700 cursor-pointer"
          />
          <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
            540 MYA
          </span>
        </div>

        {/* 6 clickable deep-time stops */}
        <div
          role="group"
          aria-label="Deep-time checkpoints"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5"
        >
          {TIME_MACHINE_STOPS.map((stop) => {
            const isActive = stop.mya === selectedMya;
            return (
              <button
                key={stop.mya}
                type="button"
                aria-pressed={isActive}
                data-testid={`time-stop-${stop.mya}`}
                onClick={() => onSelectMya(stop.mya)}
                className={`px-2.5 py-2 min-h-[44px] rounded-xl border text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${
                  isActive
                    ? 'bg-teal-700 border-teal-700 text-white shadow-xs'
                    : 'bg-white/95 border-slate-200 text-slate-800 hover:bg-teal-50/70 hover:border-teal-300'
                }`}
              >
                <span className="block text-xs font-bold leading-tight tabular-nums">
                  {stop.shortLabel}
                </span>
                <span
                  className={`block text-[11px] leading-snug truncate mt-0.5 ${
                    isActive ? 'text-teal-100' : 'text-slate-500'
                  }`}
                >
                  {stop.eraName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Era story strip */}
      <div className="pt-2.5 border-t border-teal-100/90 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 text-xs sm:text-[13px] leading-relaxed">
        <span className="font-display font-semibold text-teal-950 shrink-0">
          {activeStop.shortLabel} — {activeStop.eraName}:
        </span>
        <span className="text-slate-700">{activeStop.story}</span>
      </div>
    </div>
  );
}
