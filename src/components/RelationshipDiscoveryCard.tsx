import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  GitBranch,
  GitFork,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import type { PathComparisonResult } from '../utils/taxonomy';
import {
  describeEvolutionaryRelationship,
  type TreeLearningMode,
} from '../utils/evolutionTree';
import { EngineeringBlueprintCard } from './EngineeringBlueprintCard';
import { DualLineageStrip } from './DualLineageStrip';

interface RelationshipDiscoveryCardProps {
  speciesA: SpeciesRecord;
  speciesB: SpeciesRecord;
  learningMode: TreeLearningMode;
  comparison: PathComparisonResult | null;
  showFullComparisonTree: boolean;
  onToggleFullComparisonTree: () => void;
  onShowEvolutionaryRelationship: (firstId: string, secondId: string) => void;
  onSwitchToClassification: () => void;
  onOpenSpecies?: (species: SpeciesRecord) => void;
  onClearComparison?: () => void;
}

/**
 * Unified, compact "Did you know?" comparison spotlight bar integrated directly
 * into the Tree of Life frame. Shows the headline insight, primary mode action,
 * and branch color key in one calm strip so the family tree stays visible on screen,
 * with a one-tap "More facts & size" drawer for deeper reading.
 */
export function RelationshipDiscoveryCard({
  speciesA,
  speciesB,
  learningMode,
  comparison,
  showFullComparisonTree,
  onToggleFullComparisonTree,
  onShowEvolutionaryRelationship,
  onSwitchToClassification,
  onOpenSpecies,
  onClearComparison,
}: RelationshipDiscoveryCardProps) {
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Reset the expandable facts drawer whenever the pair changes so the tree stays front-and-center
  useEffect(() => {
    setDetailsOpen(false);
  }, [speciesA.id, speciesB.id]);

  const story = useMemo(
    () => describeEvolutionaryRelationship(speciesA, speciesB),
    [speciesA, speciesB],
  );

  if (speciesA.id === speciesB.id) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#F7FCF9] border-b border-[#D7EBDF] text-xs sm:text-sm text-[#173828]"
      >
        <p className="font-medium">
          Showing <strong className="font-semibold text-[#14532D]">{speciesA.name}</strong> on the
          tree. Pick a different second animal to compare their family branches!
        </p>
        {onClearComparison && (
          <button
            type="button"
            onClick={onClearComparison}
            className="inline-flex items-center gap-1 px-2.5 h-8 rounded-lg text-xs font-semibold text-[#286649] hover:bg-[#E2F3EA] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="relationship-discovery-card"
      className="bg-gradient-to-r from-[#F3FBF6] via-[#FAFDFB] to-[#F4F6FD] border-b border-[#D3E7DC] px-4 py-3 space-y-2.5 animate-branch-in"
    >
      {/* Top row: Did you know headline + primary CTA + close */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#2B644A] font-medium">
            <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Did you know?</span>
            </span>
            <span aria-hidden="true" className="text-[#A3CDB6]">
              ·
            </span>
            <span>
              Shared ancestor:{' '}
              <strong className="font-semibold text-[#14532D]">{story.mrcaCommonName}</strong>
              {story.mrcaCommonName.toLowerCase() !== story.mrcaLabel.toLowerCase() && (
                <span className="text-[#3C7058]"> ({story.mrcaLabel})</span>
              )}
            </span>
            <span aria-hidden="true" className="text-[#A3CDB6]">
              ·
            </span>
            <span className="tabular-nums text-[#3C7058]">{story.divergenceAgeLabel}</span>
          </div>

          <h2 className="font-display text-sm sm:text-base font-bold text-[#142B22] leading-snug">
            {story.headline}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
          {learningMode === 'classification' || !comparison ? (
            <button
              type="button"
              data-testid="show-how-related-btn"
              onClick={() => onShowEvolutionaryRelationship(speciesA.id, speciesB.id)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#15803D] text-white text-xs sm:text-sm font-semibold hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
            >
              <GitBranch className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Show common ancestors</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              data-testid="switch-to-classification-btn"
              onClick={onSwitchToClassification}
              className="inline-flex items-center justify-center gap-1.5 px-3 h-9 rounded-xl border border-[#BBDAC8] bg-white text-[#14532D] text-xs font-semibold hover:bg-[#EFF9F3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5 shrink-0 text-[#15803D]" aria-hidden="true" />
              <span>Hide common ancestors</span>
            </button>
          )}

          {onClearComparison && (
            <button
              type="button"
              onClick={onClearComparison}
              aria-label="Clear comparison"
              title="Clear comparison"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Bottom compact strip: color legend + Show full tree + More facts & size drawer button */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-2 border-t border-[#DFEFE5] text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-medium text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block w-3 h-3 rounded bg-teal-700 border border-teal-800"
              aria-hidden="true"
            />
            <span>Shared trunk</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block w-3 h-3 rounded bg-amber-100 border-2 border-amber-500"
              aria-hidden="true"
            />
            <span className="text-amber-950 font-semibold">{speciesA.name}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block w-3 h-3 rounded bg-indigo-100 border-2 border-indigo-500"
              aria-hidden="true"
            />
            <span className="text-indigo-950 font-semibold">{speciesB.name}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {comparison && (
            <button
              type="button"
              aria-pressed={showFullComparisonTree}
              onClick={onToggleFullComparisonTree}
              className="inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 hover:text-teal-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              {showFullComparisonTree ? (
                <>
                  <GitFork className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  <span>Direct paths only</span>
                </>
              ) : (
                <>
                  <Layers className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  <span>Show full tree</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            data-testid="toggle-more-facts-btn"
            aria-expanded={detailsOpen}
            onClick={() => setDetailsOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-2.5 h-8 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
              detailsOpen
                ? 'border-[#15803D] bg-[#15803D] text-white'
                : 'border-[#BBDAC8] bg-white text-[#14532D] hover:bg-[#EFF9F3]'
            }`}
          >
            <span>{detailsOpen ? 'Hide facts & size' : 'More facts & size'}</span>
            {detailsOpen ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Expandable deeper facts + side-by-side blueprint & true size */}
      {detailsOpen && (
        <div
          data-testid="comparison-details-drawer"
          className="pt-2.5 border-t border-[#D7EBDF] space-y-3 animate-branch-in"
        >
          {comparison && (
            <p className="text-xs sm:text-[13px] font-medium text-slate-800 leading-relaxed">
              {comparison.statusMessage}
            </p>
          )}

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[13px] text-[#284237] leading-relaxed">
            {story.facts.map((fact) => (
              <li key={fact} className="flex items-start gap-2">
                <span
                  className="mt-[7px] w-1.5 h-1.5 rounded-full bg-[#15803D] shrink-0"
                  aria-hidden="true"
                />
                <span>{fact}</span>
              </li>
            ))}
          </ul>

          {/* Dual-Row ID Strips comparing School Classification vs Evolutionary Story for both animals */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-amber-50/60 border border-amber-200/80 p-2.5">
              <DualLineageStrip species={speciesA} variant="compact" accentLabel={speciesA.name} />
            </div>
            <div className="rounded-xl bg-indigo-50/60 border border-indigo-200/80 p-2.5">
              <DualLineageStrip species={speciesB} variant="compact" accentLabel={speciesB.name} />
            </div>
          </div>

          <EngineeringBlueprintCard
            speciesA={speciesA}
            speciesB={speciesB}
            onOpenSpecies={onOpenSpecies}
            hideHeader
            defaultExpanded
          />
        </div>
      )}
    </div>
  );
}
