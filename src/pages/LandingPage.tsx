import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowDown,
  Shuffle,
  BookOpen,
  GitFork,
  Puzzle,
  FlaskConical,
  Search,
} from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import {
  SIGNATURE_CLUE_ITEMS,
  SURPRISING_COUSIN_ROWS,
  buildAnimalLadder,
  pickDiverseFeatured,
  pickRandomSpotlight,
} from '../utils/fieldGuide';
import { getClassPalette } from '../utils/classColors';
import { SpeciesPortrait } from '../components/SpeciesPortrait';
import { SketchbookSpotlight } from '../components/SketchbookSpotlight';

interface LandingPageProps {
  speciesList: SpeciesRecord[];
  loadState: 'loading' | 'ready' | 'error';
  onRetry: () => void;
}

const LADDER_ROW_WIDTHS = [
  'lg:w-full',
  'lg:w-[92%]',
  'lg:w-[84%]',
  'lg:w-[76%]',
  'lg:w-[68%]',
  'lg:w-[60%]',
  'lg:w-[52%]',
];

const LADDER_ROW_TONES = [
  'bg-[#F2FBF4] border-[#D8F2DE] text-[#172B24]',
  'bg-[#E6F8EA] border-[#C3ECCD] text-[#172B24]',
  'bg-[#D8F3DE] border-[#A9E4B9] text-[#172B24]',
  'bg-[#C6EDD0] border-[#8DD9A2] text-[#143324]',
  'bg-[#B1E5BF] border-[#70CC8C] text-[#123121]',
  'bg-[#98DBA9] border-[#52BC74] text-[#0E2B1C]',
  'bg-[#15803D] border-[#14532D] text-white',
];

const MARQUEE_STEPS = [
  'Kingdom',
  'Phylum',
  'Class',
  'Order',
  'Family',
  'Genus',
  'Species',
];

export function LandingPage({ speciesList, loadState, onRetry }: LandingPageProps) {
  const [spotlightId, setSpotlightId] = useState<string | null>(null);
  const [featuredIds, setFeaturedIds] = useState<string[]>([]);
  const [cluePhotoIds, setCluePhotoIds] = useState<string[]>([]);
  const [heroParallaxY, setHeroParallaxY] = useState(0);

  // Pick fresh random animals on first load — never anchored to one single species
  useEffect(() => {
    if (speciesList.length === 0) return;
    if (!spotlightId) {
      const picked = pickRandomSpotlight(speciesList);
      if (picked) setSpotlightId(picked.id);
    }
    if (featuredIds.length === 0) {
      const picked4 = pickDiverseFeatured(speciesList, 4, spotlightId ? [spotlightId] : []);
      setFeaturedIds(picked4.map((s) => s.id));
    }
    if (cluePhotoIds.length === 0) {
      const pickedClues = pickDiverseFeatured(speciesList, 4);
      setCluePhotoIds(pickedClues.map((s) => s.id));
    }
  }, [speciesList, spotlightId, featuredIds.length, cluePhotoIds.length]);

  // Subtle GPU-composited parallax on hero wildlife photo (respects reduced motion)
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const handleScroll = () => {
      const y = Math.min(window.scrollY, 500);
      setHeroParallaxY(Math.round(y * 0.06));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const spotlight = useMemo(() => {
    if (speciesList.length === 0) return null;
    return speciesList.find((s) => s.id === spotlightId) ?? speciesList[0];
  }, [speciesList, spotlightId]);

  const featuredAnimals = useMemo(() => {
    const byId = new Map(speciesList.map((s) => [s.id, s]));
    const resolved = featuredIds
      .map((id) => byId.get(id))
      .filter((s): s is SpeciesRecord => Boolean(s));
    return resolved.length === 4 ? resolved : speciesList.slice(0, 4);
  }, [speciesList, featuredIds]);

  const clueShowcaseAnimals = useMemo(() => {
    const byId = new Map(speciesList.map((s) => [s.id, s]));
    const resolved = cluePhotoIds
      .map((id) => byId.get(id))
      .filter((s): s is SpeciesRecord => Boolean(s));
    return resolved.length === 4 ? resolved : speciesList.slice(4, 8);
  }, [speciesList, cluePhotoIds]);

  const ladderRungs = useMemo(
    () => (spotlight ? buildAnimalLadder(spotlight, speciesList) : []),
    [spotlight, speciesList],
  );

  const handleShuffleSpotlight = () => {
    const next = pickRandomSpotlight(speciesList, spotlight?.id);
    if (next) setSpotlightId(next.id);
  };

  const handleShuffleFeatured = () => {
    const next4 = pickDiverseFeatured(
      speciesList,
      4,
      spotlight ? [spotlight.id, ...featuredIds] : featuredIds,
    );
    if (next4.length > 0) setFeaturedIds(next4.map((s) => s.id));
  };

  return (
    <main className="flex-1">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFDF7] via-[#FFFDF7] to-[#F8F6EC] pt-8 pb-14 sm:pt-12 sm:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy & Clear Purpose */}
            <div className="lg:col-span-6 space-y-6">
              <p
                className="text-sm font-semibold tracking-wide text-[#15803D] animate-hero-rise"
                style={{ animationDelay: '0ms' }}
              >
                Welcome to David&apos;s Wild World · A free wildlife guide &amp; science lab
              </p>

              <h1
                className="font-display font-bold tracking-tight text-[#172B24] leading-[1.08] animate-hero-rise"
                style={{
                  fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)',
                  textWrap: 'balance',
                  animationDelay: '70ms',
                }}
              >
                Every animal has a family tree.{' '}
                <span className="text-[#16A34A]">Let&apos;s explore it.</span>
              </h1>

              <p
                className="text-base sm:text-lg text-[#425A50] leading-relaxed max-w-xl animate-hero-rise"
                style={{ animationDelay: '140ms' }}
              >
                Browse {speciesList.length || 355} curated animals—or search open wildlife databases
                for almost any creature on Earth. Climb their seven-rung ladder, trace common
                ancestors on a living tree, collect Field Passport stamps, and dive into Discovery
                Lab mysteries and Sketchbook Comics.
              </p>

              <div
                className="flex flex-wrap items-center gap-3.5 pt-1 animate-hero-rise"
                style={{ animationDelay: '210ms' }}
              >
                <Link
                  to="/animals"
                  className="inline-flex items-center justify-center gap-2 px-6 h-13 rounded-2xl bg-[#15803D] text-white font-semibold text-base shadow-sm hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2"
                >
                  <span>Explore {speciesList.length || 355} animals</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={handleShuffleSpotlight}
                  disabled={loadState !== 'ready'}
                  className="inline-flex items-center justify-center gap-2 px-5 h-13 rounded-2xl bg-white border border-[#DFD7BF] text-[#172B24] font-semibold text-sm sm:text-base hover:bg-[#FAF5E4] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
                >
                  <Shuffle className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                  <span>Shuffle animal</span>
                </button>

                <a
                  href="#ladder"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#14532D] px-2 py-2 whitespace-nowrap"
                >
                  <span>How the ladder works</span>
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              {/* Desktop Stats Row */}
              <div className="hidden lg:grid grid-cols-3 gap-6 pt-6 mt-2 border-t border-[#EBE4D1] max-w-lg">
                <div>
                  <p className="font-display text-2xl font-bold text-[#172B24] tabular-nums">
                    {speciesList.length > 0 ? speciesList.length : 355}+
                  </p>
                  <p className="text-xs font-medium text-[#526B60] mt-0.5">
                    Curated guide + wild search
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#172B24] tabular-nums">7</p>
                  <p className="text-xs font-medium text-[#526B60] mt-0.5">
                    Rungs on every ladder
                  </p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#172B24] tabular-nums">0</p>
                  <p className="text-xs font-medium text-[#526B60] mt-0.5">
                    Logins or emails needed
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Random Wildlife Spotlight + Floating 7-Rung Ladder Card */}
            <div className="lg:col-span-6 relative">
              {loadState === 'loading' ? (
                <div className="w-full h-[364px] sm:h-[480px] rounded-[2rem] bg-[#F2EDE0] animate-pulse" />
              ) : loadState === 'error' ? (
                <div className="w-full rounded-[2rem] bg-white border border-rose-200 p-8 text-center space-y-3">
                  <p className="font-display text-xl font-semibold text-[#172B24]">
                    Could not load the animal collection
                  </p>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="px-5 h-11 rounded-2xl bg-[#15803D] text-white text-sm font-semibold cursor-pointer"
                  >
                    Try again
                  </button>
                </div>
              ) : spotlight ? (
                <div className="relative pb-6 sm:pb-10 lg:pl-8">
                  <Link
                    to={`/animals/${spotlight.id}`}
                    aria-label={`Open ${spotlight.name} profile`}
                    className="block group relative rounded-[2rem] overflow-hidden border border-[#E6DFC8] shadow-md bg-[#F2EDE0]"
                    style={{
                      transform: `translate3d(0, ${heroParallaxY}px, 0)`,
                      transition: 'transform 160ms ease-out',
                    }}
                  >
                    <SpeciesPortrait
                      species={spotlight}
                      size="lg"
                      priority
                      className="!h-[340px] sm:!h-[440px] !rounded-none group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 right-5 left-5 sm:left-auto text-right">
                      <p className="text-xs font-medium text-white/85">Random spotlight</p>
                      <p className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
                        {spotlight.name}
                      </p>
                    </div>
                  </Link>

                  {/* Floating 7-Rung Ladder Card (Desktop/Tablet overlay, mobile stacked neatly) */}
                  <div
                    data-testid="hero-spotlight-ladder"
                    className="mt-4 sm:mt-0 sm:absolute sm:bottom-0 sm:left-0 w-full sm:w-[276px] rounded-3xl bg-white/97 backdrop-blur-sm border border-[#E5DEC9] shadow-xl p-4 sm:p-5 sm:animate-gentle-bob"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#EFEAD8]">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[#15803D]">
                          Random animal ladder
                        </p>
                        <p className="font-display font-bold text-base text-[#172B24] truncate">
                          {spotlight.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleShuffleSpotlight}
                        aria-label="Show another random animal"
                        className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] hover:bg-[#DCFCE7] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
                      >
                        <Shuffle className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>

                    <ol className="space-y-1.5 text-xs">
                      {ladderRungs.map((rung) => {
                        const isFinal = rung.step === 7;
                        return (
                          <li
                            key={rung.rank}
                            className="flex items-baseline justify-between gap-3"
                          >
                            <span className="text-[#667D72] font-medium shrink-0">
                              {rung.rankLabel}
                            </span>
                            <span
                              className={`text-right truncate ${
                                isFinal
                                  ? 'font-display italic font-semibold text-[#15803D]'
                                  : rung.italic
                                    ? 'font-display italic font-medium text-[#172B24]'
                                    : 'font-semibold text-[#172B24]'
                              }`}
                            >
                              {rung.value}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* 2. FOUR WAYS TO EXPLORE (Purpose immediately evident!) */}
          <div className="mt-12 sm:mt-16">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-sm font-semibold text-[#15803D]">Four ways to explore</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#172B24] mt-0.5">
                  Pick how you want to discover life on Earth
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                to="/animals"
                className="group rounded-3xl bg-[#F0F9FF] border border-[#BAE6FD] p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
              >
                <div className="space-y-2.5">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#0284C7] text-white">
                    <BookOpen className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#0C4A6E]">
                    Field Guide &amp; Wild Search
                  </h3>
                  <p className="text-sm text-[#1E5673] leading-relaxed">
                    Filter {speciesList.length || 355} curated animals by Class, Order, or
                    Favorites—or search open wildlife databases for nearly any species on Earth.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] group-hover:translate-x-0.5 transition-transform">
                  <span>Browse &amp; search</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>

              <Link
                to="/tree"
                className="group rounded-3xl bg-[#F0FDF4] border border-[#BBF7D0] p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
              >
                <div className="space-y-2.5">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#16A34A] text-white">
                    <GitFork className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#14532D]">
                    Interactive Tree of Life
                  </h3>
                  <p className="text-sm text-[#1F5C38] leading-relaxed">
                    Switch between School Classification and Common Ancestors, compare any two
                    animals, preview wild discoveries, and rewind 600M years with the Time Machine.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] group-hover:translate-x-0.5 transition-transform">
                  <span>Open the tree</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>

              <Link
                to="/tree?mode=build"
                className="group rounded-3xl bg-[#FFFBEB] border border-[#FDE68A] p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
              >
                <div className="space-y-2.5">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#D97706] text-white">
                    <Puzzle className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#78350F]">
                    Build the Branch Game
                  </h3>
                  <p className="text-sm text-[#854D14] leading-relaxed">
                    Read real biological clues, place mystery animals onto their true branch of the
                    family tree, and unlock Field Passport badges.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B45309] group-hover:translate-x-0.5 transition-transform">
                  <span>Play the game</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>

              <Link
                to="/lab"
                className="group rounded-3xl bg-[#FFF1F2] border border-[#FECDD3] p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 hover:shadow-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48]"
              >
                <div className="space-y-2.5">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#E11D48] text-white">
                    <FlaskConical className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#881337]">
                    Discovery Lab &amp; David&apos;s Comics
                  </h3>
                  <p className="text-sm text-[#9F1D45] leading-relaxed">
                    Run Mystery Specimen scanners, explore Evolution Plot-Twists, steer evolutionary
                    forks, and flip through David&apos;s 34 original Sketchbook Comics.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#BE123C] group-hover:translate-x-0.5 transition-transform">
                  <span>Enter the lab</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DECORATIVE MARQUEE BAND */}
      <div
        aria-hidden="true"
        className="w-full overflow-hidden bg-[#15803D] text-[#FFFDF7] py-4 select-none"
      >
        <div className="flex w-max animate-taxonomy-marquee">
          {[0, 1, 2, 3].map((repeatIdx) => (
            <div key={repeatIdx} className="flex items-center gap-8 px-4">
              {MARQUEE_STEPS.map((step) => (
                <span
                  key={`${repeatIdx}-${step}`}
                  className="inline-flex items-center gap-8 font-display text-xl sm:text-2xl font-semibold tracking-tight whitespace-nowrap"
                >
                  <span>{step}</span>
                  <span className="text-[#86EFAC]">↓</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 4. FEATURED RANDOM ANIMALS (STAGGERED 4-CARD SHOWCASE) */}
      <section className="py-16 sm:py-24 bg-[#FFFDF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#15803D]">Random from the collection</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B24] mt-1 leading-tight">
                Meet four wildly different creatures
              </h2>
              <p className="text-base text-[#4B6359] mt-2 leading-relaxed">
                Drawn randomly from four separate Classes. Can you spot what clues put each one in
                its family before you open its page?
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleShuffleFeatured}
                className="inline-flex items-center gap-2 px-4 h-11 rounded-2xl bg-white border border-[#DFD7BF] text-[#172B24] text-sm font-semibold hover:bg-[#FAF5E4] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                <span>Shuffle four</span>
              </button>
              <Link
                to="/animals"
                className="inline-flex items-center gap-1.5 px-4 h-11 rounded-2xl border border-[#15803D] text-[#15803D] text-sm font-semibold hover:bg-[#F0FDF4] transition-colors whitespace-nowrap"
              >
                <span>See every animal</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredAnimals.map((animal, idx) => {
              const palette = getClassPalette(animal.class);
              const staggerClass = idx === 1 || idx === 3 ? 'lg:mt-8' : '';
              return (
                <Link
                  key={animal.id}
                  to={`/animals/${animal.id}`}
                  className={`group block ${staggerClass} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] rounded-3xl`}
                >
                  <div className="overflow-hidden rounded-3xl border border-[#E6DFC8] bg-[#F3EFE2] aspect-[3/4]">
                    <SpeciesPortrait
                      species={animal}
                      size="lg"
                      className="!h-full !w-full !rounded-none group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="mt-3 px-1">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[#172B24] group-hover:text-[#15803D] transition-colors leading-snug">
                      {animal.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#526B60] mt-0.5 truncate">
                      <span className="font-semibold" style={{ color: palette.hexInk }}>
                        {animal.class}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 text-[#B7C2BC]">
                        ·
                      </span>
                      <span>Order {animal.order}</span>
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. THE 7-RUNG LADDER (DYNAMIC FOR CURRENT RANDOM ANIMAL) */}
      <section id="ladder" className="py-16 sm:py-24 bg-[#F4F8EF] border-y border-[#E3ECD8]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#15803D]">How the ladder works</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B24] mt-1 leading-tight">
                Seven rungs, from every animal down to just one
              </h2>
              <p className="text-base text-[#425A50] mt-2 leading-relaxed">
                Every &ldquo;yes&rdquo; narrows the crowd. Right now you&apos;re climbing the ladder
                for{' '}
                <strong className="font-semibold text-[#15803D]">
                  {spotlight ? spotlight.name : 'a random animal'}
                </strong>
                —shuffle to watch it adapt to any creature!
              </p>
            </div>

            <button
              type="button"
              onClick={handleShuffleSpotlight}
              className="inline-flex items-center gap-2 px-4 h-11 rounded-2xl bg-white border border-[#CFE0C3] text-[#172B24] text-sm font-semibold hover:bg-[#ECF7E6] transition-colors self-start sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>Try another animal</span>
            </button>
          </div>

          <ol className="flex flex-col items-center gap-3">
            {ladderRungs.map((rung, idx) => {
              const isFinal = rung.step === 7;
              return (
                <li
                  key={rung.rank}
                  className={`w-full ${LADDER_ROW_WIDTHS[idx]} rounded-3xl border px-5 py-4 sm:px-6 sm:py-5 transition-all ${LADDER_ROW_TONES[idx]}`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span
                        className={`font-display text-sm font-bold tabular-nums shrink-0 ${
                          isFinal ? 'text-[#BBF7D0]' : 'text-[#15803D]'
                        }`}
                      >
                        0{rung.step}.
                      </span>
                      <div className="min-w-0">
                        <span
                          className={`text-xs font-semibold mr-2 ${
                            isFinal ? 'text-[#DCFCE7]' : 'text-[#3F5F4F]'
                          }`}
                        >
                          {rung.rankLabel}
                        </span>
                        <span
                          className={`font-display text-lg sm:text-xl font-bold ${
                            rung.italic ? 'italic' : ''
                          }`}
                        >
                          {rung.value}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-semibold tabular-nums shrink-0 ${
                        isFinal ? 'text-[#FDE047]' : 'text-[#2E5942]'
                      }`}
                    >
                      {rung.remainingCount === 1
                        ? 'Just 1 animal'
                        : `${rung.remainingCount} in guide`}
                    </span>
                  </div>
                  <p
                    className={`mt-1.5 text-sm leading-relaxed sm:pl-8 ${
                      isFinal ? 'text-[#ECFDF3]' : 'text-[#334F43]'
                    }`}
                  >
                    {rung.question}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 6. SIGNATURE CLUES SECTION */}
      <section id="clues" className="py-16 sm:py-24 bg-[#FFFDF7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Diverse 2x2 Real Wildlife Clues Photo Grid */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
              {clueShowcaseAnimals.map((sp, i) => (
                <Link
                  key={sp.id}
                  to={`/animals/${sp.id}`}
                  className={`group relative overflow-hidden rounded-3xl border border-[#E6DFC8] bg-[#F3EFE2] aspect-square ${
                    i % 2 === 1 ? 'mt-4' : ''
                  }`}
                >
                  <SpeciesPortrait
                    species={sp}
                    size="lg"
                    className="!h-full !w-full !rounded-none group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent" />
                  <span className="absolute bottom-2.5 left-3 right-3 text-xs font-semibold text-white truncate">
                    {sp.name}
                  </span>
                </Link>
              ))}
            </div>

            {/* Right: Detective Clues List */}
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-[#15803D]">Signature clues</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B24] mt-1 leading-tight">
                Look closely, like a real taxonomist
              </h2>
              <p className="text-base text-[#4B6359] mt-2 leading-relaxed max-w-2xl">
                Scientists don&apos;t guess where an animal belongs—they inspect real physical clues
                from skin to skeleton. Here are four questions to ask about any creature you meet:
              </p>

              <dl className="mt-8 divide-y divide-[#E7E0CC] border-t border-[#E7E0CC]">
                {SIGNATURE_CLUE_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-start"
                  >
                    <dt className="sm:col-span-5 font-display text-lg font-bold text-[#172B24] leading-snug">
                      {item.question}
                    </dt>
                    <dd className="sm:col-span-7 text-sm sm:text-[15px] text-[#425A50] leading-relaxed">
                      {item.answer}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SURPRISING COUSINS — DARK TWILIGHT SECTION */}
      <section
        id="cousins"
        className="py-16 sm:py-24 bg-[#0F2933] text-[#F8FAF9]"
        data-testid="dark-cousins-section"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-[#86EFAC] tracking-wide">Surprising cousins</p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white mt-1.5 leading-[1.1]">
              Looks can fool you. Family trees don&apos;t.
            </h2>
            <p className="text-base text-[#BBD0D6] mt-3 leading-relaxed">
              Tap any pair below to jump straight into the Tree of Life and watch their true shared
              branch grow!
            </p>
          </div>

          <div className="divide-y divide-white/12 border-y border-white/12">
            {SURPRISING_COUSIN_ROWS.map((row) => (
              <div
                key={row.id}
                className="py-6 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap lg:flex-nowrap items-baseline gap-x-3 gap-y-1">
                    <Link
                      to={`/animals/${row.subjectId}`}
                      className="font-display text-2xl sm:text-3xl font-bold text-white hover:text-[#FACC15] transition-colors shrink-0"
                    >
                      {row.subjectName}
                    </Link>

                    <span
                      aria-hidden="true"
                      className="hidden lg:block flex-1 border-b border-dashed border-white/30 mx-2 translate-y-[-4px]"
                    />

                    <span className="text-sm sm:text-base text-[#9DC1CA] font-medium shrink-0">
                      is closer to
                    </span>

                    <span
                      aria-hidden="true"
                      className="hidden lg:block flex-1 border-b border-dashed border-white/30 mx-2 translate-y-[-4px]"
                    />

                    <Link
                      to={`/animals/${row.closerId}`}
                      className="font-display text-2xl sm:text-3xl font-bold text-[#FACC15] hover:text-[#FDE047] transition-colors shrink-0"
                    >
                      {row.closerName}
                    </Link>

                    <span className="text-sm sm:text-base text-[#9DC1CA] shrink-0">
                      ({row.notClosestLabel})
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#B7CFD6] mt-1.5">{row.whyFact}</p>
                </div>

                <Link
                  to={`/tree?compare=${row.subjectId},${row.closerId}`}
                  className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-2xl bg-[#FACC15] text-[#0F2933] text-sm font-bold hover:bg-[#FDE047] transition-colors whitespace-nowrap shrink-0 self-start lg:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F2933]"
                >
                  <span>Compare on Tree</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. ACT 3 — FROM DAVID'S SKETCHBOOK (PLAYFUL PAYOFF AFTER SURPRISING COUSINS) */}
      <SketchbookSpotlight />

      {/* 9. CLOSING CTA */}
      <section className="py-20 sm:py-28 bg-gradient-to-b from-[#FFFDF7] to-[#F6F1DF]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <h2
            className="font-display font-bold text-[#172B24] leading-[1.08]"
            style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.5rem)', textWrap: 'balance' }}
          >
            Pick an animal. Climb its ladder.
          </h2>
          <p className="text-base sm:text-lg text-[#425A50] leading-relaxed max-w-xl mx-auto">
            Built for classrooms and kitchen tables alike. Create private local Explorer Profiles,
            save favorites, collect Field Passport stamps, or look up wild animals—with zero
            accounts required.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <Link
              to="/animals"
              className="inline-flex items-center justify-center gap-2 px-7 h-13 rounded-2xl bg-[#15803D] text-white font-semibold text-base shadow-sm hover:bg-[#166534] transition-colors whitespace-nowrap"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Explore {speciesList.length || 355} animals</span>
            </Link>
            <Link
              to="/tree"
              className="inline-flex items-center justify-center gap-2 px-6 h-13 rounded-2xl bg-white border border-[#DFD7BF] text-[#172B24] font-semibold text-base hover:bg-[#FAF5E4] transition-colors whitespace-nowrap"
            >
              <GitFork className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>Open Tree of Life</span>
            </Link>
            <Link
              to="/lab?tab=comics"
              className="inline-flex items-center justify-center gap-2 px-6 h-13 rounded-2xl bg-white border border-[#DFD7BF] text-[#172B24] font-semibold text-base hover:bg-[#FAF5E4] transition-colors whitespace-nowrap"
            >
              <FlaskConical className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>Browse Sketchbook</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
