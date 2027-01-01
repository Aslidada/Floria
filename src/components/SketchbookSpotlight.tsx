import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Microscope,
  Palette,
  PenTool,
  Shuffle,
} from 'lucide-react';
import { COMIC_ART_MAP } from '../utils/comicArtMap';
import {
  COMIC_BOOKS_META,
  SKETCHBOOK_COMICS,
  pickRandomComicStrip,
} from '../utils/sketchbookComics';
import type { SketchbookComicEntry } from '../utils/sketchbookComics';

export function SketchbookSpotlight() {
  const [strip, setStrip] = useState<SketchbookComicEntry | null>(() =>
    pickRandomComicStrip(SKETCHBOOK_COMICS),
  );

  if (!strip || !strip.comicImageKey || !strip.originalSketchUrl) {
    return null;
  }

  const colorArtSrc = COMIC_ART_MAP[strip.comicImageKey];
  const bookCount = COMIC_BOOKS_META.length - 1;

  const handleShuffle = () => {
    const next = pickRandomComicStrip(SKETCHBOOK_COMICS, strip.id);
    if (next) {
      setStrip(next);
    }
  };

  return (
    <section
      id="sketchbook"
      aria-label="From David's Sketchbook"
      data-testid="landing-sketchbook-spotlight"
      className="py-16 sm:py-24 bg-[#FFFDF7] border-b border-[#EBE4D1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Heading & Controls */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#15803D]">
              From David&apos;s Sketchbook · {bookCount} Comic Books · {SKETCHBOOK_COMICS.length}{' '}
              Original Strips
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#172B24] mt-1 leading-tight text-balance">
              From blue-pen doodle to Sunday comic
            </h2>
            <p className="text-base text-[#4B6359] mt-2 leading-relaxed">
              Speaking of creatures that aren&apos;t quite what they seem—every comic starts on
              paper as a hand-drawn pun by David, paired with the real biology behind the joke.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleShuffle}
              data-testid="landing-sketchbook-shuffle"
              className="inline-flex items-center gap-2 px-4 h-11 rounded-2xl bg-white border border-[#DFD7BF] text-[#172B24] text-sm font-semibold hover:bg-[#FAF5E4] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
            >
              <Shuffle className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
              <span>Shuffle strip</span>
            </button>
            <Link
              to="/lab?tab=comics"
              className="inline-flex items-center gap-1.5 px-4 h-11 rounded-2xl border border-[#15803D] text-[#15803D] text-sm font-semibold hover:bg-[#F0FDF4] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
            >
              <span>Browse all {SKETCHBOOK_COMICS.length} strips</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Soft Botanical Editorial Showcase Card */}
        <article
          data-testid="landing-sketchbook-card"
          data-strip-id={strip.id}
          className="rounded-[2rem] bg-[#FAF7EE] border border-[#E6DFC8] shadow-sm p-5 sm:p-8 space-y-6"
        >
          {/* Strip Title & Concept Header */}
          <div className="flex flex-col lg:flex-row lg:items-baseline justify-between gap-2 pb-4 border-b border-[#EAE2CC]">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#647D71]">
                {strip.seriesTitle} · Strip #{strip.issueNumber}
              </p>
              <h3
                data-testid="landing-sketchbook-title"
                className="font-display text-2xl sm:text-3xl font-bold text-[#172B24] leading-tight mt-0.5"
              >
                {strip.title}
              </h3>
            </div>
            <p className="text-sm text-[#4B6359] max-w-lg leading-relaxed">
              {strip.originalIdeaSummary}
            </p>
          </div>

          {/* Side-by-Side Original Pen Sketch -> Full-Color Comic */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 sm:gap-6 items-center">
            {/* 1. Original Blue-Pen Sketch */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4B6359]">
                <PenTool className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
                <span>1. David&apos;s original pen sketch</span>
              </div>
              <div className="relative aspect-[4/3] w-full rounded-2xl bg-[#EFEDE7] border border-[#E2DAC2] overflow-hidden p-2.5 flex items-center justify-center shadow-xs">
                <img
                  src={strip.originalSketchUrl}
                  alt={strip.originalSketchAlt ?? `Original sketch of ${strip.title}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
            </div>

            {/* Soft Botanical Arrow Connector */}
            <div className="flex items-center justify-center lg:pt-6" aria-hidden="true">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white border border-[#DFD7BF] text-[#15803D] shadow-xs">
                <ArrowRight className="hidden lg:block w-4 h-4" />
                <ArrowDown className="lg:hidden w-4 h-4" />
              </span>
            </div>

            {/* 2. Full-Color Sunday Comic */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>2. Full-color Sunday comic</span>
              </div>
              <Link
                to="/lab?tab=comics"
                aria-label={`Open ${strip.title} in David's Sketchbook Comics`}
                className="group relative block aspect-[4/3] w-full rounded-2xl bg-white border border-[#E2DAC2] overflow-hidden shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2"
              >
                <img
                  src={colorArtSrc}
                  alt={strip.comicImageAlt ?? strip.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <span className="pointer-events-none select-none absolute bottom-0 right-0 rounded-tl-lg bg-[#FFFDF7]/90 backdrop-blur-[1px] border-t border-l border-[#E2DAC2] px-2.5 py-0.5 font-display italic text-[11px] sm:text-xs text-[#574E3B] tracking-wide leading-snug">
                  — Imagined by DD
                </span>
              </Link>
            </div>
          </div>

          {/* Gentle Real-Science Peek Footer */}
          <div className="rounded-2xl bg-[#F2FBF4] border border-[#D4EEDB] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-white border border-[#CBEAD3] text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
                <Microscope className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#15803D]">
                  {strip.factCheck.verdictLabel} · {strip.factCheck.heading}
                </p>
                <p className="text-sm text-[#355044] leading-relaxed mt-0.5">
                  {strip.factCheck.summary}
                </p>
              </div>
            </div>

            <Link
              to="/lab?tab=comics"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#14532D] whitespace-nowrap shrink-0 self-start sm:self-center"
            >
              <span>Open bookshelf</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
}
