import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Expand,
  GalleryHorizontalEnd,
  GitCompareArrows,
  ImageOff,
  LayoutGrid,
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
  clampGalleryIndex,
  filterComicsBySeries,
  getOriginalTabLabel,
  getSeriesCounts,
  hasColorComic,
  hasOriginalSketch,
  resolveRelatedSpecies,
  shouldHandleGalleryArrowKey,
  stepGalleryIndex,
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
type LayoutMode = 'gallery' | 'grid';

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
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('gallery');
  const [activeIndex, setActiveIndex] = useState(0);
  const [cardViews, setCardViews] = useState<Record<string, CardViewMode>>({});
  const [openFlapIds, setOpenFlapIds] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [zoomState, setZoomState] = useState<ZoomState | null>(null);

  const filmstripRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const seriesCounts = useMemo(() => getSeriesCounts(SKETCHBOOK_COMICS), []);
  const visibleComics = useMemo(
    () => filterComicsBySeries(SKETCHBOOK_COMICS, selectedSeries),
    [selectedSeries],
  );

  const safeIndex = clampGalleryIndex(activeIndex, visibleComics.length);
  const activeComic = visibleComics[safeIndex];

  const handleSelectSeries = (seriesId: ComicSeriesId) => {
    setSelectedSeries(seriesId);
    setActiveIndex(0);
    setOpenFlapIds({});
  };

  const navigateGallery = useCallback(
    (delta: -1 | 1) => {
      if (visibleComics.length <= 1) return;
      const nextIdx = stepGalleryIndex(safeIndex, delta, visibleComics.length);
      const nextComic = visibleComics[nextIdx];
      setActiveIndex(nextIdx);
      setZoomState((currentZoom) => {
        if (!currentZoom || !nextComic) return currentZoom;
        const nextView: CardViewMode =
          currentZoom.view === 'comic' && hasColorComic(nextComic) ? 'comic' : 'original';
        return { comic: nextComic, view: nextView };
      });
      // Auto-fold science flap in Gallery View so each new strip opens fresh and uncluttered
      if (layoutMode === 'gallery') {
        setOpenFlapIds({});
      }
    },
    [layoutMode, safeIndex, visibleComics],
  );

  const jumpToIndex = (index: number) => {
    const clamped = clampGalleryIndex(index, visibleComics.length);
    setActiveIndex(clamped);
    setOpenFlapIds({});
  };

  // Auto-center active thumbnail horizontally inside the filmstrip without scrolling the page vertically
  useEffect(() => {
    if (layoutMode !== 'gallery' || !activeComic) return;
    const container = filmstripRef.current;
    const activeThumb = thumbRefs.current[activeComic.id];
    if (!container || !activeThumb) return;
    const targetLeft =
      activeThumb.offsetLeft - container.clientWidth / 2 + activeThumb.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
  }, [activeComic, layoutMode]);

  // Global keyboard handler: Left / Right arrows flip strips in Gallery View (and Lightbox); Escape closes Lightbox
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && zoomState) {
        event.preventDefault();
        setZoomState(null);
        return;
      }

      if (layoutMode !== 'gallery' && !zoomState) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (!shouldHandleGalleryArrowKey(event.target as HTMLElement | null)) return;

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        navigateGallery(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        navigateGallery(-1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [layoutMode, navigateGallery, zoomState]);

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

  const openZoomForComic = (comic: SketchbookComicEntry, view: CardViewMode) => {
    const idx = visibleComics.findIndex((c) => c.id === comic.id);
    if (idx >= 0) {
      setActiveIndex(idx);
    }
    setZoomState({ comic, view });
  };

  const renderComicCard = (comic: SketchbookComicEntry, isFeatured: boolean) => {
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
        className="w-full rounded-3xl bg-[#FFFDF7] border-2 border-[#1E293B] shadow-[5px_5px_0_#1E293B] overflow-hidden flex flex-col"
      >
        {/* Classic Comic Strip Header Bar with In-Card View Switcher */}
        <div
          className={`px-4 sm:px-5 bg-[#FEF9E7] border-b-2 border-[#1E293B] ${
            isFeatured ? 'py-3.5' : 'py-4'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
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

            <div className="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-end gap-2">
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
                    className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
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
                    className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[36px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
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
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A]">
                  <PenTool className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Original Sketch</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => openZoomForComic(comic, activeView)}
                aria-label={`Full view of ${comic.title}`}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[40px] rounded-xl bg-white border border-[#1E293B]/25 text-xs font-semibold text-[#172B24] hover:bg-[#F3EFE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
              >
                <Expand className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Full view</span>
              </button>
            </div>
          </div>
        </div>

        {/* Single Clean Comic Panel Stage */}
        <div
          className={`bg-[#F8F3E4] comic-halftone-paper ${
            isFeatured ? 'px-4 py-4 sm:px-6 sm:py-5' : 'p-4 sm:p-5'
          }`}
        >
          <div className={isFeatured ? 'max-w-[560px] mx-auto' : ''}>
            {activeView === 'comic' && comicArtSrc ? (
              <button
                type="button"
                onClick={() => openZoomForComic(comic, 'comic')}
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
                      loading={isFeatured ? 'eager' : 'lazy'}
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
                <span
                  data-testid={`comic-signature-${comic.id}`}
                  className="pointer-events-none select-none absolute bottom-0 right-0 rounded-tl-lg bg-[#FFFDF7]/88 backdrop-blur-[1px] border-t border-l border-[#1E293B]/20 px-2.5 py-0.5 font-display italic text-[11px] sm:text-xs text-[#574E3B] tracking-wide leading-snug"
                >
                  — Imagined by DD
                </span>
              </button>
            ) : hasSketch && comic.originalSketchUrl ? (
              <button
                type="button"
                onClick={() => openZoomForComic(comic, 'original')}
                aria-label={`Enlarge original sketch of ${comic.title}`}
                className="group relative block w-full rounded-2xl bg-[#ECEBE6] border-2 border-[#1E293B] overflow-hidden cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
              >
                <div className="aspect-[4/3] w-full bg-[#ECEBE6] flex items-center justify-center p-2">
                  <img
                    src={comic.originalSketchUrl}
                    alt={comic.originalSketchAlt ?? `Original sketch of ${comic.title}`}
                    referrerPolicy="no-referrer"
                    loading={isFeatured ? 'eager' : 'lazy'}
                    onError={() =>
                      setFailedImages((prev) => ({
                        ...prev,
                        [`sketch:${comic.id}`]: true,
                      }))
                    }
                    className="w-full h-full object-contain rounded-md transition-transform duration-200 group-hover:scale-[1.015]"
                  />
                </div>
                <span
                  data-testid={`comic-signature-${comic.id}`}
                  className="pointer-events-none select-none absolute bottom-0 right-0 rounded-tl-lg bg-[#FFFDF7]/88 backdrop-blur-[1px] border-t border-l border-[#1E293B]/20 px-2.5 py-0.5 font-display italic text-[11px] sm:text-xs text-[#574E3B] tracking-wide leading-snug"
                >
                  — Imagined by DD
                </span>
              </button>
            ) : (
              <div className="relative aspect-[4/3] w-full rounded-2xl bg-[#FEFCE8] border-2 border-[#1E293B] overflow-hidden p-6 flex flex-col justify-center items-center text-center space-y-2.5">
                <Lightbulb className="w-6 h-6 text-[#9A3412]" aria-hidden="true" />
                <p className="font-display text-lg font-bold text-[#172B24]">
                  Original Idea: &ldquo;{comic.title}&rdquo;
                </p>
                <p className="text-sm text-[#374151] leading-relaxed max-w-md">
                  {comic.originalIdeaSummary}
                </p>
                <span
                  data-testid={`comic-signature-${comic.id}`}
                  className="pointer-events-none select-none absolute bottom-0 right-0 rounded-tl-lg bg-[#FFFDF7]/88 border-t border-l border-[#1E293B]/20 px-2.5 py-0.5 font-display italic text-[11px] sm:text-xs text-[#574E3B] tracking-wide leading-snug"
                >
                  — Imagined by DD
                </span>
              </div>
            )}

            <p className="mt-2.5 text-xs sm:text-sm text-[#5B5443] text-center">
              {comic.originalIdeaSummary}
            </p>
          </div>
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
  };

  return (
    <div className="space-y-5">
      {/* Compact Sunday Funnies Sketchbook Toolbar */}
      <section
        aria-label="Sketchbook Comics controls"
        className="rounded-3xl bg-[#FAF4E3] border-2 border-[#1E293B] shadow-[4px_4px_0_#1E293B] px-5 py-4 sm:px-6 sm:py-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold text-[#9A3412]">
              <span>Sunday Funnies</span>
              <span aria-hidden="true">·</span>
              <span>3 Sketchbook Series · 20 Original Strips</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#172B24] tracking-tight text-balance">
              Sketchbook Comics
            </h3>
          </div>

          {/* Gallery | Grid Layout Toggle */}
          <div
            role="group"
            aria-label="Switch comics layout"
            className="inline-flex items-center p-1 rounded-xl bg-white border border-[#D8CEB3] gap-1 shrink-0"
          >
            <button
              type="button"
              aria-pressed={layoutMode === 'gallery'}
              data-testid="layout-gallery"
              onClick={() => setLayoutMode('gallery')}
              className={`inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                layoutMode === 'gallery'
                  ? 'bg-[#172B24] text-white'
                  : 'text-[#374151] hover:bg-[#F3EFE0] hover:text-[#172B24]'
              }`}
            >
              <GalleryHorizontalEnd className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Gallery</span>
            </button>
            <button
              type="button"
              aria-pressed={layoutMode === 'grid'}
              data-testid="layout-grid"
              onClick={() => setLayoutMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                layoutMode === 'grid'
                  ? 'bg-[#172B24] text-white'
                  : 'text-[#374151] hover:bg-[#F3EFE0] hover:text-[#172B24]'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Grid</span>
            </button>
          </div>
        </div>

        {/* Series Filter Segmented Buttons */}
        <div
          role="group"
          aria-label="Filter comics by series"
          className="flex sm:inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-[#D8CEB3] overflow-x-auto max-w-full"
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
                onClick={() => handleSelectSeries(series.id)}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-3.5 min-h-[38px] sm:min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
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

      {layoutMode === 'gallery' && activeComic ? (
        <div className="space-y-4">
          {/* Comic Book Gallery Reader Stage: Prev Arrow + Full Strip Card + Next Arrow */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => navigateGallery(-1)}
              aria-label="Previous comic strip"
              data-testid="gallery-prev"
              className="hidden md:inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FFFDF7] border-2 border-[#1E293B] shadow-[3px_3px_0_#1E293B] text-[#172B24] hover:bg-[#FEF9E7] active:translate-y-[1px] transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
            >
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </button>

            <div className="flex-1 min-w-0 max-w-4xl mx-auto">
              {renderComicCard(activeComic, true)}
            </div>

            <button
              type="button"
              onClick={() => navigateGallery(1)}
              aria-label="Next comic strip"
              data-testid="gallery-next"
              className="hidden md:inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FFFDF7] border-2 border-[#1E293B] shadow-[3px_3px_0_#1E293B] text-[#172B24] hover:bg-[#FEF9E7] active:translate-y-[1px] transition-all shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
            >
              <ChevronRight className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile Prev / Counter / Next Bar + Desktop Counter & Filmstrip */}
          <div className="max-w-4xl mx-auto space-y-3">
            <div className="flex items-center justify-between gap-3 px-1">
              <button
                type="button"
                onClick={() => navigateGallery(-1)}
                aria-label="Previous comic strip"
                className="md:hidden inline-flex items-center gap-1 px-3.5 min-h-[44px] rounded-xl bg-[#FFFDF7] border-2 border-[#1E293B] text-xs font-semibold text-[#172B24] hover:bg-[#FEF9E7] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <p
                data-testid="gallery-counter"
                className="text-xs sm:text-sm font-semibold text-[#374151] tabular-nums mx-auto md:mx-0"
              >
                Strip {safeIndex + 1} of {visibleComics.length}
                <span className="hidden md:inline font-normal text-[#6B7280]">
                  {' '}
                  · Press ← or → arrow keys to flip
                </span>
              </p>

              <div className="hidden md:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => navigateGallery(-1)}
                  className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-xl bg-white border border-[#D8CEB3] text-xs font-semibold text-[#172B24] hover:bg-[#F3EFE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateGallery(1)}
                  className="inline-flex items-center gap-1 px-3 min-h-[36px] rounded-xl bg-white border border-[#D8CEB3] text-xs font-semibold text-[#172B24] hover:bg-[#F3EFE0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigateGallery(1)}
                aria-label="Next comic strip"
                className="md:hidden inline-flex items-center gap-1 px-3.5 min-h-[44px] rounded-xl bg-[#FFFDF7] border-2 border-[#1E293B] text-xs font-semibold text-[#172B24] hover:bg-[#FEF9E7] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Single-Row Quick-Jump Thumbnail Filmstrip */}
            <div
              role="region"
              aria-label="Comic strip thumbnails"
              className="rounded-2xl bg-[#FAF4E3] border border-[#D8CEB3] p-2.5"
            >
              <div
                ref={filmstripRef}
                className="relative flex items-stretch gap-2.5 overflow-x-auto pb-1"
              >
                {visibleComics.map((comic, idx) => {
                  const isCurrent = idx === safeIndex;
                  const thumbSrc = comic.comicImageKey
                    ? COMIC_ART_MAP[comic.comicImageKey]
                    : comic.originalSketchUrl;
                  return (
                    <button
                      key={comic.id}
                      ref={(el) => {
                        thumbRefs.current[comic.id] = el;
                      }}
                      type="button"
                      aria-current={isCurrent ? 'true' : undefined}
                      data-testid={`gallery-thumb-${comic.id}`}
                      onClick={() => jumpToIndex(idx)}
                      className={`group w-[118px] sm:w-[132px] shrink-0 rounded-xl p-1.5 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                        isCurrent
                          ? 'bg-[#172B24] text-white border-2 border-[#172B24] shadow-sm'
                          : 'bg-white text-[#172B24] border border-[#D8CEB3] hover:border-[#1E293B]'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full rounded-lg overflow-hidden bg-[#FAF6EC] border border-black/10">
                        {thumbSrc ? (
                          <img
                            src={thumbSrc}
                            alt=""
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[11px] text-[#6B7280]">
                            #{comic.issueNumber}
                          </div>
                        )}
                      </div>
                      <p className="mt-1.5 text-[11px] font-semibold truncate leading-tight">
                        <span
                          className={`tabular-nums mr-1 ${
                            isCurrent ? 'text-amber-300' : 'text-[#92400E]'
                          }`}
                        >
                          {comic.issueNumber}
                        </span>
                        <span>{comic.title}</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Optional 2-Column Grid View */
        <div
          className={`grid gap-7 items-start ${
            visibleComics.length === 1
              ? 'grid-cols-1 max-w-2xl mx-auto'
              : 'grid-cols-1 lg:grid-cols-2'
          }`}
        >
          {visibleComics.map((comic) => renderComicCard(comic, false))}
        </div>
      )}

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

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {visibleComics.length > 1 && (
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => navigateGallery(-1)}
                      aria-label="Previous comic in full view"
                      className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white border border-[#1E293B]/25 text-[#172B24] hover:bg-[#F3EFE0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateGallery(1)}
                      aria-label="Next comic in full view"
                      className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white border border-[#1E293B]/25 text-[#172B24] hover:bg-[#F3EFE0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    >
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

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
                <div className="relative inline-flex max-w-full rounded-xl border-2 border-[#1E293B] bg-white overflow-hidden">
                  <img
                    src={COMIC_ART_MAP[zoomState.comic.comicImageKey]}
                    alt={zoomState.comic.comicImageAlt ?? zoomState.comic.title}
                    referrerPolicy="no-referrer"
                    className="block max-h-[72vh] w-auto object-contain"
                  />
                  <span
                    data-testid="lightbox-comic-signature"
                    className="pointer-events-none select-none absolute bottom-0 right-0 rounded-tl-lg bg-[#FFFDF7]/88 backdrop-blur-[1px] border-t border-l border-[#1E293B]/20 px-3 py-1 font-display italic text-xs text-[#574E3B] tracking-wide leading-snug"
                  >
                    — Imagined by DD
                  </span>
                </div>
              ) : zoomState.comic.originalSketchUrl ? (
                <div className="relative inline-flex max-w-full rounded-xl border-2 border-[#1E293B] bg-white overflow-hidden">
                  <img
                    src={zoomState.comic.originalSketchUrl}
                    alt={zoomState.comic.originalSketchAlt ?? zoomState.comic.title}
                    referrerPolicy="no-referrer"
                    className="block max-h-[72vh] w-auto object-contain"
                  />
                  <span
                    data-testid="lightbox-comic-signature"
                    className="pointer-events-none select-none absolute bottom-0 right-0 rounded-tl-lg bg-[#FFFDF7]/88 backdrop-blur-[1px] border-t border-l border-[#1E293B]/20 px-3 py-1 font-display italic text-xs text-[#574E3B] tracking-wide leading-snug"
                  >
                    — Imagined by DD
                  </span>
                </div>
              ) : (
                <div className="relative max-w-lg rounded-2xl bg-[#FEFCE8] border-2 border-[#1E293B] overflow-hidden p-8 text-center space-y-3">
                  <Lightbulb className="w-7 h-7 text-[#9A3412] mx-auto" aria-hidden="true" />
                  <p className="font-display text-xl font-bold text-[#172B24]">
                    {zoomState.comic.title}
                  </p>
                  <p className="text-sm text-[#374151] leading-relaxed">
                    {zoomState.comic.originalIdeaSummary}
                  </p>
                  <span
                    data-testid="lightbox-comic-signature"
                    className="pointer-events-none select-none absolute bottom-0 right-0 rounded-tl-lg bg-[#FFFDF7]/88 border-t border-l border-[#1E293B]/20 px-3 py-1 font-display italic text-xs text-[#574E3B] tracking-wide leading-snug"
                  >
                    — Imagined by DD
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
