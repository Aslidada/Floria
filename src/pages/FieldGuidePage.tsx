import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  X,
  MapPin,
  RefreshCw,
  AlertCircle,
  Compass,
  Heart,
  Globe,
  Loader2,
} from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import type { DynamicAnimalRecord } from '../types/wildDiscovery';
import {
  FIELD_GUIDE_PAGE_SIZE,
  filterFieldGuideSpecies,
  getFilterOptions,
} from '../utils/fieldGuide';
import { getClassPalette } from '../utils/classColors';
import { reconcileWildAnimalWithCatalog } from '../utils/taxonomyReconciliation';
import { normalizeWildQueryKey, searchWildAnimal } from '../utils/wildSearchClient';
import { SpeciesPortrait } from '../components/SpeciesPortrait';
import { WildDiscoveryCard } from '../components/WildDiscoveryCard';

interface FieldGuidePageProps {
  speciesList: SpeciesRecord[];
  loadState: 'loading' | 'ready' | 'error';
  errorMessage: string;
  onRetry: () => void;
  favoriteIds?: string[];
  onToggleFavorite?: (speciesId: string) => void;
  onPreviewWildAnimal?: (species: SpeciesRecord, animal: DynamicAnimalRecord) => void;
}

export function FieldGuidePage({
  speciesList,
  loadState,
  errorMessage,
  onRetry,
  favoriteIds = [],
  onToggleFavorite,
  onPreviewWildAnimal,
}: FieldGuidePageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [visibleCount, setVisibleCount] = useState(FIELD_GUIDE_PAGE_SIZE);

  // Explicit Tier-2 Wild Database Discovery state (never auto-fired on keystroke)
  const [wildStatus, setWildStatus] = useState<'idle' | 'loading' | 'found' | 'not-found' | 'error'>('idle');
  const [wildAnimal, setWildAnimal] = useState<DynamicAnimalRecord | null>(null);
  const [wildMessage, setWildMessage] = useState<string>('');
  const [wildQueryKey, setWildQueryKey] = useState<string>('');
  const wildAbortRef = useRef<AbortController | null>(null);

  const query = searchParams.get('q') ?? '';
  const selectedClass = searchParams.get('class') ?? '';
  const selectedOrder = searchParams.get('order') ?? '';
  const favoritesOnly = searchParams.get('favorites') === '1';

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const trimmedQuery = query.trim();
  const normalizedQuery = normalizeWildQueryKey(query);

  // Reset pagination whenever filters change
  useEffect(() => {
    setVisibleCount(FIELD_GUIDE_PAGE_SIZE);
  }, [query, selectedClass, selectedOrder, favoritesOnly]);

  // Clear previous wild discovery result if user edits the search query to something new
  useEffect(() => {
    if (wildQueryKey && normalizedQuery !== wildQueryKey) {
      wildAbortRef.current?.abort();
      setWildStatus('idle');
      setWildAnimal(null);
      setWildMessage('');
      setWildQueryKey('');
    }
  }, [normalizedQuery, wildQueryKey]);

  useEffect(() => {
    return () => {
      wildAbortRef.current?.abort();
    };
  }, []);

  const wildReconciliation = useMemo(
    () => (wildAnimal ? reconcileWildAnimalWithCatalog(wildAnimal, speciesList) : null),
    [wildAnimal, speciesList],
  );

  const handleSearchWildDatabases = async () => {
    if (trimmedQuery.length < 2) return;
    wildAbortRef.current?.abort();
    const controller = new AbortController();
    wildAbortRef.current = controller;

    setWildStatus('loading');
    setWildAnimal(null);
    setWildMessage('');
    setWildQueryKey(normalizedQuery);

    try {
      const res = await searchWildAnimal(trimmedQuery, controller.signal);
      if (controller.signal.aborted) return;

      if (res.status === 'found' && res.animal) {
        setWildAnimal(res.animal);
        setWildStatus('found');
      } else if (res.status === 'not-found') {
        setWildMessage(
          res.message || `No verified Animalia species matched "${trimmedQuery}" in GBIF or iNaturalist.`,
        );
        setWildStatus('not-found');
      } else {
        setWildMessage(
          res.message || 'Could not reach the wildlife databases right now. Please try again shortly.',
        );
        setWildStatus('error');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      setWildMessage('Could not reach the wildlife databases right now. Please try again shortly.');
      setWildStatus('error');
    }
  };

  const handleDismissWildResult = () => {
    wildAbortRef.current?.abort();
    setWildStatus('idle');
    setWildAnimal(null);
    setWildMessage('');
    setWildQueryKey('');
  };

  const { classes, orders } = useMemo(
    () => getFilterOptions(speciesList, selectedClass),
    [speciesList, selectedClass],
  );

  const filteredSpecies = useMemo(() => {
    const base = filterFieldGuideSpecies(speciesList, {
      q: query,
      className: selectedClass,
      orderName: selectedOrder,
    });
    if (!favoritesOnly) return base;
    return base.filter((animal) => favoriteSet.has(animal.id));
  }, [speciesList, query, selectedClass, selectedOrder, favoritesOnly, favoriteSet]);

  const visibleSpecies = useMemo(
    () => filteredSpecies.slice(0, visibleCount),
    [filteredSpecies, visibleCount],
  );

  const hasActiveFilters = Boolean(
    query.trim() || selectedClass || selectedOrder || favoritesOnly,
  );
  const remainingCount = Math.max(0, filteredSpecies.length - visibleSpecies.length);

  const updateFilterParam = (key: 'q' | 'class' | 'order' | 'favorites', value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value.trim()) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    // If changing class makes the current order no longer valid, clear order
    if (key === 'class') {
      const nextOrders = getFilterOptions(speciesList, value).orders;
      const curOrder = next.get('order');
      if (curOrder && !nextOrders.includes(curOrder)) {
        next.delete('order');
      }
    }
    setSearchParams(next, { replace: true });
  };

  const handleToggleFavoritesFilter = () => {
    updateFilterParam('favorites', favoritesOnly ? '' : '1');
  };

  const handleClearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  return (
    <main className="flex-1 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Page Header */}
        <div className="max-w-2xl space-y-2">
          <p className="text-sm font-semibold text-[#15803D]">Field guide</p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#172B24] leading-tight">
            Explore animals
          </h1>
          <p className="text-base sm:text-lg text-[#4B6359] leading-relaxed">
            Search for an animal, or pick a class and an order to narrow our{' '}
            <span className="font-semibold text-[#172B24] tabular-nums">
              {speciesList.length || 355}
            </span>
            -animal guide.
          </p>
        </div>

        {/* Filter Bar */}
        <section
          aria-label="Filter animals"
          className="rounded-3xl bg-white border border-[#E6DFC8] p-4 sm:p-5 shadow-xs"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Box */}
            <div className="md:col-span-5 relative">
              <label htmlFor="field-guide-search" className="sr-only">
                Search animals by name
              </label>
              <Search
                className="w-4 h-4 text-[#5E766C] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="field-guide-search"
                type="search"
                value={query}
                onChange={(e) => updateFilterParam('q', e.target.value)}
                placeholder="Search animals by name or habitat…"
                className="w-full h-12 pl-11 pr-4 rounded-2xl bg-[#FFFDF7] border border-[#DDD5BD] text-sm text-[#172B24] placeholder:text-[#758A80] focus:outline-none focus:ring-2 focus:ring-[#16A34A] focus:border-[#16A34A]"
              />
            </div>

            {/* Class Select */}
            <div className="md:col-span-3">
              <label htmlFor="field-guide-class" className="sr-only">
                Filter by Class
              </label>
              <select
                id="field-guide-class"
                value={selectedClass}
                onChange={(e) => updateFilterParam('class', e.target.value)}
                className="w-full h-12 px-3.5 rounded-2xl bg-[#FFFDF7] border border-[#DDD5BD] text-sm font-medium text-[#172B24] focus:outline-none focus:ring-2 focus:ring-[#16A34A] focus:border-[#16A34A] cursor-pointer"
              >
                <option value="">All classes ({classes.length})</option>
                {classes.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            {/* Order Select */}
            <div className="md:col-span-3">
              <label htmlFor="field-guide-order" className="sr-only">
                Filter by Order
              </label>
              <select
                id="field-guide-order"
                value={selectedOrder}
                onChange={(e) => updateFilterParam('order', e.target.value)}
                className="w-full h-12 px-3.5 rounded-2xl bg-[#FFFDF7] border border-[#DDD5BD] text-sm font-medium text-[#172B24] focus:outline-none focus:ring-2 focus:ring-[#16A34A] focus:border-[#16A34A] cursor-pointer"
              >
                <option value="">All orders ({orders.length})</option>
                {orders.map((ord) => (
                  <option key={ord} value={ord}>
                    {ord}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear Filters Button */}
            <div className="md:col-span-1 flex justify-end">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center justify-center gap-1 w-full md:w-auto px-3.5 h-12 rounded-2xl bg-[#FAF4E1] border border-[#E5D9B5] text-[#6B4E16] text-sm font-semibold hover:bg-[#F5E9C4] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              ) : (
                <span className="hidden md:inline-block text-xs font-semibold text-[#5E766C] tabular-nums whitespace-nowrap">
                  {filteredSpecies.length} shown
                </span>
              )}
            </div>
          </div>

          {loadState === 'ready' && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <p className="text-xs text-[#5E766C] tabular-nums">
                  Showing <strong className="text-[#172B24]">{visibleSpecies.length}</strong> of{' '}
                  <strong className="text-[#172B24]">{filteredSpecies.length}</strong> matching{' '}
                  {filteredSpecies.length === 1 ? 'animal' : 'animals'}
                  {favoritesOnly ? ' in Favorites' : ''}
                  {selectedClass ? ` in Class ${selectedClass}` : ''}
                  {selectedOrder ? ` · Order ${selectedOrder}` : ''}
                </p>

                {filteredSpecies.length > 0 && trimmedQuery.length >= 3 && wildStatus === 'idle' && (
                  <button
                    type="button"
                    data-testid="search-wild-database-btn"
                    onClick={handleSearchWildDatabases}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D] hover:text-[#166534] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] rounded"
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Not seeing it? Search wild databases for &ldquo;{trimmedQuery}&rdquo;</span>
                  </button>
                )}
              </div>

              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={handleToggleFavoritesFilter}
                  aria-pressed={favoritesOnly}
                  data-testid="field-guide-favorites-filter"
                  className={`inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    favoritesOnly
                      ? 'bg-rose-50 border-rose-300 text-rose-800'
                      : 'bg-[#FFFDF7] border-[#DDD5BD] text-[#3B5248] hover:border-rose-200 hover:text-rose-700'
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 shrink-0 ${favoritesOnly ? 'fill-current text-rose-600' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">Favorites ({favoriteIds.length})</span>
                </button>
              )}
            </div>
          )}
        </section>

        {/* Tier-2 Wild Database Discovery Panel (renders only when explicitly requested) */}
        {loadState === 'ready' && wildStatus === 'loading' && (
          <div
            role="status"
            aria-live="polite"
            data-testid="wild-discovery-loading"
            className="rounded-3xl bg-white border border-[#E6DFC8] px-6 py-7 flex items-center justify-center gap-3 text-sm font-medium text-[#354B42]"
          >
            <Loader2 className="w-4 h-4 text-[#15803D] animate-spin shrink-0" aria-hidden="true" />
            <span>
              Searching GBIF, iNaturalist &amp; Wikidata for &ldquo;{trimmedQuery}&rdquo;…
            </span>
          </div>
        )}

        {loadState === 'ready' && wildStatus === 'found' && wildAnimal && wildReconciliation && (
          <WildDiscoveryCard
            animal={wildAnimal}
            reconciliation={wildReconciliation}
            onPreviewOnTree={onPreviewWildAnimal}
            onDismiss={handleDismissWildResult}
          />
        )}

        {loadState === 'ready' && (wildStatus === 'not-found' || wildStatus === 'error') && (
          <div
            role="status"
            data-testid="wild-discovery-empty"
            className="rounded-3xl bg-white border border-[#E6DFC8] px-6 py-5 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-sm text-[#4B6359]">
              <AlertCircle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{wildMessage}</span>
            </div>
            <button
              type="button"
              onClick={handleDismissWildResult}
              className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loadState === 'loading' && (
          <div
            aria-busy="true"
            role="status"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-3xl bg-white border border-[#EBE4D1] overflow-hidden animate-pulse"
              >
                <div className="h-56 bg-[#F2EDE0]" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-2/3 bg-[#EFEAD8] rounded-lg" />
                  <div className="h-3.5 w-1/2 bg-[#F2EDE0] rounded-lg" />
                  <div className="h-3.5 w-5/6 bg-[#F5F1E5] rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {loadState === 'error' && (
          <div
            role="alert"
            className="rounded-3xl bg-white border border-rose-200 p-8 sm:p-10 max-w-xl mx-auto text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 mx-auto flex items-center justify-center">
              <AlertCircle className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#172B24]">
              Could not load the field guide
            </h2>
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
        )}

        {/* Empty Filter State */}
        {loadState === 'ready' && filteredSpecies.length === 0 && wildStatus !== 'found' && (
          <div
            role="status"
            data-testid="field-guide-empty"
            className="rounded-3xl bg-white border border-[#E6DFC8] p-10 max-w-xl mx-auto text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#B45309] mx-auto flex items-center justify-center">
              <Compass className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#172B24]">
              {trimmedQuery
                ? `No curated match for "${trimmedQuery}"`
                : 'No animals match these filters'}
            </h2>
            <p className="text-sm text-[#4B6359] leading-relaxed">
              {trimmedQuery.length >= 2
                ? 'Look it up in global open wildlife databases (GBIF, iNaturalist & Wikidata) with verified open-license attribution, or clear your filters.'
                : 'Try clearing your search or choosing a different Class or Order to see more creatures.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              {trimmedQuery.length >= 2 && (
                <button
                  type="button"
                  data-testid="search-wild-database-btn"
                  disabled={wildStatus === 'loading'}
                  onClick={handleSearchWildDatabases}
                  className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-2xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Search wild databases for &ldquo;{trimmedQuery}&rdquo;</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleClearFilters}
                className={`inline-flex items-center justify-center px-5 h-11 rounded-2xl text-sm font-semibold cursor-pointer transition-colors ${
                  trimmedQuery.length >= 2
                    ? 'bg-[#FFFDF7] border border-[#DDD5BD] text-[#172B24] hover:bg-[#FAF4E1]'
                    : 'bg-[#15803D] text-white hover:bg-[#166534]'
                }`}
              >
                Clear filters
              </button>
            </div>
          </div>
        )}

        {/* 1 / 2 / 3 Column Responsive Wildlife Grid */}
        {loadState === 'ready' && visibleSpecies.length > 0 && (
          <>
            <div
              data-testid="field-guide-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {visibleSpecies.map((animal, idx) => {
                const palette = getClassPalette(animal.class);
                const isFav = favoriteSet.has(animal.id);
                return (
                  <article
                    key={animal.id}
                    className="group relative rounded-3xl bg-white border border-[#E6DFC8] overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-lg hover:border-[#CFE3C8] transition-all duration-200"
                  >
                    {onToggleFavorite && (
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(animal.id)}
                        aria-pressed={isFav}
                        aria-label={
                          isFav
                            ? `Remove ${animal.name} from favorites`
                            : `Save ${animal.name} to favorites`
                        }
                        data-testid={`favorite-btn-${animal.id}`}
                        className={`absolute top-3 right-3 z-10 inline-flex items-center justify-center w-11 h-11 rounded-full border backdrop-blur-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] ${
                          isFav
                            ? 'bg-rose-50/95 border-rose-300 text-rose-600 shadow-xs'
                            : 'bg-white/90 border-[#E6DFC8] text-[#4B6359] hover:text-rose-600 hover:bg-white'
                        }`}
                      >
                        <Heart
                          className={`w-5 h-5 ${isFav ? 'fill-current' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    )}

                    <Link
                      to={`/animals/${animal.id}`}
                      className="flex-1 flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#16A34A]"
                    >
                      <div className="h-56 w-full overflow-hidden bg-[#F2EDE0]">
                        <SpeciesPortrait
                          species={animal}
                          size="lg"
                          priority={idx < 3}
                          className="!h-full !w-full !rounded-none group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <h2 className="font-display text-xl font-bold text-[#172B24] group-hover:text-[#15803D] transition-colors leading-snug">
                            {animal.name}
                          </h2>
                          <p className="text-xs font-medium text-[#526B60] mt-1 truncate">
                            <span className="font-semibold" style={{ color: palette.hexInk }}>
                              {animal.class}
                            </span>
                            <span aria-hidden="true" className="mx-1.5 text-[#C1CBC6]">
                              ·
                            </span>
                            <span>Order {animal.order}</span>
                          </p>
                        </div>

                        <div className="flex items-start gap-2 text-xs text-[#4B6359] pt-2 border-t border-[#F2ECE0]">
                          <MapPin
                            className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span className="line-clamp-2 leading-relaxed">{animal.habitat}</span>
                        </div>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>

            {/* Load More Button */}
            {remainingCount > 0 && (
              <div className="pt-4 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + FIELD_GUIDE_PAGE_SIZE)}
                  className="inline-flex items-center justify-center gap-2 px-7 h-12 rounded-2xl bg-white border border-[#15803D] text-[#15803D] font-semibold text-sm hover:bg-[#F0FDF4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
                >
                  <span>Load more animals</span>
                  <span className="text-xs font-medium text-[#4B6359] tabular-nums">
                    ({remainingCount} more)
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
