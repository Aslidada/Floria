import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, X, MapPin, RefreshCw, AlertCircle, Compass } from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import {
  FIELD_GUIDE_PAGE_SIZE,
  filterFieldGuideSpecies,
  getFilterOptions,
} from '../utils/fieldGuide';
import { getClassPalette } from '../utils/classColors';
import { SpeciesPortrait } from '../components/SpeciesPortrait';

interface FieldGuidePageProps {
  speciesList: SpeciesRecord[];
  loadState: 'loading' | 'ready' | 'error';
  errorMessage: string;
  onRetry: () => void;
}

export function FieldGuidePage({
  speciesList,
  loadState,
  errorMessage,
  onRetry,
}: FieldGuidePageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [visibleCount, setVisibleCount] = useState(FIELD_GUIDE_PAGE_SIZE);

  const query = searchParams.get('q') ?? '';
  const selectedClass = searchParams.get('class') ?? '';
  const selectedOrder = searchParams.get('order') ?? '';

  // Reset pagination whenever filters change
  useEffect(() => {
    setVisibleCount(FIELD_GUIDE_PAGE_SIZE);
  }, [query, selectedClass, selectedOrder]);

  const { classes, orders } = useMemo(
    () => getFilterOptions(speciesList, selectedClass),
    [speciesList, selectedClass],
  );

  const filteredSpecies = useMemo(
    () =>
      filterFieldGuideSpecies(speciesList, {
        q: query,
        className: selectedClass,
        orderName: selectedOrder,
      }),
    [speciesList, query, selectedClass, selectedOrder],
  );

  const visibleSpecies = useMemo(
    () => filteredSpecies.slice(0, visibleCount),
    [filteredSpecies, visibleCount],
  );

  const hasActiveFilters = Boolean(query.trim() || selectedClass || selectedOrder);
  const remainingCount = Math.max(0, filteredSpecies.length - visibleSpecies.length);

  const updateFilterParam = (key: 'q' | 'class' | 'order', value: string) => {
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
              {speciesList.length || 300}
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
            <p className="mt-3 text-xs text-[#5E766C] tabular-nums">
              Showing <strong className="text-[#172B24]">{visibleSpecies.length}</strong> of{' '}
              <strong className="text-[#172B24]">{filteredSpecies.length}</strong> matching{' '}
              {filteredSpecies.length === 1 ? 'animal' : 'animals'}
              {selectedClass ? ` in Class ${selectedClass}` : ''}
              {selectedOrder ? ` · Order ${selectedOrder}` : ''}
            </p>
          )}
        </section>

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
        {loadState === 'ready' && filteredSpecies.length === 0 && (
          <div
            role="status"
            data-testid="field-guide-empty"
            className="rounded-3xl bg-white border border-[#E6DFC8] p-10 max-w-lg mx-auto text-center space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#B45309] mx-auto flex items-center justify-center">
              <Compass className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#172B24]">
              No animals match these filters
            </h2>
            <p className="text-sm text-[#4B6359] leading-relaxed">
              Try clearing your search or choosing a different Class or Order to see more creatures.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center justify-center px-5 h-11 rounded-2xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* 1 / 2 / 3 Column Responsive Wildlife Grid */}
        {loadState === 'ready' && visibleSpecies.length > 0 && (
          <>
            <div
              data-testid="field-guide-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {visibleSpecies.map((animal) => {
                const palette = getClassPalette(animal.class);
                return (
                  <Link
                    key={animal.id}
                    to={`/animals/${animal.id}`}
                    className="group rounded-3xl bg-white border border-[#E6DFC8] overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-lg hover:border-[#CFE3C8] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
                  >
                    <div className="h-56 w-full overflow-hidden bg-[#F2EDE0]">
                      <SpeciesPortrait
                        species={animal}
                        size="lg"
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
