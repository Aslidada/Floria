import { ChevronDown, ChevronUp, Volume2, GitFork } from 'lucide-react';
import type { ActiveStagePresentation, ResolvedStageVisual } from '../utils/stageCatalog';
import { MorphStageArtwork } from './MorphStageArtwork';

interface FloatingStageViewerProps {
  presentation: ActiveStagePresentation;
  stepNumber: number;
  totalSteps: number;
  isZoomingOut: boolean;
  collapsed: boolean;
  onToggleCollapse: () => void;
  voiceSupported: boolean;
  onSpeakStage?: () => void;
}

function StageCardBody({
  stage,
  branchOwner,
  compact = false,
}: {
  stage: ResolvedStageVisual;
  branchOwner?: string;
  compact?: boolean;
}) {
  return (
    <div className="space-y-2 min-w-0">
      {compact && branchOwner ? (
        <div className="space-y-0.5 min-w-0">
          <div
            className="text-[11px] font-semibold truncate"
            style={{ color: stage.accentColor }}
            title={branchOwner}
          >
            {branchOwner}
          </div>
          <div className="text-xs text-slate-500 truncate" title={`${stage.rankLabel} · ${stage.label}`}>
            {stage.rankLabel} · <span className="font-semibold text-slate-900">{stage.label}</span>
          </div>
        </div>
      ) : (
        <div className="text-xs text-slate-500 truncate" title={`${stage.rankLabel} · ${stage.label}`}>
          <span className="font-semibold" style={{ color: stage.accentColor }}>
            {stage.rankLabel}
          </span>{' '}
          · <span className="font-semibold text-slate-900">{stage.label}</span>
        </div>
      )}

      <MorphStageArtwork
        key={`${stage.rank}:${stage.label}:${stage.visualForm}`}
        stage={stage}
        compact={compact}
      />

      <div className="space-y-0.5">
        <h3 className="font-display text-sm font-semibold text-slate-900 leading-snug">
          {stage.headline}
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">{stage.story}</p>
      </div>
    </div>
  );
}

/**
 * Floating companion stage viewer anchored cleanly beside the zoomed-in tree canvas.
 * Shows one unified morphing creature on shared branches and splits smoothly into two
 * side-by-side morphing creatures at the exact divergence point during comparisons.
 */
export function FloatingStageViewer({
  presentation,
  stepNumber,
  totalSteps,
  isZoomingOut,
  collapsed,
  onToggleCollapse,
  voiceSupported,
  onSpeakStage,
}: FloatingStageViewerProps) {
  const isSplit = presentation.mode === 'split' && Boolean(presentation.secondary);

  return (
    <aside
      data-testid="floating-stage-viewer"
      data-viewer-mode={presentation.mode}
      aria-label="Evolutionary stage story"
      className={`rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg transition-all duration-200 lg:max-h-[372px] lg:overflow-y-auto ${
        isSplit ? 'w-full lg:w-[376px]' : 'w-full lg:w-[312px]'
      }`}
    >
      {/* Clean unboxed metadata header */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-100">
        <div className="min-w-0 flex items-center gap-1.5 text-xs text-slate-600">
          {isSplit && <GitFork className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />}
          <span className="font-semibold text-teal-900 tabular-nums whitespace-nowrap">
            {isZoomingOut ? 'Full journey' : `Stage ${stepNumber} of ${totalSteps}`}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="whitespace-nowrap text-slate-600">
            {isSplit ? 'Branches split!' : 'What changed'}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {voiceSupported && onSpeakStage && !collapsed && (
            <button
              type="button"
              onClick={onSpeakStage}
              aria-label="Read this stage aloud"
              title="Read this stage aloud"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-teal-800 hover:bg-teal-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand stage viewer' : 'Minimize stage viewer'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            {collapsed ? (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="p-3.5">
          {isSplit && presentation.secondary ? (
            <div className="grid grid-cols-2 gap-3">
              <StageCardBody
                stage={presentation.primary}
                branchOwner={presentation.primaryBranchName}
                compact
              />
              <StageCardBody
                stage={presentation.secondary}
                branchOwner={presentation.secondaryBranchName}
                compact
              />
            </div>
          ) : (
            <div className="space-y-2">
              <StageCardBody stage={presentation.primary} />
              {presentation.additionalCount && presentation.additionalCount > 0 ? (
                <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 tabular-nums">
                  +{presentation.additionalCount} sibling{' '}
                  {presentation.additionalCount === 1 ? 'branch' : 'branches'} growing alongside
                </p>
              ) : null}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
