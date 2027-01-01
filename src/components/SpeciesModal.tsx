import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X, Compass, MapPin, Sparkles, GitFork, Volume2, Wrench, Clock, Heart } from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import type { ContentAttribution } from '../utils/contentLicensing';
import { isWildPreviewSpeciesId } from '../utils/taxonomyReconciliation';
import { getClassPalette } from '../utils/classColors';
import { formatLatinName } from '../utils/taxonomy';
import { getSpeciesEngineeringProfile } from '../utils/scienceEngine';
import { isSpeechSupported, speakText, stopSpeaking } from '../utils/soundAndSpeech';
import { SpeciesPortrait } from './SpeciesPortrait';
import { DualLineageStrip } from './DualLineageStrip';
import { AnimalCallPlayer } from './AnimalCallPlayer';
import { AttributionFooter } from './AttributionFooter';

interface SpeciesModalProps {
  species: SpeciesRecord | null;
  compareFirstAnimal: SpeciesRecord | null;
  isFavorite?: boolean;
  onToggleFavorite?: (speciesId: string) => void;
  wildAttributions?: ContentAttribution[];
  onClose: () => void;
  onStartPath: (species: SpeciesRecord) => void;
  onFinishPath: (species: SpeciesRecord) => void;
}

export function SpeciesModal({
  species,
  compareFirstAnimal,
  isFavorite = false,
  onToggleFavorite,
  wildAttributions,
  onClose,
  onStartPath,
  onFinishPath,
}: SpeciesModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!species) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        stopSpeaking();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      stopSpeaking();
    };
  }, [species, onClose]);

  if (!species) return null;

  const palette = getClassPalette(species.class);
  const engineering = getSpeciesEngineeringProfile(species);
  const isWildPreview = isWildPreviewSpeciesId(species.id);
  const canFinishPath = Boolean(compareFirstAnimal && compareFirstAnimal.id !== species.id);
  const speechAvailable = isSpeechSupported();

  const handleClose = () => {
    stopSpeaking();
    onClose();
  };

  const handleReadAloud = () => {
    speakText(
      `${species.name}. Habitat: ${species.habitat}. Signature clues: ${species.clues} Surprising cousin: ${species.cousin}`,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="species-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="relative w-full max-w-2xl max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl border-t sm:border border-slate-200/80 pb-[env(safe-area-inset-bottom)] animate-slot-pop">
        {/* Subtle bottom-sheet grab indicator on mobile */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center bg-transparent" aria-hidden="true">
          <span className="w-10 h-1 rounded-full bg-slate-300/90" />
        </div>

        {/* Close button */}
        <button
          ref={closeButtonRef}
          type="button"
          onClick={handleClose}
          aria-label="Close animal card"
          className="absolute top-3.5 sm:top-4 right-3.5 sm:right-4 z-10 inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/95 text-slate-700 border border-slate-200 shadow-sm hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        {/* Top hero illustration / photo */}
        <div
          className="p-4 sm:p-5 pb-3"
          style={{
            background: `linear-gradient(180deg, ${palette.hexBg} 0%, #FFFFFF 100%)`,
          }}
        >
          <SpeciesPortrait species={species} size="lg" className="shadow-sm border border-white/80" />
          {species.imageUrl && (species.photoCredit || species.photoLicense) && (
            <p
              data-testid="species-photo-credit"
              className="mt-1.5 text-[11px] text-slate-500 text-right leading-tight"
            >
              Photo:{' '}
              <span className="font-medium text-slate-600">
                {species.photoCredit || 'Wikimedia Commons'}
              </span>
              {species.photoLicense && (
                <>
                  <span aria-hidden="true" className="mx-1 text-slate-300">
                    ·
                  </span>
                  <span>{species.photoLicense}</span>
                </>
              )}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h2
                id="species-modal-title"
                className="font-display text-2xl sm:text-[28px] font-semibold text-slate-900 leading-tight"
              >
                {species.name}
              </h2>
              <p className="font-display italic text-base sm:text-lg text-slate-600 mt-0.5">
                {formatLatinName(species)}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!isWildPreview && onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(species.id)}
                  aria-pressed={isFavorite}
                  data-testid="modal-favorite-btn"
                  className={`inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl border text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isFavorite
                      ? 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100'
                      : 'bg-white/95 border-slate-200 text-slate-800 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-800'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 shrink-0 ${isFavorite ? 'fill-current text-rose-600' : 'text-rose-600'}`}
                    aria-hidden="true"
                  />
                  <span>{isFavorite ? 'Favorited' : 'Favorite'}</span>
                </button>
              )}
              {speechAvailable && (
                <button
                  type="button"
                  onClick={handleReadAloud}
                  className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-xl bg-white/95 border border-slate-200 text-slate-800 text-xs font-semibold hover:bg-teal-50 hover:border-teal-300 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>Read aloud</span>
                </button>
              )}
            </div>
          </div>
          {isWildPreview && (
            <p className="mt-2 text-xs font-semibold text-[#15803D]">
              Wild Database Preview · Temporary session preview (not added to curated catalog or Passport)
            </p>
          )}
          <div className="mt-2 flex items-center gap-2 text-sm text-slate-700">
            <MapPin className="w-4 h-4 shrink-0 text-teal-700" aria-hidden="true" />
            <span>
              <span className="font-medium text-slate-900">
                {isWildPreview ? 'Reference:' : 'Habitat:'}
              </span>{' '}
              {species.habitat}
            </span>
          </div>
          {!isWildPreview && (
            <div className="mt-2.5">
              <AnimalCallPlayer speciesId={species.id} speciesName={species.name} compact />
            </div>
          )}
        </div>

        <div className="px-4 sm:px-5 pb-5 space-y-3.5">
          {/* Dual-Row ID Strip: School Classification (7+) + Common Ancestors (9+) */}
          <section
            aria-label="Classification and evolutionary ancestors"
            className="rounded-2xl bg-[#FAFBF9] border border-slate-200/80 p-3.5"
          >
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Place on the Tree of Life
            </h3>
            <DualLineageStrip species={species} variant="modal" />
          </section>

          {/* Signature Clues */}
          <section className="rounded-2xl bg-[#F6FAF8] border border-teal-100 p-3.5">
            <div className="flex items-center gap-2 text-teal-900 font-semibold text-sm mb-1">
              <Compass className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
              <h3>Signature Clues</h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-700">
              {species.clues}
            </p>
          </section>

          {/* Surprising Cousin */}
          <section
            className="rounded-2xl border p-3.5"
            style={{
              backgroundColor: `${palette.hexBg}66`,
              borderColor: `${palette.hexAccent}40`,
            }}
          >
            <div className="flex items-center gap-2 font-semibold text-sm mb-1" style={{ color: palette.hexInk }}>
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <h3>Surprising Cousin</h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-800">
              {species.cousin}
            </p>
          </section>

          {/* Nature's Engineering Specs */}
          <section
            data-testid="modal-engineering-specs"
            className="rounded-2xl bg-slate-50/85 border border-slate-200/80 p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
                <Wrench className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                <h3>Nature&apos;s Engineering</h3>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Lineage ~{engineering.originMya} million years old</span>
              </span>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs sm:text-[13px]">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Skeleton &amp; Heat
                </dt>
                <dd className="text-slate-800 mt-0.5 leading-snug">
                  {engineering.skeleton}
                  <span aria-hidden="true" className="mx-1.5 text-slate-300">
                    ·
                  </span>
                  {engineering.thermal}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Typical Size
                </dt>
                <dd className="text-slate-800 mt-0.5 leading-snug tabular-nums">
                  <strong className="font-semibold text-slate-900">{engineering.sizeLabel}</strong>
                  <span aria-hidden="true" className="mx-1.5 text-slate-300">
                    ·
                  </span>
                  {engineering.kidComparison}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Superpower Sense
                </dt>
                <dd className="text-slate-800 mt-0.5 leading-snug">
                  {engineering.superpowerSense}
                </dd>
              </div>
            </dl>

            {engineering.isLivingTimeCapsule && engineering.timeCapsuleNote && (
              <p className="pt-2 border-t border-slate-200/80 text-xs text-amber-900 leading-relaxed">
                <strong className="font-semibold">Living Time Capsule:</strong>{' '}
                {engineering.timeCapsuleNote}
              </p>
            )}
          </section>

          {isWildPreview && wildAttributions && wildAttributions.length > 0 && (
            <AttributionFooter
              attributions={wildAttributions}
              className="rounded-2xl border border-[#E6DFC8]"
            />
          )}

          {/* Compare path actions */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {canFinishPath && compareFirstAnimal ? (
                <>
                  <button
                    type="button"
                    onClick={() => onFinishPath(species)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors cursor-pointer"
                  >
                    <GitFork className="w-4 h-4" aria-hidden="true" />
                    <span>Highlight path with {compareFirstAnimal.name}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartPath(species)}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-xl bg-slate-100 text-slate-800 text-sm font-medium hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors cursor-pointer"
                  >
                    Start new path from here
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onStartPath(species)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors cursor-pointer"
                >
                  <GitFork className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {compareFirstAnimal?.id === species.id
                      ? 'Selected as first animal — pick a second'
                      : 'Start a path from this animal'}
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!isWildPreview && (
                <Link
                  to={`/animals/${species.id}`}
                  onClick={handleClose}
                  className="px-4 py-2.5 min-h-[44px] inline-flex items-center rounded-xl border border-[#CFE0C3] bg-[#F0FDF4] text-[#15803D] text-sm font-semibold hover:bg-[#DCFCE7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap"
                >
                  Full profile →
                </Link>
              )}
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
