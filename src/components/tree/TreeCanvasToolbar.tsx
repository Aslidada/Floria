import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowRight,
  ArrowDown,
  Play,
  FastForward,
  Gauge,
  Volume2,
  VolumeX,
  AudioLines,
  SlidersHorizontal,
  ChevronsUpDown,
  Maximize2,
  Minimize2,
  Scan,
} from 'lucide-react';
import { ANIMATION_SPEED_OPTIONS } from '../../utils/taxonomy';
import type { AnimationSpeed } from '../../utils/taxonomy';
import type { TreeOrientation } from './treeStyles';

interface TreeCanvasToolbarProps {
  animPhase: 'lines' | 'cards';
  animStage: 'idle' | 'intro' | 'travel' | 'station' | 'zoomout';
  animDepth: number;
  maxVisibleDepth: number;
  stepSummary: string | null;
  canvasHint?: ReactNode;
  onPlayJourney: () => void;
  onFinishAnimationNow: () => void;
  isAllExpanded: boolean;
  onToggleExpandAll?: () => void;
  zoom: number;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onZoomReset: () => void;
  onZoomFit: () => void;
  onResetTree?: () => void;
  orientation: TreeOrientation;
  onOrientationChange: (next: TreeOrientation) => void;
  animationSpeed: AnimationSpeed;
  onAnimationSpeedChange: (speed: AnimationSpeed) => void;
  soundEnabled: boolean;
  onToggleSound?: () => void;
  voiceEnabled: boolean;
  onToggleVoice?: () => void;
  speechAvailable: boolean;
  isFullScreen: boolean;
  onToggleFullScreen?: () => void;
}

export function TreeCanvasToolbar({
  animPhase,
  animStage,
  animDepth,
  maxVisibleDepth,
  stepSummary,
  canvasHint,
  onPlayJourney,
  onFinishAnimationNow,
  isAllExpanded,
  onToggleExpandAll,
  zoom,
  onZoomOut,
  onZoomIn,
  onZoomReset,
  onZoomFit,
  onResetTree,
  orientation,
  onOrientationChange,
  animationSpeed,
  onAnimationSpeedChange,
  soundEnabled,
  onToggleSound,
  voiceEnabled,
  onToggleVoice,
  speechAvailable,
  isFullScreen,
  onToggleFullScreen,
}: TreeCanvasToolbarProps) {
  const optionsMenuRef = useRef<HTMLDivElement>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);

  // Close the View Options popover on outside click or Escape
  useEffect(() => {
    if (!optionsOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (optionsMenuRef.current && !optionsMenuRef.current.contains(e.target as Node)) {
        setOptionsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOptionsOpen(false);
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [optionsOpen]);

  const activeOptionsCount =
    (orientation === 'vertical' ? 1 : 0) +
    (animationSpeed !== 1 ? 1 : 0) +
    (soundEnabled ? 1 : 0) +
    (voiceEnabled ? 1 : 0);

  return (
    <div className="relative border-b border-slate-100 bg-slate-50/75 shrink-0" ref={optionsMenuRef}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2">
        <div
          className={`text-xs text-slate-600 min-w-0 ${
            animPhase === 'lines' && stepSummary ? 'block' : 'hidden sm:block'
          }`}
        >
          {animPhase === 'lines' && stepSummary ? (
            <div className="flex items-center gap-2.5" role="status" aria-live="polite">
              <span className="font-semibold text-teal-900">{stepSummary}</span>
              <span className="hidden sm:inline-flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: maxVisibleDepth + 1 }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      animStage === 'zoomout' || idx < animDepth
                        ? 'w-2 bg-teal-600'
                        : idx === animDepth
                          ? 'w-4 bg-teal-700'
                          : 'w-1.5 bg-slate-300'
                    }`}
                  />
                ))}
              </span>
            </div>
          ) : (
            <span className="text-slate-500">
              {canvasHint ?? 'Tap any box or use Arrow keys · Drag or pinch to explore'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap sm:overflow-visible">
          {animPhase === 'lines' ? (
            <button
              type="button"
              onClick={onFinishAnimationNow}
              className="inline-flex items-center gap-1.5 px-3 h-9 sm:h-8 rounded-xl border border-teal-300 bg-teal-50 text-teal-900 text-xs font-semibold hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <FastForward className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Show tree now</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="play-journey-btn"
              onClick={onPlayJourney}
              disabled={maxVisibleDepth === 0}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-9 sm:h-8 rounded-xl border border-teal-200 bg-teal-50/70 text-teal-900 text-xs font-semibold hover:bg-teal-100/80 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 shrink-0 text-teal-700" aria-hidden="true" />
              <span className="sm:hidden">Play</span>
              <span className="hidden sm:inline">Play journey</span>
            </button>
          )}

          {onToggleExpandAll && (
            <button
              type="button"
              onClick={onToggleExpandAll}
              className="inline-flex items-center gap-1 px-2.5 h-9 sm:h-8 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <ChevronsUpDown className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              <span>{isAllExpanded ? 'Fold all' : 'Open all'}</span>
            </button>
          )}

          <div
            className="inline-flex items-center rounded-xl border border-slate-200 bg-white overflow-hidden shrink-0"
            role="group"
            aria-label="Zoom controls"
          >
            <button
              type="button"
              onClick={onZoomOut}
              disabled={zoom <= 50}
              aria-label="Zoom out"
              className="inline-flex items-center justify-center w-9 sm:w-8 h-9 sm:h-8 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 cursor-pointer transition-colors"
            >
              <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onZoomReset}
              disabled={zoom === 100}
              aria-label={`Current zoom ${zoom}%, click to reset zoom to 100%`}
              title="Reset zoom to 100%"
              data-testid="zoom-percentage"
              className="min-w-[44px] h-9 sm:h-8 px-1 text-center text-xs font-semibold tabular-nums text-slate-700 border-x border-slate-100 hover:bg-slate-50 disabled:hover:bg-white cursor-pointer disabled:cursor-default"
            >
              {zoom}%
            </button>
            <button
              type="button"
              onClick={onZoomIn}
              disabled={zoom >= 150}
              aria-label="Zoom in"
              className="inline-flex items-center justify-center w-9 sm:w-8 h-9 sm:h-8 text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 cursor-pointer transition-colors"
            >
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            data-testid="zoom-fit-btn"
            onClick={onZoomFit}
            aria-label="Fit tree to screen"
            title="Fit tree to screen"
            className="inline-flex items-center gap-1 px-2.5 h-9 sm:h-8 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            <Scan className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span>Fit</span>
          </button>

          {onResetTree && (
            <button
              type="button"
              onClick={onResetTree}
              aria-label="Reset tree"
              title="Reset tree"
              className="inline-flex items-center gap-1 px-2.5 h-9 sm:h-8 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-semibold hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          <button
            type="button"
            data-testid="canvas-options-btn"
            aria-expanded={optionsOpen}
            aria-haspopup="true"
            onClick={() => setOptionsOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-2.5 h-9 sm:h-8 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              optionsOpen || activeOptionsCount > 0
                ? 'border-teal-300 bg-teal-50/80 text-teal-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Options</span>
            {activeOptionsCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-teal-700 text-white text-[10px] font-bold tabular-nums">
                {activeOptionsCount}
              </span>
            )}
          </button>

          {onToggleFullScreen && (
            <button
              type="button"
              data-testid="toggle-fullscreen-btn"
              aria-pressed={Boolean(isFullScreen)}
              aria-label={isFullScreen ? 'Back to normal view' : 'Expand tree to full screen'}
              onClick={onToggleFullScreen}
              className={`inline-flex items-center gap-1.5 px-2.5 h-9 sm:h-8 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                isFullScreen
                  ? 'border-teal-300 bg-teal-50 text-teal-950 hover:bg-teal-100 shadow-2xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {isFullScreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5 shrink-0 text-teal-700" aria-hidden="true" />
                  <span>Back to view</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                  <span>Full</span>
                  <span className="hidden sm:inline">screen</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* View Options popover anchored outside the horizontal scroll strip so it never clips on phones */}
      {optionsOpen && (
        <div
          data-testid="canvas-options-popover"
          role="dialog"
          aria-label="Tree view options"
          className="absolute right-2.5 sm:right-4 top-full mt-1.5 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl bg-white border border-slate-200 shadow-xl p-3.5 z-50 space-y-3.5 animate-branch-in"
        >
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Tree direction
            </p>
            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100"
              role="group"
              aria-label="Tree orientation"
            >
              <button
                type="button"
                aria-pressed={orientation === 'horizontal'}
                onClick={() => onOrientationChange('horizontal')}
                className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  orientation === 'horizontal'
                    ? 'bg-white text-teal-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Left to right</span>
              </button>
              <button
                type="button"
                aria-pressed={orientation === 'vertical'}
                onClick={() => onOrientationChange('vertical')}
                className={`inline-flex items-center justify-center gap-1.5 h-9 sm:h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  orientation === 'vertical'
                    ? 'bg-white text-teal-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Top to bottom</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <Gauge className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Journey speed</span>
            </div>
            <div
              className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-slate-100"
              role="group"
              aria-label="Animation speed"
            >
              {ANIMATION_SPEED_OPTIONS.map((spd) => {
                const active = animationSpeed === spd;
                return (
                  <button
                    key={spd}
                    type="button"
                    aria-pressed={active}
                    aria-label={`Animation speed ${spd}x`}
                    onClick={() => onAnimationSpeedChange(spd)}
                    className={`h-9 sm:h-8 rounded-lg text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-teal-900 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {spd}×
                  </button>
                );
              })}
            </div>
          </div>

          {(onToggleSound || (onToggleVoice && speechAvailable)) && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Audio helpers
              </p>
              <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Audio controls">
                {onToggleSound && (
                  <button
                    type="button"
                    aria-pressed={soundEnabled}
                    data-testid="toggle-sound"
                    onClick={onToggleSound}
                    className={`inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      soundEnabled
                        ? 'bg-teal-50 border-teal-300 text-teal-900'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                    <span>Sound</span>
                  </button>
                )}
                {onToggleVoice && speechAvailable && (
                  <button
                    type="button"
                    aria-pressed={voiceEnabled}
                    data-testid="toggle-voice"
                    onClick={onToggleVoice}
                    className={`inline-flex items-center justify-center gap-1.5 h-10 sm:h-9 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      voiceEnabled
                        ? 'bg-teal-50 border-teal-300 text-teal-900'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <AudioLines
                      className={`w-3.5 h-3.5 shrink-0 ${voiceEnabled ? 'text-teal-700' : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span>Read aloud</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
