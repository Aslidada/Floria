import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookImage, GitBranch, ScanSearch, Sparkles } from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import { MysterySpecimenLab } from './MysterySpecimenLab';
import { PlotTwistsLab } from './PlotTwistsLab';
import { EvolutionForkLab } from './EvolutionForkLab';
import { SketchbookComicsLab } from './SketchbookComicsLab';

export type DiscoveryLabMode = 'mystery' | 'twists' | 'forks' | 'comics';

interface DiscoveryLabViewProps {
  speciesList: SpeciesRecord[];
  onOpenSpecies: (species: SpeciesRecord) => void;
  onCompareOnTree: (firstId: string, secondId: string) => void;
}

const LAB_MODES: Array<{
  id: DiscoveryLabMode;
  label: string;
  description: string;
  icon: typeof ScanSearch;
}> = [
  {
    id: 'mystery',
    label: 'Mystery Specimen Scanner',
    description: 'Scan skeletons, superpowers, and fossil ages to deduce a hidden animal.',
    icon: ScanSearch,
  },
  {
    id: 'twists',
    label: 'Evolution Plot-Twists',
    description: 'Predict which two animals share a more recent ancestor—prepare to be surprised!',
    icon: Sparkles,
  },
  {
    id: 'forks',
    label: 'Evolution Fork Lab',
    description: 'Choose traits across millions of years and see which real animals evolve!',
    icon: GitBranch,
  },
  {
    id: 'comics',
    label: 'Sketchbook Comics',
    description: 'Original hand-drawn creature comics paired with lift-up real taxonomy fact-checks.',
    icon: BookImage,
  },
];

function isValidLabMode(value: string | null): value is DiscoveryLabMode {
  return value === 'mystery' || value === 'twists' || value === 'forks' || value === 'comics';
}

export function DiscoveryLabView({
  speciesList,
  onOpenSpecies,
  onCompareOnTree,
}: DiscoveryLabViewProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeLab, setActiveLab] = useState<DiscoveryLabMode>(() =>
    isValidLabMode(tabParam) ? tabParam : 'mystery',
  );

  useEffect(() => {
    if (isValidLabMode(tabParam) && tabParam !== activeLab) {
      setActiveLab(tabParam);
    }
  }, [tabParam, activeLab]);

  const handleSelectLab = (nextLab: DiscoveryLabMode) => {
    setActiveLab(nextLab);
    const nextParams = new URLSearchParams(searchParams);
    if (nextLab === 'mystery') {
      nextParams.delete('tab');
    } else {
      nextParams.set('tab', nextLab);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const activeMeta = LAB_MODES.find((m) => m.id === activeLab) ?? LAB_MODES[0];

  return (
    <div className="space-y-4">
      {/* Lab Sub-Switcher */}
      <section
        aria-label="Discovery Lab activities"
        className="rounded-2xl bg-white border border-slate-200/90 p-4 shadow-xs flex flex-col xl:flex-row xl:items-center justify-between gap-3.5"
      >
        <div className="space-y-0.5 min-w-0 xl:max-w-sm">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
            Discovery Lab
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-snug">
            {activeMeta.description}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Choose a science lab"
          className="flex flex-wrap items-center gap-1.5 shrink-0"
        >
          {LAB_MODES.map((lab) => {
            const Icon = lab.icon;
            const isActive = activeLab === lab.id;
            return (
              <button
                key={lab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                data-testid={`lab-subtab-${lab.id}`}
                onClick={() => handleSelectLab(lab.id)}
                className={`inline-flex items-center gap-1.5 px-3 min-h-[42px] rounded-xl border text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${
                  isActive
                    ? 'bg-teal-700 border-teal-700 text-white shadow-xs'
                    : 'bg-slate-50/90 border-slate-200 text-slate-700 hover:bg-teal-50/70 hover:border-teal-300 hover:text-teal-900'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{lab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Lab Body */}
      {activeLab === 'mystery' && (
        <MysterySpecimenLab
          speciesList={speciesList}
          onOpenSpecies={onOpenSpecies}
          onCompareOnTree={onCompareOnTree}
        />
      )}

      {activeLab === 'twists' && (
        <PlotTwistsLab
          speciesList={speciesList}
          onOpenSpecies={onOpenSpecies}
          onCompareOnTree={onCompareOnTree}
        />
      )}

      {activeLab === 'forks' && (
        <EvolutionForkLab
          speciesList={speciesList}
          onOpenSpecies={onOpenSpecies}
          onCompareOnTree={onCompareOnTree}
        />
      )}

      {activeLab === 'comics' && (
        <SketchbookComicsLab
          speciesList={speciesList}
          onOpenSpecies={onOpenSpecies}
          onCompareOnTree={onCompareOnTree}
        />
      )}
    </div>
  );
}
