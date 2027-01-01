import { Suspense, lazy, useEffect, useState } from 'react';
import type { SpeciesRecord } from '../types/species';
import { getClassPalette } from '../utils/classColors';

const LazySpeciesSvgFallback = lazy(() =>
  import('./SpeciesSvgFallback').then((mod) => ({ default: mod.SpeciesSvgFallback })),
);

interface SpeciesPortraitProps {
  species: SpeciesRecord;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function SpeciesPortrait({
  species,
  size = 'md',
  className = '',
}: SpeciesPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const palette = getClassPalette(species.class);

  useEffect(() => {
    setImgFailed(false);
  }, [species.imageUrl, species.id]);

  const sizeClass =
    size === 'sm'
      ? 'w-11 h-11 rounded-xl'
      : size === 'lg'
        ? 'w-full h-48 sm:h-56 rounded-2xl'
        : 'w-full h-24 rounded-xl';

  const hasCustomUrl = Boolean(species.imageUrl && species.imageUrl.trim().length > 0);

  if (hasCustomUrl && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden shrink-0 ${sizeClass} ${className}`}
        style={{ backgroundColor: palette.hexBg }}
      >
        <img
          src={species.imageUrl}
          alt={species.name}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center"
        />
      </div>
    );
  }

  // Lazy-load the 65-archetype SVG illustration fallback strictly when offline or a photo fails
  return (
    <Suspense
      fallback={
        <div
          className={`relative shrink-0 ${sizeClass} ${className}`}
          style={{ backgroundColor: palette.hexBg }}
          aria-label={`Loading illustration of ${species.name}`}
        />
      }
    >
      <LazySpeciesSvgFallback species={species} size={size} className={className} />
    </Suspense>
  );
}
