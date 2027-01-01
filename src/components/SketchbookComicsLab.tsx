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
  Search,
  X,
} from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import { COMIC_ART_MAP } from '../utils/comicArtMap';
import {
  COMIC_BOOKS_META,
  SKETCHBOOK_COMICS,
  canComparePair,
  clampGalleryIndex,
  filterComics,
  getBookCounts,
  getComicBookById,
  getOriginalTabLabel,
  getSeriesCounts,
  hasColorComic,
  hasOriginalSketch,
  resolveRelatedSpecies,
  shouldHandleGalleryArrowKey,
  stepGalleryIndex,
} from '../utils/sketchbookComics';
import type {
  ComicBookId,
  ComicChapterFilterId,
  SketchbookComicEntry,
} from '../utils/sketchbookComics';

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
  const [selectedBook, setSelectedBook] = useState<ComicBookId>('all');
  const [selectedChapter, setSelectedChapter] = useState<ComicChapterFilterId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('gallery');
  const [activeIndex, setActiveIndex] = useState(0);
  const [cardViews, setCardViews] = useState<Record<string, CardViewMode>>({});
  const [openFlapIds, setOpenFlapIds] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [zoomState, setZoomState] = useState<ZoomState | null>(null);

  const filmstripRef = useRef<HTMLDivElement | null>(null);
  const thumbRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const seriesCounts = useMemo(() => getSeriesCounts(SKETCHBOOK_COMICS), []);
  const bookCounts = useMemo(() => getBookCounts(SKETCHBOOK_COMICS), []);
  const activeBook = useMemo(() => getComicBookById(selectedBook), [selectedBook]);

  const trimmedQuery = searchQuery.trim();
  const visibleComics = useMemo(
    () =>
      filterComics(SKETCHBOOK_COMICS, {
        bookId: selectedBook,
        chapterId: selectedChapter,
        query: trimmedQuery,
      }),
    [selectedBook, selectedChapter, trimmedQuery],
  );

  const allBooksSearchCount = useMemo(() => {
    if (!trimmedQuery || (selectedBook === 'all' && selectedChapter === 'all')) {
      return visibleComics.length;
    }
    return filterComics(SKETCHBOOK_COMICS, {
      bookId: 'all',
      chapterId: 'all',
      query: trimmedQuery,
    }).length;
  }, [selectedBook, selectedChapter, trimmedQuery, visibleComics.length]);

  const safeIndex = clampGalleryIndex(activeIndex, visibleComics.length);
  const activeComic = visibleComics[safeIndex];

  const handleSelectBook = (bookId: ComicBookId) => {
    setSelectedBook(bookId);
    setSelectedChapter('all');
    setActiveIndex(0);
    setOpenFlapIds({});
  };

  const handleSelectChapter = (chapterId: ComicChapterFilterId) => {
    setSelectedChapter(chapterId);
    setActiveIndex(0);
    setOpenFlapIds({});
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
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
      {/* Sunday Funnies Illustrated Comic-Book Shelf & Search Toolbar */}
      <section
        aria-label="Sketchbook Comics bookshelf and controls"
        className="rounded-3xl bg-[#FAF4E3] border-2 border-[#1E293B] shadow-[4px_4px_0_#1E293B] px-4 py-4 sm:px-6 sm:py-5 space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs font-semibold text-[#9A3412]">
              Sunday Funnies · {COMIC_BOOKS_META.length - 1} Comic Books ·{' '}
              {SKETCHBOOK_COMICS.length} Original Strips
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#172B24] tracking-tight text-balance">
              Sketchbook Comics
            </h3>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            {/* Quick Search Input */}
            <div className="relative flex-1 sm:flex-initial sm:w-72 min-w-[200px]">
              <Search
                className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                role="searchbox"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search strips, puns, animals…"
                aria-label="Search sketchbook comics"
                data-testid="comic-search-input"
                className="w-full min-h-[42px] pl-9 pr-8 rounded-xl bg-white border border-[#D8CEB3] text-sm text-[#172B24] placeholder:text-[#6B7280] focus:outline-none focus:border-[#172B24] focus:ring-2 focus:ring-[#15803D]/30 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear comic search"
                  data-testid="comic-search-clear"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg inline-flex items-center justify-center text-[#6B7280] hover:bg-[#F3EFE0] hover:text-[#172B24] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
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
                className={`inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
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
                className={`inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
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
        </div>

        {/* Illustrated Comic-Book Shelf */}
        <div
          role="group"
          aria-label="Choose a comic book from the shelf"
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
        >
          {COMIC_BOOKS_META.map((book) => {
            const isActive = selectedBook === book.id;
            const count = bookCounts[book.id];
            const coverSrc = COMIC_ART_MAP[book.coverArtKey];
            const secondaryCoverSrc = book.secondaryCoverArtKey
              ? COMIC_ART_MAP[book.secondaryCoverArtKey]
              : undefined;

            return (
              <button
                key={book.id}
                type="button"
                aria-pressed={isActive}
                data-testid={`comic-book-${book.id}`}
                onClick={() => handleSelectBook(book.id)}
                className={`group relative flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl border-2 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-1 ${
                  isActive
                    ? 'bg-[#172B24] text-white border-[#1E293B] shadow-[3px_3px_0_#1E293B]'
                    : 'bg-[#FFFDF7] text-[#172B24] border-[#1E293B]/20 hover:border-[#1E293B] hover:bg-white'
                }`}
              >
                {/* Mini Hardcover Comic Book Cover */}
                <div className="relative w-[78px] sm:w-[86px] aspect-[4/3] shrink-0">
                  {secondaryCoverSrc && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 rounded-lg border border-[#1E293B]/60 overflow-hidden bg-[#FAF6EC] -rotate-3 -translate-x-0.5 -translate-y-0.5 opacity-90"
                    >
                      <img
                        src={secondaryCoverSrc}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="relative w-full h-full rounded-lg border-2 border-[#1E293B] overflow-hidden bg-[#FAF6EC] flex shadow-xs">
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-full shrink-0 border-r border-[#1E293B]/40"
                      style={{ backgroundColor: book.spineColor }}
                    />
                    <img
                      src={coverSrc}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                </div>

                {/* Book Title, Subtitle & Chapter Summary */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-display text-[15px] sm:text-base font-bold leading-snug truncate">
                      {book.title}
                    </span>
                    <span
                      className={`tabular-nums text-xs font-bold shrink-0 ${
                        isActive ? 'text-amber-300' : 'text-[#9A3412]'
                      }`}
                    >
                      {count}
                    </span>
                  </div>
                  <p
                    className={`text-xs leading-snug truncate mt-0.5 ${
                      isActive ? 'text-white/80' : 'text-[#4B6359]'
                    }`}
                  >
                    {book.subtitle}
                  </p>
                  <p
                    className={`text-[11px] font-semibold truncate mt-1 ${
                      isActive ? 'text-emerald-200/90' : 'text-[#6B7280]'
                    }`}
                  >
                    {book.chapterSummary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Chapter Sub-Filter Row (shown when a specific Comic Book is open) */}
        {activeBook.chapters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#E6DCC3]">
            <span className="text-xs font-bold text-[#7C4A1D] uppercase tracking-wider shrink-0">
              Chapters
            </span>
            <div
              role="group"
              aria-label={`Chapters in ${activeBook.title}`}
              className="flex items-center gap-1.5 p-1 rounded-xl bg-white border border-[#D8CEB3] overflow-x-auto max-w-full"
            >
              <button
                type="button"
                aria-pressed={selectedChapter === 'all'}
                data-testid="comic-chapter-all"
                onClick={() => handleSelectChapter('all')}
                className={`inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                  selectedChapter === 'all'
                    ? 'bg-[#172B24] text-white'
                    : 'text-[#374151] hover:bg-[#F3EFE0] hover:text-[#172B24]'
                }`}
              >
                <span>All Chapters</span>
                <span
                  className={`tabular-nums ${
                    selectedChapter === 'all' ? 'text-amber-300' : 'text-[#6B7280]'
                  }`}
                >
                  ({bookCounts[activeBook.id]})
                </span>
              </button>

              {activeBook.chapters.map((chapter) => {
                const isChapterActive = selectedChapter === chapter.seriesId;
                const chapterCount = seriesCounts[chapter.seriesId];
                return (
                  <button
                    key={chapter.seriesId}
                    type="button"
                    aria-pressed={isChapterActive}
                    data-testid={`comic-chapter-${chapter.seriesId}`}
                    onClick={() => handleSelectChapter(chapter.seriesId)}
                    className={`inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                      isChapterActive
                        ? 'bg-[#172B24] text-white'
                        : 'text-[#374151] hover:bg-[#F3EFE0] hover:text-[#172B24]'
                    }`}
                  >
                    <span>{chapter.label}</span>
                    <span
                      className={`tabular-nums ${
                        isChapterActive ? 'text-amber-300' : 'text-[#6B7280]'
                      }`}
                    >
                      ({chapterCount})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Search Feedback Bar */}
        {trimmedQuery && visibleComics.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6DCC3] text-xs text-[#374151]">
            <p data-testid="comic-search-status">
              Showing <strong className="text-[#172B24] tabular-nums">{visibleComics.length}</strong>{' '}
              {visibleComics.length === 1 ? 'strip' : 'strips'} matching{' '}
              <strong className="text-[#172B24]">&ldquo;{trimmedQuery}&rdquo;</strong>
              {selectedBook !== 'all' ? ` in ${activeBook.title}` : ''}.
            </p>
            <div className="flex items-center gap-3">
              {selectedBook !== 'all' && allBooksSearchCount > visibleComics.length && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBook('all');
                    setSelectedChapter('all');
                    setActiveIndex(0);
                  }}
                  className="font-semibold text-[#15803D] hover:underline cursor-pointer"
                >
                  See all {allBooksSearchCount} matches across both books
                </button>
              )}
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                className="font-semibold text-[#9A3412] hover:underline cursor-pointer"
              >
                Clear search
              </button>
            </div>
          </div>
        )}
      </section>

      {visibleComics.length === 0 ? (
        <section
          data-testid="comic-search-empty"
          className="rounded-3xl bg-[#FFFDF7] border-2 border-[#1E293B] shadow-[4px_4px_0_#1E293B] px-6 py-10 text-center space-y-3"
        >
          <p className="font-display text-xl font-bold text-[#172B24]">
            No strips matched &ldquo;{trimmedQuery}&rdquo;
            {selectedBook !== 'all' ? ` in ${activeBook.title}` : ''}
          </p>
          <p className="text-sm text-[#4B6359] max-w-md mx-auto">
            Try searching for a pun, creature, or animal like &ldquo;shark&rdquo;,
            &ldquo;monkey&rdquo;, &ldquo;coin&rdquo;, &ldquo;tree&rdquo;, or &ldquo;pterosaur&rdquo;.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            {selectedBook !== 'all' && allBooksSearchCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSelectedBook('all');
                  setSelectedChapter('all');
                  setActiveIndex(0);
                }}
                className="inline-flex items-center gap-2 px-4 min-h-[42px] rounded-xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
              >
                <span>
                  Show {allBooksSearchCount}{' '}
                  {allBooksSearchCount === 1 ? 'match' : 'matches'} in All Sketchbooks
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              className="inline-flex items-center gap-2 px-4 min-h-[42px] rounded-xl bg-white border-2 border-[#1E293B] text-[#172B24] text-sm font-semibold hover:bg-[#FEF9E7] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
            >
              <span>Clear search</span>
            </button>
          </div>
        </section>
      ) : layoutMode === 'gallery' && activeComic ? (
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
