import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Expand,
  GitCompareArrows,
  ImageOff,
  Lightbulb,
  Microscope,
  Palette,
  PenTool,
  X,
} from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import jerseyDevilComicImg from '../assets/images/comic_jersey_devil_v3_1798569618205.jpg';
import mothManequinComicImg from '../assets/images/comic_moth_manequin_1798570631713.jpg';
import chupaCobraComicImg from '../assets/images/comic_chupa_cob_ra_1798570631992.jpg';
import bigtoeComicImg from '../assets/images/comic_bigtoe_1798570633032.jpg';
import logNessComicImg from '../assets/images/comic_log_ness_monster_1798570634106.jpg';
import phanThumbComicImg from '../assets/images/comic_phan_thumb_1798570635793.jpg';
import cracKenComicImg from '../assets/images/comic_crack_en_1798570636380.jpg';
import tyrannosaurusRocksComicImg from '../assets/images/comic_tyrannosaurus_rocks_v2_1798569735729.jpg';
import tricerMopsComicImg from '../assets/images/comic_tricer_mops_1798571026626.jpg';
import diplodCustardComicImg from '../assets/images/comic_diplod_custard_1798571027765.jpg';
import stagOsaurusComicImg from '../assets/images/comic_stag_osaurus_1798571029580.jpg';
import pearAsaurolophusComicImg from '../assets/images/comic_pear_asaurolophus_1798571032220.jpg';
import paKeyCephalosaurusComicImg from '../assets/images/comic_pa_key_cephalosaurus_1798571032283.jpg';
import ankIsleOsaurusComicImg from '../assets/images/comic_ank_isle_osaurus_1798571031621.jpg';
import woollyHamockComicImg from '../assets/images/comic_woolly_hamock_1798571210373.jpg';
import saberToothedMatComicImg from '../assets/images/comic_saber_toothed_mat_1798571211220.jpg';
import gasTornisComicImg from '../assets/images/comic_gas_tornis_1798571216376.jpg';
import megGallOdonComicImg from '../assets/images/comic_meg_gall_odon_1798571215625.jpg';
import liverYatanComicImg from '../assets/images/comic_liver_yatan_1798571215219.jpg';
import tieTanoBoaComicImg from '../assets/images/comic_tie_tano_boa_1798571218789.jpg';
import {
  COMIC_SERIES_META,
  SKETCHBOOK_COMICS,
  canComparePair,
  filterComicsBySeries,
  getOriginalTabLabel,
  getSeriesCounts,
  hasColorComic,
  hasOriginalSketch,
  resolveRelatedSpecies,
} from '../utils/sketchbookComics';
import type {
  ColorComicArtKey,
  ComicSeriesId,
  SketchbookComicEntry,
} from '../utils/sketchbookComics';

const COMIC_ART_MAP: Record<ColorComicArtKey, string> = {
  'jersey-devil': jerseyDevilComicImg,
  'moth-manequin': mothManequinComicImg,
  'chupa-cob-ra': chupaCobraComicImg,
  bigtoe: bigtoeComicImg,
  'log-ness-monster': logNessComicImg,
  'phan-thumb': phanThumbComicImg,
  'crack-en': cracKenComicImg,
  'tyrannosaurus-rocks': tyrannosaurusRocksComicImg,
  'tricer-mops': tricerMopsComicImg,
  'diplod-custard': diplodCustardComicImg,
  'stag-osaurus': stagOsaurusComicImg,
  'pear-asaurolophus': pearAsaurolophusComicImg,
  'pa-key-cephalosaurus': paKeyCephalosaurusComicImg,
  'ank-isle-osaurus': ankIsleOsaurusComicImg,
  'woolly-hamock': woollyHamockComicImg,
  'saber-toothed-mat': saberToothedMatComicImg,
  'gas-tornis': gasTornisComicImg,
  'meg-gall-odon': megGallOdonComicImg,
  'liver-yatan': liverYatanComicImg,
  'tie-tano-boa': tieTanoBoaComicImg,
};

type CardViewMode = 'comic' | 'original';

interface ZoomState {
  comic: SketchbookComicEntry;
  view: CardViewMode;
}

interface SketchbookComicsLabProps {
  speciesList: SpeciesRecord[];
  onOpenSpecies: (species: SpeciesRecord) => void;
  onCompareOnTree: (firstId: string, secondId: string) => void;
}

export function SketchbookComicsLab({
  speciesList,
  onOpenSpecies,
  onCompareOnTree,
}: SketchbookComicsLabProps) {
  const [selectedSeries, setSelectedSeries] = useState<ComicSeriesId>('all');
  const [cardViews, setCardViews] = useState<Record<string, CardViewMode>>({});
  const [openFlapIds, setOpenFlapIds] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [zoomState, setZoomState] = useState<ZoomState | null>(null);

  const seriesCounts = useMemo(() => getSeriesCounts(SKETCHBOOK_COMICS), []);
  const visibleComics = useMemo(
    () => filterComicsBySeries(SKETCHBOOK_COMICS, selectedSeries),
    [selectedSeries],
  );

  // Close lightbox with Escape key
  useEffect(() => {
    if (!zoomState) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setZoomState(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomState]);

  const setCardView = (comicId: string, view: CardViewMode) => {
    setCardViews((prev) => ({
      ...prev,
      [comicId]: view,
    }));
  };

  const toggleFlap = (comicId: string) => {
    setOpenFlapIds((prev) => ({
      ...prev,
      [comicId]: !prev[comicId],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Sunday Funnies Sketchbook Masthead & 3-Series Filter */}
      <section
        aria-label="Sketchbook Comics header"
        className="rounded-3xl bg-[#FAF4E3] border-2 border-[#1E293B] shadow-[4px_4px_0_#1E293B] px-5 py-5 sm:px-7 sm:py-6 space-y-4"
      >
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#9A3412]">
            <span>Sunday Funnies</span>
            <span aria-hidden="true">·</span>
            <span>3 Sketchbook Series · 20 Original Strips</span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#172B24] tracking-tight text-balance">
            Sketchbook Comics
          </h3>
          <p className="text-sm text-[#4B5563] leading-relaxed">
            Every creature pun from the sketchbook—flip between Color Comic and Original Sketch on
            every strip, and lift the science flap below any drawing for the real taxonomy.
          </p>
        </div>

        {/* Series Filter Segmented Buttons */}
        <div
          role="group"
          aria-label="Filter comics by series"
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-[#D8CEB3]"
        >
          {COMIC_SERIES_META.map((series) => {
            const isActive = selectedSeries === series.id;
            const count = seriesCounts[series.id];
            return (
              <button
                key={series.id}
                type="button"
                aria-pressed={isActive}
                data-testid={`comic-series-${series.id}`}
                onClick={() => setSelectedSeries(series.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                  isActive
                    ? 'bg-[#172B24] text-white'
                    : 'text-[#374151] hover:bg-[#F3EFE0] hover:text-[#172B24]'
                }`}
              >
                <span>{series.label}</span>
                <span
                  className={`tabular-nums text-xs ${
                    isActive ? 'text-amber-300' : 'text-[#6B7280]'
                  }`}
                >
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Clean 2-Column Sunday Comic Cards */}
      <div
        className={`grid gap-7 items-start ${
          visibleComics.length === 1 ? 'grid-cols-1 max-w-2xl mx-auto' : 'grid-cols-1 lg:grid-cols-2'
        }`}
      >
        {visibleComics.map((comic) => {
          const hasColor = hasColorComic(comic);
          const defaultView: CardViewMode = hasColor ? 'comic' : 'original';
          const activeView: CardViewMode = cardViews[comic.id] ?? defaultView;
          const isFlapOpen = Boolean(openFlapIds[comic.id]);
          const comicArtSrc = comic.comicImageKey ? COMIC_ART_MAP[comic.comicImageKey] : undefined;
          const comicArtFailed = Boolean(failedImages[`comic:${comic.id}`]);
          const sketchFailed = Boolean(failedImages[`sketch:${comic.id}`]);
          const hasSketch = hasOriginalSketch(comic) && !sketchFailed;
          const originalTabLabel = getOriginalTabLabel(comic);
          const relatedSpecies = resolveRelatedSpecies(comic, speciesList);
          const hasComparePair = canComparePair(comic.factCheck.comparePair, speciesList);

          return (
            <article
              key={comic.id}
              data-testid={`comic-card-${comic.id}`}
              className="rounded-3xl bg-[#FFFDF7] border-2 border-[#1E293B] shadow-[5px_5px_0_#1E293B] overflow-hidden flex flex-col"
            >
              {/* Classic Comic Strip Header Bar with In-Card View Switcher */}
              <div className="px-5 py-4 bg-[#FEF9E7] border-b-2 border-[#1E293B] space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#92400E]">
                      <span>{comic.seriesTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Strip #{comic.issueNumber}</span>
                    </div>
                    <h4 className="font-display text-xl sm:text-2xl font-bold text-[#172B24] leading-tight mt-0.5">
                      {comic.title}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => setZoomState({ comic, view: activeView })}
                    aria-label={`Full view of ${comic.title}`}
                    className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-xl bg-white border border-[#1E293B]/25 text-xs font-semibold text-[#172B24] hover:bg-[#F3EFE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  >
                    <Expand className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Full view</span>
                  </button>
                </div>

                {/* In-Card Switcher when both Color Comic & Original exist, or clean Sketchbook indicator */}
                {hasColor ? (
                  <div
                    role="group"
                    aria-label={`View mode for ${comic.title}`}
                    className="inline-flex items-center p-1 rounded-xl bg-white border border-[#1E293B]/20 gap-1"
                  >
                    <button
                      type="button"
                      aria-pressed={activeView === 'comic'}
                      data-testid={`view-comic-${comic.id}`}
                      onClick={() => setCardView(comic.id, 'comic')}
                      className={`inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                        activeView === 'comic'
                          ? 'bg-[#172B24] text-white'
                          : 'text-[#374151] hover:bg-[#F3EFE0] hover:text-[#172B24]'
                      }`}
                    >
                      <Palette className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Color Comic</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={activeView === 'original'}
                      data-testid={`view-original-${comic.id}`}
                      onClick={() => setCardView(comic.id, 'original')}
                      className={`inline-flex items-center gap-1.5 px-3 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                        activeView === 'original'
                          ? 'bg-[#172B24] text-white'
                          : 'text-[#374151] hover:bg-[#F3EFE0] hover:text-[#172B24]'
                      }`}
                    >
                      {hasSketch ? (
                        <PenTool className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      ) : (
                        <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{originalTabLabel}</span>
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1E3A8A]">
                    <PenTool className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Original Hand-Drawn Sketch</span>
                  </div>
                )}
              </div>

              {/* Single Clean Comic Panel Stage */}
              <div className="p-4 sm:p-5 bg-[#F8F3E4] comic-halftone-paper">
                {activeView === 'comic' && comicArtSrc ? (
                  <button
                    type="button"
                    onClick={() => setZoomState({ comic, view: 'comic' })}
                    aria-label={`Enlarge color comic of ${comic.title}`}
                    className="group relative block w-full rounded-2xl bg-[#FFFDF7] border-2 border-[#1E293B] overflow-hidden cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
                  >
                    {comicArtFailed ? (
                      <div className="aspect-[4/3] w-full flex flex-col items-center justify-center gap-2 bg-[#F3EFE0] text-[#4B6359] p-6 text-center">
                        <ImageOff className="w-7 h-7" aria-hidden="true" />
                        <p className="font-display text-lg font-semibold text-[#172B24]">
                          {comic.title}
                        </p>
                        <p className="text-xs">Comic illustration could not be loaded.</p>
                      </div>
                    ) : (
                      <div className="aspect-[4/3] w-full bg-[#FAF6EC] flex items-center justify-center overflow-hidden">
                        <img
                          src={comicArtSrc}
                          alt={comic.comicImageAlt ?? comic.title}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [`comic:${comic.id}`]: true,
                            }))
                          }
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.015]"
                        />
                      </div>
                    )}
                  </button>
                ) : hasSketch && comic.originalSketchUrl ? (
                  <button
                    type="button"
                    onClick={() => setZoomState({ comic, view: 'original' })}
                    aria-label={`Enlarge original sketch of ${comic.title}`}
                    className="group relative block w-full rounded-2xl bg-[#ECEBE6] border-2 border-[#1E293B] overflow-hidden cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
                  >
                    <div className="aspect-[4/3] w-full bg-[#ECEBE6] flex items-center justify-center p-2">
                      <img
                        src={comic.originalSketchUrl}
                        alt={comic.originalSketchAlt ?? `Original sketch of ${comic.title}`}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [`sketch:${comic.id}`]: true,
                          }))
                        }
                        className="w-full h-full object-contain rounded-md transition-transform duration-200 group-hover:scale-[1.015]"
                      />
                    </div>
                  </button>
                ) : (
                  <div className="aspect-[4/3] w-full rounded-2xl bg-[#FEFCE8] border-2 border-[#1E293B] p-6 flex flex-col justify-center items-center text-center space-y-2.5">
                    <Lightbulb className="w-6 h-6 text-[#9A3412]" aria-hidden="true" />
                    <p className="font-display text-lg font-bold text-[#172B24]">
                      Original Idea: &ldquo;{comic.title}&rdquo;
                    </p>
                    <p className="text-sm text-[#374151] leading-relaxed max-w-md">
                      {comic.originalIdeaSummary}
                    </p>
                  </div>
                )}

                <p className="mt-2.5 text-xs text-[#5B5443] text-center">
                  {comic.originalIdeaSummary}
                </p>
              </div>

              {/* Hinged Collapsible "Real Taxonomist Fact-Check" Flap */}
              <div className="border-t-2 border-dashed border-[#1E293B]/35 bg-[#FFFDF7]">
                <button
                  type="button"
                  aria-expanded={isFlapOpen}
                  aria-controls={`fact-flap-${comic.id}`}
                  data-testid={`flap-toggle-${comic.id}`}
                  onClick={() => toggleFlap(comic.id)}
                  className="w-full px-5 py-3.5 min-h-[54px] flex items-center justify-between gap-3 text-left hover:bg-[#F5F9F6] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#15803D]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-[#E7F6EC] text-[#15803D] flex items-center justify-center shrink-0">
                      <Microscope className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-sm font-bold text-[#172B24] leading-snug">
                        {isFlapOpen ? 'Fold back science flap' : 'Lift the science flap'}
                      </span>
                      <span className="block text-xs text-[#4B6359] truncate">
                        {comic.factCheck.verdictLabel} · Real taxonomy behind {comic.title}
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] whitespace-nowrap shrink-0">
                    <span>{isFlapOpen ? 'Close' : 'Peek inside'}</span>
                    {isFlapOpen ? (
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    )}
                  </span>
                </button>

                {isFlapOpen && (
                  <div
                    id={`fact-flap-${comic.id}`}
                    data-testid={`flap-content-${comic.id}`}
                    className="px-5 pb-5 pt-4 bg-[#F3FAF5] border-t border-[#CBE7D4] space-y-4 animate-branch-in"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D]">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{comic.factCheck.verdictLabel}</span>
                      </div>
                      <h5 className="font-display text-lg font-bold text-[#172B24] leading-snug">
                        {comic.factCheck.heading}
                      </h5>
                      <p className="text-sm text-[#2F453C] leading-relaxed">
                        {comic.factCheck.summary}
                      </p>
                      <p className="text-sm text-[#14532D] font-medium leading-relaxed">
                        {comic.factCheck.funClue}
                      </p>
                    </div>

                    {relatedSpecies.length > 0 && (
                      <div className="space-y-2.5 pt-2.5 border-t border-[#CBE7D4]">
                        <p className="text-xs font-semibold text-[#4B6359]">
                          Inspect the real animals in our Field Guide:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {relatedSpecies.map((animal) => (
                            <button
                              key={animal.id}
                              type="button"
                              onClick={() => onOpenSpecies(animal)}
                              className="inline-flex items-center gap-2 px-3 min-h-[40px] rounded-xl bg-white border border-[#BBDCC6] text-xs sm:text-sm font-semibold text-[#172B24] hover:border-[#15803D] hover:text-[#15803D] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                            >
                              <span>{animal.name}</span>
                              <span className="text-xs font-normal text-[#5B7066]">
                                ({animal.class})
                              </span>
                            </button>
                          ))}
                        </div>

                        {hasComparePair && comic.factCheck.comparePair && (
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                onCompareOnTree(
                                  comic.factCheck.comparePair![0],
                                  comic.factCheck.comparePair![1],
                                )
                              }
                              className="inline-flex items-center gap-2 px-4 min-h-[42px] rounded-xl bg-[#15803D] text-white text-xs sm:text-sm font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-1"
                            >
                              <GitCompareArrows className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>
                                {comic.factCheck.compareLabel ?? 'Compare on Tree of Life'}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Full-Resolution Comic / Original Sketch Lightbox Dialog */}
      {zoomState && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="zoomed-sketch-title"
          className="fixed inset-0 z-50 bg-[#0F2933]/80 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setZoomState(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] rounded-3xl bg-[#FFFDF7] border-2 border-[#1E293B] shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#FEF9E7] border-b-2 border-[#1E293B] flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#92400E]">
                  {zoomState.comic.seriesTitle} · Strip #{zoomState.comic.issueNumber}
                </p>
                <h4
                  id="zoomed-sketch-title"
                  className="font-display text-xl font-bold text-[#172B24] truncate"
                >
                  {zoomState.comic.title}{' '}
                  <span className="text-sm font-normal text-[#4B5563]">
                    (
                    {zoomState.view === 'comic' && hasColorComic(zoomState.comic)
                      ? 'Color Comic'
                      : getOriginalTabLabel(zoomState.comic)}
                    )
                  </span>
                </h4>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {hasColorComic(zoomState.comic) && (
                  <div
                    role="group"
                    aria-label="Switch zoom view"
                    className="inline-flex items-center p-1 rounded-xl bg-white border border-[#1E293B]/20 gap-1"
                  >
                    <button
                      type="button"
                      onClick={() => setZoomState({ ...zoomState, view: 'comic' })}
                      className={`px-3 h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        zoomState.view === 'comic'
                          ? 'bg-[#172B24] text-white'
                          : 'text-[#374151] hover:bg-[#F3EFE0]'
                      }`}
                    >
                      Color Comic
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomState({ ...zoomState, view: 'original' })}
                      className={`px-3 h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        zoomState.view === 'original'
                          ? 'bg-[#172B24] text-white'
                          : 'text-[#374151] hover:bg-[#F3EFE0]'
                      }`}
                    >
                      {getOriginalTabLabel(zoomState.comic)}
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setZoomState(null)}
                  aria-label="Close full view"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-[#1E293B]/25 text-[#172B24] hover:bg-[#F3EFE0] transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 bg-[#F8F3E4] overflow-auto flex items-center justify-center">
              {zoomState.view === 'comic' && zoomState.comic.comicImageKey ? (
                <img
                  src={COMIC_ART_MAP[zoomState.comic.comicImageKey]}
                  alt={zoomState.comic.comicImageAlt ?? zoomState.comic.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] w-auto object-contain rounded-xl border-2 border-[#1E293B] bg-white"
                />
              ) : zoomState.comic.originalSketchUrl ? (
                <img
                  src={zoomState.comic.originalSketchUrl}
                  alt={zoomState.comic.originalSketchAlt ?? zoomState.comic.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] w-auto object-contain rounded-xl border-2 border-[#1E293B] bg-white"
                />
              ) : (
                <div className="max-w-lg rounded-2xl bg-[#FEFCE8] border-2 border-[#1E293B] p-8 text-center space-y-3">
                  <Lightbulb className="w-7 h-7 text-[#9A3412] mx-auto" aria-hidden="true" />
                  <p className="font-display text-xl font-bold text-[#172B24]">
                    {zoomState.comic.title}
                  </p>
                  <p className="text-sm text-[#374151] leading-relaxed">
                    {zoomState.comic.originalIdeaSummary}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
