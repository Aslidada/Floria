import type { SpeciesRecord } from '../types/species';
import type { DynamicAnimalRecord, WildTaxonomyRanks } from '../types/wildDiscovery';

export type ReconciliationRank = 'kingdom' | 'phylum' | 'class' | 'order' | 'family' | 'genus';

export interface TaxonomyReconciliationResult {
  status: 'curated-match' | 'reconciled' | 'unreconciled';
  /** Present when the searched animal already exists in the curated catalog */
  matchedCuratedSpecies?: SpeciesRecord;
  /** True only when all ranks are valid Animalia and safe for temporary tree preview */
  attachable: boolean;
  /** Deepest curated rank that already exists in the curated catalog */
  matchedRank?: ReconciliationRank;
  /** Human-readable label of the deepest matching curated branch (e.g. "Class Aves") */
  matchedBranchLabel?: string;
  /** Ranks below the matched branch that will be shown temporarily in preview */
  newPreviewBranches: string[];
  /** Normalized taxonomy aligned to curated class conventions */
  reconciledTaxonomy?: WildTaxonomyRanks;
  /** Isolated temporary SpeciesRecord (`id: wild:gbif-...`) for preview-only tree rendering */
  previewSpeciesRecord?: SpeciesRecord;
  reason?: string;
}

/**
 * GBIF Backbone Taxonomy separates traditional Reptilia into Squamata, Testudines,
 * and Crocodylia, and separates Chondrichthyes into Elasmobranchii / Holocephali.
 * Mapping these to the curated catalog's school-standard Class labels keeps
 * temporary Tree previews accurately placed alongside related curated animals.
 */
const GBIF_TO_CURATED_CLASS_ALIASES: Record<string, string> = {
  squamata: 'Reptilia',
  testudines: 'Reptilia',
  crocodylia: 'Reptilia',
  rhynchocephalia: 'Reptilia',
  elasmobranchii: 'Chondrichthyes',
  holocephali: 'Chondrichthyes',
  teleostei: 'Actinopterygii',
};

const VALID_TAXON_TOKEN = /^[A-Za-z][A-Za-z\s-]{1,60}$/;

function cleanRankValue(value: string | undefined | null): string {
  if (!value || typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim();
}

function extractSpeciesEpithet(genus: string, speciesField: string, scientificName: string): string {
  const cleanedSpecies = cleanRankValue(speciesField);
  if (cleanedSpecies) {
    const parts = cleanedSpecies.split(' ');
    // GBIF `species` field is often the full binomial ("Balaeniceps rex") — take the epithet
    if (parts.length >= 2 && parts[0].toLowerCase() === genus.toLowerCase()) {
      return parts[1].toLowerCase();
    }
    if (parts.length === 1) {
      return parts[0].toLowerCase();
    }
  }
  const sciParts = cleanRankValue(scientificName).split(' ');
  if (sciParts.length >= 2) {
    return sciParts[1].toLowerCase();
  }
  return '';
}

function formatRankLabel(rank: ReconciliationRank, value: string): string {
  const titleRank = rank.charAt(0).toUpperCase() + rank.slice(1);
  return `${titleRank} ${value}`;
}

export function isWildPreviewSpeciesId(speciesId: string | undefined | null): boolean {
  return typeof speciesId === 'string' && speciesId.startsWith('wild:');
}

/**
 * Reconciles an externally retrieved animal against the curated catalog without
 * mutating the curated dataset. Detects existing curated matches, normalizes
 * GBIF backbone ranks to curated casing/class conventions, and produces an
 * isolated preview-only SpeciesRecord when safe to attach.
 */
export function reconcileWildAnimalWithCatalog(
  animal: DynamicAnimalRecord,
  curatedSpecies: SpeciesRecord[],
): TaxonomyReconciliationResult {
  const kingdom = cleanRankValue(animal.taxonomy.kingdom);
  const phylum = cleanRankValue(animal.taxonomy.phylum);
  const rawClass = cleanRankValue(animal.taxonomy.class);
  const order = cleanRankValue(animal.taxonomy.order);
  const family = cleanRankValue(animal.taxonomy.family);
  const genus = cleanRankValue(animal.taxonomy.genus);
  const speciesEpithet = extractSpeciesEpithet(
    genus,
    animal.taxonomy.species,
    animal.scientificName,
  );

  // 1. Check if this animal is ALREADY in the curated catalog (by scientific binomial or exact common name)
  const normalizedBinomial = genus && speciesEpithet ? `${genus} ${speciesEpithet}`.toLowerCase() : '';
  const normalizedCommon = cleanRankValue(animal.commonName).toLowerCase();

  const existingMatch = curatedSpecies.find((sp) => {
    const curatedBinomial = `${sp.genus} ${sp.species}`.trim().toLowerCase();
    if (normalizedBinomial && curatedBinomial === normalizedBinomial) return true;
    if (normalizedCommon && sp.name.trim().toLowerCase() === normalizedCommon) return true;
    return false;
  });

  if (existingMatch) {
    return {
      status: 'curated-match',
      matchedCuratedSpecies: existingMatch,
      attachable: false,
      newPreviewBranches: [],
      reason: `${existingMatch.name} is already in your curated Field Guide.`,
    };
  }

  // 2. Enforce strict Animalia + complete Linnaean spine before allowing tree preview
  if (kingdom.toLowerCase() !== 'animalia') {
    return {
      status: 'unreconciled',
      attachable: false,
      newPreviewBranches: [],
      reason: 'Only Kingdom Animalia species can be previewed on this tree.',
    };
  }

  const requiredChecks: Array<[string, string]> = [
    ['phylum', phylum],
    ['class', rawClass],
    ['order', order],
    ['family', family],
    ['genus', genus],
    ['species', speciesEpithet],
  ];

  for (const [rankName, val] of requiredChecks) {
    if (!val || !VALID_TAXON_TOKEN.test(val)) {
      return {
        status: 'unreconciled',
        attachable: false,
        newPreviewBranches: [],
        reason: `Incomplete ${rankName} taxonomy from GBIF — shown as a Wild Discovery card only.`,
      };
    }
  }

  // 3. Build canonical lookup maps from the curated catalog to preserve exact casing
  const canonicalByRank: Record<ReconciliationRank, Map<string, string>> = {
    kingdom: new Map(),
    phylum: new Map(),
    class: new Map(),
    order: new Map(),
    family: new Map(),
    genus: new Map(),
  };

  for (const sp of curatedSpecies) {
    canonicalByRank.kingdom.set(sp.kingdom.toLowerCase(), sp.kingdom);
    canonicalByRank.phylum.set(sp.phylum.toLowerCase(), sp.phylum);
    canonicalByRank.class.set(sp.class.toLowerCase(), sp.class);
    canonicalByRank.order.set(sp.order.toLowerCase(), sp.order);
    canonicalByRank.family.set(sp.family.toLowerCase(), sp.family);
    canonicalByRank.genus.set(sp.genus.toLowerCase(), sp.genus);
  }

  const mappedClass = GBIF_TO_CURATED_CLASS_ALIASES[rawClass.toLowerCase()] ?? rawClass;

  const reconciled: WildTaxonomyRanks = {
    kingdom: canonicalByRank.kingdom.get(kingdom.toLowerCase()) ?? 'Animalia',
    phylum: canonicalByRank.phylum.get(phylum.toLowerCase()) ?? phylum,
    class: canonicalByRank.class.get(mappedClass.toLowerCase()) ?? mappedClass,
    order: canonicalByRank.order.get(order.toLowerCase()) ?? order,
    family: canonicalByRank.family.get(family.toLowerCase()) ?? family,
    genus: canonicalByRank.genus.get(genus.toLowerCase()) ?? genus,
    species: speciesEpithet,
  };

  // 4. Find deepest matching curated ancestor rank so we can show the user exact placement
  const orderedRanks: ReconciliationRank[] = [
    'kingdom',
    'phylum',
    'class',
    'order',
    'family',
    'genus',
  ];

  let matchedRank: ReconciliationRank = 'kingdom';
  let matchedBranchLabel = 'Kingdom Animalia';
  const newPreviewBranches: string[] = [];

  for (const rank of orderedRanks) {
    const val = reconciled[rank];
    if (canonicalByRank[rank].has(val.toLowerCase())) {
      matchedRank = rank;
      matchedBranchLabel = formatRankLabel(rank, val);
    } else {
      newPreviewBranches.push(formatRankLabel(rank, val));
    }
  }

  const imageAttribution = animal.attributions.find((a) => a.role === 'image');

  const previewSpeciesRecord: SpeciesRecord = {
    id: animal.id.startsWith('wild:') ? animal.id : `wild:gbif-${animal.gbifUsageKey}`,
    name: animal.commonName,
    genus: reconciled.genus,
    species: reconciled.species,
    kingdom: reconciled.kingdom,
    phylum: reconciled.phylum,
    class: reconciled.class,
    order: reconciled.order,
    family: reconciled.family,
    habitat: animal.conservationStatus
      ? `IUCN Status: ${animal.conservationStatus.label}`
      : 'Wild database discovery (GBIF & Wikidata)',
    clues:
      animal.shortDescription ||
      `Verified Animalia species in Family ${reconciled.family} (Order ${reconciled.order}).`,
    cousin: `Temporarily placed under ${matchedBranchLabel} using GBIF Backbone Taxonomy.`,
    imageUrl: animal.image?.imageUrl ?? '',
    photoCredit: imageAttribution?.creator,
    photoLicense: imageAttribution?.licenseCode ?? 'Original App Illustration',
    photoSourceUrl: imageAttribution?.sourceUrl,
  };

  return {
    status: 'reconciled',
    attachable: true,
    matchedRank,
    matchedBranchLabel,
    newPreviewBranches,
    reconciledTaxonomy: reconciled,
    previewSpeciesRecord,
  };
}
