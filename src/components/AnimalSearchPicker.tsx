import { useEffect, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import { SpeciesPortrait } from './SpeciesPortrait';

interface AnimalSearchPickerProps {
  id: string;
  label: string;
  placeholder: string;
  speciesList: SpeciesRecord[];
  selectedId: string;
  onChange: (id: string) => void;
  accent?: 'amber' | 'indigo' | 'teal';
}

const MAX_VISIBLE_OPTIONS = 40;

export function AnimalSearchPicker({
  id,
  label,
  placeholder,
  speciesList,
  selectedId,
  onChange,
  accent = 'teal',
}: AnimalSearchPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedSpecies = useMemo(
    () => speciesList.find((s) => s.id === selectedId) ?? null,
    [speciesList, selectedId],
  );

  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(selectedSpecies?.name ?? '');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  // Always sync displayed text and close the listbox whenever selection changes externally
  // (e.g., clicking a Surprising Pair, Clear, Reset, or Time Machine)
  useEffect(() => {
    setQuery(selectedSpecies?.name ?? '');
    setIsOpen(false);
  }, [selectedId, selectedSpecies]);

  // Close popup on click or focus outside the combobox
  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideEvent = (event: Event) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setQuery(selectedSpecies?.name ?? '');
      }
    };
    document.addEventListener('pointerdown', handleOutsideEvent);
    document.addEventListener('focusin', handleOutsideEvent);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideEvent);
      document.removeEventListener('focusin', handleOutsideEvent);
    };
  }, [isOpen, selectedSpecies]);

  const filteredSpecies = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    // If the input text matches the already-selected animal verbatim, show the full list so switching is effortless
    if (!trimmed || (selectedSpecies && trimmed === selectedSpecies.name.toLowerCase())) {
      return speciesList;
    }

    const startsWithMatches: SpeciesRecord[] = [];
    const containsMatches: SpeciesRecord[] = [];

    for (const species of speciesList) {
      const nameLower = species.name.toLowerCase();
      if (nameLower.startsWith(trimmed)) {
        startsWithMatches.push(species);
        continue;
      }
      const haystack = `${nameLower} ${species.class.toLowerCase()} ${species.order.toLowerCase()} ${species.family.toLowerCase()} ${species.genus.toLowerCase()} ${species.habitat.toLowerCase()}`;
      if (haystack.includes(trimmed)) {
        containsMatches.push(species);
      }
    }

    return [...startsWithMatches, ...containsMatches];
  }, [speciesList, query, selectedSpecies]);

  const visibleOptions = useMemo(
    () => filteredSpecies.slice(0, MAX_VISIBLE_OPTIONS),
    [filteredSpecies],
  );

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, isOpen]);

  const listboxId = `${id}-listbox`;

  const accentDotClass =
    accent === 'amber'
      ? 'bg-amber-500'
      : accent === 'indigo'
        ? 'bg-indigo-500'
        : 'bg-teal-600';

  const commitSelection = (species: SpeciesRecord) => {
    onChange(species.id);
    setQuery(species.name);
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange('');
    setQuery('');
    setIsOpen(true);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else if (visibleOptions.length > 0) {
        setHighlightedIndex((prev) => (prev + 1) % visibleOptions.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
      } else if (visibleOptions.length > 0) {
        setHighlightedIndex((prev) => (prev - 1 + visibleOptions.length) % visibleOptions.length);
      }
    } else if (event.key === 'Enter' && isOpen) {
      event.preventDefault();
      const target = visibleOptions[highlightedIndex];
      if (target) {
        commitSelection(target);
      }
    } else if (event.key === 'Escape') {
      setIsOpen(false);
      setQuery(selectedSpecies?.name ?? '');
    }
  };

  return (
    <div ref={containerRef} className="relative flex-1 min-w-[200px] max-w-full sm:max-w-[260px]">
      <label htmlFor={id} className="flex items-center gap-1.5 text-xs font-medium text-slate-600 mb-1">
        <span className={`w-2 h-2 rounded-full ${accentDotClass}`} aria-hidden="true" />
        <span>{label}</span>
      </label>

      <div className="relative flex items-center">
        <span
          className="pointer-events-none absolute left-3 text-slate-400 flex items-center"
          aria-hidden="true"
        >
          <Search className="w-4 h-4" />
        </span>

        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={
            isOpen && visibleOptions[highlightedIndex]
              ? `${id}-option-${visibleOptions[highlightedIndex].id}`
              : undefined
          }
          value={query}
          placeholder={placeholder}
          onFocus={() => {
            setIsOpen(true);
            if (selectedSpecies && query === selectedSpecies.name) {
              inputRef.current?.select();
            }
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
            if (e.target.value.trim() === '' && selectedId) {
              onChange('');
            }
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          className="w-full h-11 pl-9 pr-14 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:border-teal-600 transition-colors"
        />

        <div className="absolute right-2 flex items-center gap-0.5">
          {(query || selectedId) && (
            <button
              type="button"
              onClick={handleClear}
              aria-label={`Clear ${label.toLowerCase()}`}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            aria-label={`Toggle ${label.toLowerCase()} list`}
            onClick={() => {
              setIsOpen((prev) => !prev);
              if (!isOpen) {
                inputRef.current?.focus();
              }
            }}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 mt-1.5 z-40 rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden"
        >
          {visibleOptions.length === 0 ? (
            <div className="px-3.5 py-4 text-xs text-slate-500 text-center">
              No animals matched &ldquo;{query}&rdquo;. Try typing an animal name, habitat, or class.
            </div>
          ) : (
            <ul className="max-h-72 overflow-y-auto py-1 divide-y divide-slate-100/80">
              {visibleOptions.map((species, idx) => {
                const isSelected = species.id === selectedId;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li
                    key={species.id}
                    id={`${id}-option-${species.id}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commitSelection(species);
                    }}
                    className={`flex items-center gap-2.5 px-3 py-2 cursor-pointer transition-colors ${
                      isHighlighted
                        ? 'bg-teal-50/90 text-teal-950'
                        : isSelected
                          ? 'bg-slate-50 text-slate-900'
                          : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <SpeciesPortrait species={species} size="sm" className="w-8 h-8 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold leading-tight truncate">
                        {species.name}
                      </span>
                      <span className="block text-[11px] text-slate-500 truncate mt-0.5">
                        {species.class}
                        <span aria-hidden="true" className="mx-1 text-slate-300">
                          ·
                        </span>
                        {species.order}
                      </span>
                    </div>
                    {isSelected && (
                      <span className="text-[11px] font-semibold text-teal-700 shrink-0">
                        Picked
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {filteredSpecies.length > MAX_VISIBLE_OPTIONS && (
            <div className="px-3 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 text-center tabular-nums">
              Showing {MAX_VISIBLE_OPTIONS} of {filteredSpecies.length} animals — type to narrow down
            </div>
          )}
        </div>
      )}
    </div>
  );
}
