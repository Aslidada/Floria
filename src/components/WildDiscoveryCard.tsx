import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, GitBranch, Info, ShieldCheck, X } from 'lucide-react';
import type { SpeciesRecord } from '../types/species';
import type { DynamicAnimalRecord } from '../types/wildDiscovery';
import type { TaxonomyReconciliationResult } from '../utils/taxonomyReconciliation';
import { getClassPalette } from '../utils/classColors';
import { SpeciesPortrait } from './SpeciesPortrait';
import { AttributionFooter } from './AttributionFooter';

interface WildDiscoveryCardProps {
  animal: DynamicAnimalRecord;
  reconciliation: TaxonomyReconciliationResult;
  onPreviewOnTree?: (species: SpeciesRecord, animal: DynamicAnimalRecord) => void;
  onDismiss?: () => void;
}

const RANK_ENTRIES: Array<{ key: keyof DynamicAnimalRecord['taxonomy']; label: string }> = [
  { key: 'kingdom', label: 'Kingdom' },
  { key: 'phylum', label: 'Phylum' },
  { key: 'class', label: 'Class' },
  { key: 'order', label: 'Order' },
  { key: 'family', label: 'Family' },
  { key: 'genus', label: 'Genus' },
  { key: 'species', label: 'Species' },
];

export function WildDiscoveryCard({
  animal,
  reconciliation,
  onPreviewOnTree,
  onDismiss,
}: WildDiscoveryCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [animal.id, animal.image?.imageUrl]);

  const displayTaxonomy = reconciliation.reconciledTaxonomy ?? animal.taxonomy;
  const palette = getClassPalette(displayTaxonomy.class || animal.taxonomy.class);
  const showLicensedPhoto = Boolean(animal.image?.imageUrl && !imgFailed);

  // Fallback SpeciesRecord used only to render our built-in vector archetype illustration
  // when no open-licensed (PD / CC0 / CC BY / CC BY-SA) photo is available.
  const illustrationFallbackSpecies: SpeciesRecord = reconciliation.previewSpeciesRecord
    ? { ...reconciliation.previewSpeciesRecord, imageUrl: '' }
    : {
        id: animal.id,
        name: animal.commonName,
        genus: displayTaxonomy.genus || 'Animalia',
        species: displayTaxonomy.species || 'sp.',
        kingdom: displayTaxonomy.kingdom || 'Animalia',
        phylum: displayTaxonomy.phylum || 'Chordata',
        class: displayTaxonomy.class || 'Mammalia',
        order: displayTaxonomy.order || 'Unknown',
        family: displayTaxonomy.family || 'Unknown',
        habitat: 'Wild database discovery',
        clues: animal.shortDescription || '',
        cousin: '',
        imageUrl: '',
      };

  return (
    <article
      data-testid="wild-discovery-card"
      aria-label={`Wild Database Discovery: ${animal.commonName}`}
      className="rounded-3xl bg-white border border-[#D8D0B8] shadow-sm overflow-hidden"
    >
      {/* Top quiet eyebrow bar */}
      <div className="px-5 py-3 bg-[#FAF7EE] border-b border-[#E6DFC8] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#15803D] min-w-0">
          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            Wild Database Discovery
            <span className="hidden sm:inline font-medium text-[#4B6359]">
              <span aria-hidden="true" className="mx-1.5 text-[#B8C4BE]">
                ·
              </span>
              External preview
            </span>
          </span>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close wild discovery card"
            className="inline-flex items-center justify-center w-8 h-8 rounded-xl text-[#4B6359] hover:text-[#172B24] hover:bg-[#EFEAD8] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Main 2-column content body */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Media Column */}
        <div
          className="lg:col-span-5 p-5 flex flex-col justify-between gap-2.5 border-b lg:border-b-0 lg:border-r border-[#EFEAD8]"
          style={{ backgroundColor: `${palette.hexBg}55` }}
        >
          <div className="w-full aspect-[16/11] rounded-2xl overflow-hidden border border-[#E6DFC8] bg-[#F2EDE0]">
            {showLicensedPhoto && animal.image ? (
              <img
                src={animal.image.imageUrl}
                alt={`${animal.commonName} (${animal.scientificName})`}
                width={640}
                height={440}
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="async"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <SpeciesPortrait
                species={illustrationFallbackSpecies}
                size="lg"
                className="!h-full !w-full !rounded-none"
              />
            )}
          </div>

          <p className="text-[11px] text-[#526B60] flex items-center gap-1.5 leading-snug">
            <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
            {showLicensedPhoto && animal.image ? (
              <span>
                Open-licensed photo verified (
                {animal.image.provider === 'wikimedia-commons'
                  ? 'Wikimedia Commons'
                  : 'iNaturalist'}
                )
              </span>
            ) : (
              <span>Original App Illustration · No open-licensed photo available</span>
            )}
          </p>
        </div>

        {/* Details Column */}
        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            {/* Title & Classification Line */}
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#172B24] leading-tight">
                {animal.commonName}
              </h2>
              <p className="font-display italic text-base sm:text-lg text-[#526B60] mt-0.5">
                {animal.scientificName}
              </p>

              <p className="mt-2 text-xs sm:text-sm text-[#4B6359] flex flex-wrap items-center gap-x-1.5 gap-y-1">
                <span className="font-semibold" style={{ color: palette.hexInk }}>
                  Class {displayTaxonomy.class || 'Unknown'}
                </span>
                {displayTaxonomy.order && (
                  <>
                    <span aria-hidden="true" className="text-[#C1CBC6]">
                      ·
                    </span>
                    <span>Order {displayTaxonomy.order}</span>
                  </>
                )}
                {displayTaxonomy.family && (
                  <>
                    <span aria-hidden="true" className="text-[#C1CBC6]">
                      ·
                    </span>
                    <span>Family {displayTaxonomy.family}</span>
                  </>
                )}
                {animal.conservationStatus && (
                  <>
                    <span aria-hidden="true" className="text-[#C1CBC6]">
                      ·
                    </span>
                    <span className="font-medium text-[#172B24]">
                      IUCN: {animal.conservationStatus.label}
                    </span>
                  </>
                )}
              </p>
            </div>

            {/* Wikidata CC0 Structured Description (no Wikipedia prose) */}
            {animal.shortDescription && (
              <p
                data-testid="wild-discovery-description"
                className="text-sm text-[#354B42] leading-relaxed border-l-2 border-[#15803D]/35 pl-3.5"
              >
                {animal.shortDescription.charAt(0).toUpperCase() + animal.shortDescription.slice(1)}
              </p>
            )}

            {/* 7-Rank GBIF Linnaean Spine */}
            <section aria-label="GBIF Backbone Taxonomy">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#526B60] mb-2">
                Verified GBIF Lineage
              </h3>
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {RANK_ENTRIES.map(({ key, label }) => {
                  const val = displayTaxonomy[key];
                  if (!val) return null;
                  return (
                    <div
                      key={key}
                      className="rounded-xl bg-[#FFFDF7] border border-[#ECE5D3] px-2.5 py-2 min-w-0"
                    >
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#647A70]">
                        {label}
                      </dt>
                      <dd
                        className={`font-medium text-[#172B24] truncate mt-0.5 ${
                          key === 'genus' || key === 'species' ? 'italic' : ''
                        }`}
                      >
                        {val}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          </div>

          {/* Reconciliation & Action Bar */}
          <div className="pt-4 border-t border-[#EFEAD8] space-y-3">
            {reconciliation.status === 'curated-match' && reconciliation.matchedCuratedSpecies && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#ECFDF3] border border-[#BBF7D0] px-4 py-3">
                <div className="flex items-start gap-2.5 text-sm text-[#14532D] min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold">Already in your Field Guide:</strong>{' '}
                    {reconciliation.matchedCuratedSpecies.name} has a full curated profile, Passport
                    stamp, and habitat notes.
                  </span>
                </div>
                <Link
                  to={`/animals/${reconciliation.matchedCuratedSpecies.id}`}
                  data-testid="wild-open-curated-link"
                  className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl bg-[#15803D] text-white text-xs font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open curated profile</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}

            {reconciliation.status === 'reconciled' &&
              reconciliation.attachable &&
              reconciliation.previewSpeciesRecord && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 text-xs text-[#4B6359]">
                    <p className="text-[#172B24] font-medium">
                      Matches your Tree of Life down to{' '}
                      <strong className="text-[#15803D]">
                        {reconciliation.matchedBranchLabel}
                      </strong>
                      .
                    </p>
                    <p className="text-[#5E766C]">
                      Session-only tree preview · Not saved to curated catalog or Passport.
                    </p>
                  </div>

                  {onPreviewOnTree && (
                    <button
                      type="button"
                      data-testid="wild-preview-on-tree-btn"
                      onClick={() =>
                        onPreviewOnTree(reconciliation.previewSpeciesRecord!, animal)
                      }
                      className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-2xl bg-[#15803D] text-white text-sm font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2"
                    >
                      <GitBranch className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Preview on Tree of Life</span>
                    </button>
                  )}
                </div>
              )}

            {reconciliation.status === 'unreconciled' && (
              <div className="flex items-start gap-2 rounded-2xl bg-[#FAF7EE] border border-[#E6DFC8] px-4 py-3 text-xs text-[#4B6359]">
                <Info className="w-4 h-4 text-[#6B4E16] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {reconciliation.reason ||
                    'Shown as a Wild Discovery card only because its full Animalia branch could not be matched to the tree.'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Centralized TASL Attribution Footer */}
      <AttributionFooter attributions={animal.attributions} />
    </article>
  );
}
