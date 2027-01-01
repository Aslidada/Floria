import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Compass,
  Sparkles,
  GitBranch,
  GitFork,
  Volume2,
  Wrench,
  Clock,
  AlertCircle,
  RefreshCw,
  Heart,
} from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import {
  buildAnimalLadder,
  getRelatedSpecies,
  getSpeciesBySlug,
} from '../utils/fieldGuide';
import { getSpeciesEngineeringProfile } from '../utils/scienceEngine';
import { getClassPalette } from '../utils/classColors';
import { formatExploreCount, getTaxonMeta } from '../data/taxonomyRegistry';
import { formatLatinName } from '../utils/taxonomy';
import { isSpeechSupported, speakText, stopSpeaking } from '../utils/soundAndSpeech';
import { SpeciesPortrait } from '../components/SpeciesPortrait';
import { AnimalCallPlayer } from '../components/AnimalCallPlayer';

interface AnimalDetailPageProps {
  speciesList: SpeciesRecord[];
  loadState: 'loading' | 'ready' | 'error';
  errorMessage: string;
  onRetry: () => void;
  onStampSpecies?: (speciesId: string) => void;
  favoriteIds?: string[];
  onToggleFavorite?: (speciesId: string) => void;
}

export function AnimalDetailPage({
  speciesList,
  loadState,
  errorMessage,
  onRetry,
  onStampSpecies,
  favoriteIds = [],
  onToggleFavorite,
}: AnimalDetailPageProps) {
  const { slug } = useParams<{ slug: string }>();

  useEffect(() => {
    return () => stopSpeaking();
  }, [slug]);

  const species = useMemo(
    () => getSpeciesBySlug(speciesList, slug),
    [speciesList, slug],
  );

  useEffect(() => {
    if (species?.id) {
      onStampSpecies?.(species.id);
    }
  }, [species?.id, onStampSpecies]);

  const ladder = useMemo(
    () => (species ? buildAnimalLadder(species, speciesList) : []),
    [species, speciesList],
  );

  const related = useMemo(
    () => (species ? getRelatedSpecies(species, speciesList, 4) : []),
    [species, speciesList],
  );

  if (loadState === 'loading') {
    return (
      <main className="flex-1 py-8 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-6 animate-pulse" aria-busy="true">
          <div className="h-5 w-36 bg-[#EFEAD8] rounded-lg" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 h-80 sm:h-96 rounded-[2rem] bg-[#F2EDE0]" />
            <div className="lg:col-span-6 space-y-4">
              <div className="h-10 w-3/4 bg-[#EFEAD8] rounded-xl" />
              <div className="h-5 w-1/2 bg-[#F2EDE0] rounded-lg" />
              <div className="h-28 w-full bg-[#F5F1E5] rounded-3xl" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (loadState === 'error') {
    return (
      <main className="flex-1 py-12 px-4">
        <div
          role="alert"
          className="rounded-3xl bg-white border border-rose-200 p-8 sm:p-10 max-w-xl mx-auto text-center space-y-4"
        >
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#172B24]">
            Could not load this animal
          </h1>
          <p className="text-sm text-[#4B6359]">{errorMessage}</p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-5 h-11 rounded-2xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Try again</span>
          </button>
        </div>
      </main>
    );
  }

  if (!species) {
    return (
      <main className="flex-1 py-14 px-4">
        <div
          data-testid="animal-not-found"
          className="rounded-3xl bg-white border border-[#E6DFC8] p-10 max-w-lg mx-auto text-center space-y-4"
        >
          <h1 className="font-display text-3xl font-bold text-[#172B24]">
            Animal not found
          </h1>
          <p className="text-sm sm:text-base text-[#4B6359] leading-relaxed">
            We couldn&apos;t find a creature matching <code className="px-1.5 py-0.5 rounded bg-[#F3EFE0] text-[#172B24]">{slug}</code> in our {speciesList.length || 355}-animal guide.
          </p>
          <Link
            to="/animals"
            className="inline-flex items-center gap-2 px-6 h-12 rounded-2xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Explore animals</span>
          </Link>
        </div>
      </main>
    );
  }

  const palette = getClassPalette(species.class);
  const engineering = getSpeciesEngineeringProfile(species);
  const speechAvailable = isSpeechSupported();
  const isFavorite = favoriteIds.includes(species.id);

  const handleReadAloud = () => {
    speakText(
      `${species.name}. Habitat: ${species.habitat}. Signature clues: ${species.clues} Surprising cousin: ${species.cousin}`,
    );
  };

  return (
    <main className="flex-1 py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Back link */}
        <div>
          <Link
            to="/animals"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#14532D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Explore animals</span>
          </Link>
        </div>

        {/* Top 2-Column Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Large Wildlife Photo + Open-License Attribution */}
          <div className="lg:col-span-6 space-y-2">
            <div className="overflow-hidden rounded-[2rem] border border-[#E6DFC8] bg-[#F2EDE0] shadow-sm">
              <SpeciesPortrait
                species={species}
                size="lg"
                priority
                className="!h-72 sm:!h-[400px] !w-full !rounded-none"
              />
            </div>
            {species.imageUrl && (species.photoCredit || species.photoLicense) && (
              <p
                data-testid="detail-photo-credit"
                className="text-xs text-[#5E766C] text-right pr-1"
              >
                Photo:{' '}
                <span className="font-medium text-[#3B5248]">
                  {species.photoCredit || 'Wikimedia Commons'}
                </span>
                {species.photoLicense && (
                  <>
                    <span aria-hidden="true" className="mx-1.5 text-[#A7B8B0]">
                      ·
                    </span>
                    <span>{species.photoLicense}</span>
                  </>
                )}
              </p>
            )}
          </div>

          {/* Right: Title, Lineage, Habitat & Tree CTA */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-[#526B60]">
                <Link
                  to={`/animals?class=${encodeURIComponent(species.class)}`}
                  className="font-semibold hover:underline"
                  style={{ color: palette.hexInk }}
                >
                  Class {species.class}
                </Link>
                <span aria-hidden="true" className="text-[#B7C2BC]">
                  ·
                </span>
                <Link
                  to={`/animals?class=${encodeURIComponent(species.class)}&order=${encodeURIComponent(species.order)}`}
                  className="hover:text-[#15803D] hover:underline"
                >
                  Order {species.order}
                </Link>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#172B24] mt-1.5 leading-tight">
                {species.name}
              </h1>
              <p className="font-display italic text-lg sm:text-xl text-[#526B60] mt-1">
                {formatLatinName(species)}
              </p>
            </div>

            {/* Where It Lives Card */}
            <div className="rounded-3xl bg-white border border-[#E6DFC8] p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Where it lives</span>
              </div>
              <p className="text-base text-[#172B24] leading-relaxed">{species.habitat}</p>
            </div>

            {/* Verified Real Wildlife Call (shown only for species with open-licensed recordings) */}
            <AnimalCallPlayer speciesId={species.id} speciesName={species.name} />

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={`/tree?focus=${encodeURIComponent(species.id)}`}
                className="inline-flex items-center justify-center gap-2 px-5 h-12 rounded-2xl bg-[#15803D] text-white font-semibold text-sm hover:bg-[#166534] transition-colors whitespace-nowrap"
              >
                <GitFork className="w-4 h-4" aria-hidden="true" />
                <span>Trace on Tree of Life</span>
              </Link>

              <Link
                to={`/tree?view=evolution&focus=${encodeURIComponent(species.id)}`}
                data-testid="detail-evolution-tree-link"
                className="inline-flex items-center justify-center gap-2 px-4 h-12 rounded-2xl bg-[#F2FAF6] border border-[#BBDAC8] text-[#14532D] font-semibold text-sm hover:bg-[#E3F3EA] transition-colors whitespace-nowrap"
              >
                <GitBranch className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                <span>Show common ancestors</span>
              </Link>

              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(species.id)}
                  aria-pressed={isFavorite}
                  data-testid="detail-favorite-btn"
                  className={`inline-flex items-center justify-center gap-2 px-4 h-12 rounded-2xl border font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer ${
                    isFavorite
                      ? 'bg-rose-50 border-rose-300 text-rose-800 hover:bg-rose-100'
                      : 'bg-white border-[#DFD7BF] text-[#172B24] hover:bg-[#FAF5E4]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${isFavorite ? 'fill-current text-rose-600' : 'text-rose-600'}`}
                    aria-hidden="true"
                  />
                  <span>{isFavorite ? 'Favorited' : 'Save favorite'}</span>
                </button>
              )}

              {speechAvailable && (
                <button
                  type="button"
                  onClick={handleReadAloud}
                  className="inline-flex items-center justify-center gap-2 px-4 h-12 rounded-2xl bg-white border border-[#DFD7BF] text-[#172B24] font-semibold text-sm hover:bg-[#FAF5E4] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>Read aloud</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Signature Clues & Surprising Cousin — Side-by-Side */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl bg-[#F0FDF4] border border-[#BBF7D0] p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#14532D] font-bold text-base">
              <Compass className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
              <h2>Signature clues</h2>
            </div>
            <p className="text-sm sm:text-base text-[#1F4B32] leading-relaxed">{species.clues}</p>
          </div>

          <div className="rounded-3xl bg-[#FFFBEB] border border-[#FDE68A] p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#78350F] font-bold text-base">
              <Sparkles className="w-5 h-5 text-[#D97706] shrink-0" aria-hidden="true" />
              <h2>A surprising cousin</h2>
            </div>
            <p className="text-sm sm:text-base text-[#713F12] leading-relaxed">{species.cousin}</p>
          </div>
        </section>

        {/* Its Family Tree (7 Numbered Vertical Rungs) */}
        <section aria-labelledby="family-tree-heading" className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-[#15803D]">Seven rungs</p>
            <h2
              id="family-tree-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#172B24] mt-0.5"
            >
              Its family tree
            </h2>
          </div>

          <ol className="space-y-3" data-testid="detail-family-ladder">
            {ladder.map((rung) => {
              const isFinal = rung.step === 7;
              return (
                <li key={rung.rank} className="flex items-stretch gap-3 sm:gap-4">
                  <div className="flex flex-col items-center shrink-0 pt-3">
                    <span
                      className={`w-9 h-9 rounded-full flex items-center justify-center font-display text-sm font-bold tabular-nums ${
                        isFinal
                          ? 'bg-[#15803D] text-white'
                          : 'bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]'
                      }`}
                    >
                      {rung.step}
                    </span>
                    {!isFinal && <span className="w-0.5 flex-1 bg-[#D6E8D2] mt-1.5" aria-hidden="true" />}
                  </div>

                  <div
                    className={`flex-1 rounded-3xl border px-5 py-4 ${
                      isFinal
                        ? 'bg-[#F0FDF4] border-[#86EFAC]'
                        : 'bg-white border-[#E6DFC8]'
                    }`}
                  >
                    {(() => {
                      const meta = getTaxonMeta(rung.rank, rung.value);
                      const showCommon =
                        meta?.commonName &&
                        meta.commonName.toLowerCase() !== rung.value.toLowerCase();
                      return (
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <div>
                            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#526B60]">
                              {rung.rankLabel}
                            </span>
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <span
                                className={`font-display text-xl sm:text-2xl font-bold ${
                                  isFinal ? 'text-[#15803D]' : 'text-[#172B24]'
                                } ${rung.italic ? 'italic' : ''}`}
                              >
                                {rung.value}
                              </span>
                              {showCommon && (
                                <span className="text-sm font-medium text-[#526B60]">
                                  · {meta.commonName}
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-[#4B6359] tabular-nums">
                            {isFinal
                              ? 'Just this animal'
                              : formatExploreCount(rung.remainingCount)}
                          </span>
                        </div>
                      );
                    })()}
                    <p className="text-sm text-[#4B6359] mt-1 leading-relaxed">{rung.question}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Nature's Engineering Specs */}
        <section className="rounded-3xl bg-white border border-[#E6DFC8] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#172B24] font-display text-xl font-bold">
              <Wrench className="w-5 h-5 text-[#15803D] shrink-0" aria-hidden="true" />
              <h2>Nature&apos;s Engineering</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B6359] tabular-nums">
              <Clock className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>Lineage ~{engineering.originMya} million years old</span>
            </span>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#EFEAD8] text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#5E766C]">
                Skeleton &amp; Body Heat
              </dt>
              <dd className="text-[#172B24] mt-1 leading-snug">
                {engineering.skeleton} · {engineering.thermal}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#5E766C]">
                Typical Size
              </dt>
              <dd className="text-[#172B24] mt-1 leading-snug tabular-nums">
                <strong>{engineering.sizeLabel}</strong> · {engineering.kidComparison}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wider text-[#5E766C]">
                Superpower Sense
              </dt>
              <dd className="text-[#172B24] mt-1 leading-snug">{engineering.superpowerSense}</dd>
            </div>
          </dl>

          {engineering.isLivingTimeCapsule && engineering.timeCapsuleNote && (
            <p className="pt-3 border-t border-[#EFEAD8] text-sm text-[#92400E] leading-relaxed">
              <strong>Living Time Capsule:</strong> {engineering.timeCapsuleNote}
            </p>
          )}
        </section>

        {/* Close Relatives */}
        {related.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-[#172B24]">
                Meet nearby relatives
              </h2>
              <Link
                to={`/animals?class=${encodeURIComponent(species.class)}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#15803D] hover:text-[#14532D]"
              >
                <span>All {species.class}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/animals/${rel.id}`}
                  className="group rounded-3xl bg-white border border-[#E6DFC8] overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all"
                >
                  <div className="h-36 overflow-hidden bg-[#F2EDE0]">
                    <SpeciesPortrait
                      species={rel}
                      size="lg"
                      className="!h-full !w-full !rounded-none group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3.5">
                    <p className="font-display font-bold text-sm sm:text-base text-[#172B24] group-hover:text-[#15803D] truncate">
                      {rel.name}
                    </p>
                    <p className="text-xs text-[#5E766C] truncate mt-0.5">
                      {rel.family === species.family
                        ? `Same family (${rel.family})`
                        : rel.order === species.order
                          ? `Same order (${rel.order})`
                          : `Same class (${rel.class})`}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
