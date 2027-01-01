import type { ContentAttribution, LicenseTier } from '../utils/contentLicensing';

export interface WildTaxonomyRanks {
  kingdom: string;
  phylum: string;
  class: string;
  order: string;
  family: string;
  genus: string;
  species: string;
}

export interface WildConservationStatus {
  code: string;
  label: string;
}

export interface WildDiscoveryImage {
  imageUrl: string;
  provider: 'wikimedia-commons' | 'inaturalist';
  licenseTier: Exclude<LicenseTier, 'rejected'>;
}

export interface DynamicAnimalRecord {
  /** Strictly prefixed with `wild:` so external results never collide with curated catalog IDs */
  id: string;
  origin: 'external';
  commonName: string;
  scientificName: string;
  gbifUsageKey: number;
  inaturalistTaxonId?: number;
  wikidataId?: string;
  taxonomy: WildTaxonomyRanks;
  /** CC0 short structured description from Wikidata only (Wikipedia prose deferred) */
  shortDescription?: string;
  conservationStatus?: WildConservationStatus;
  /** Null when no PD/CC0/CC-BY/CC-BY-SA photo is available (falls back to built-in app illustration) */
  image: WildDiscoveryImage | null;
  /** Centralized TASL attribution records for taxonomy, facts, and image */
  attributions: ContentAttribution[];
}

export interface WildLookupApiResponse {
  status: 'found' | 'not-found' | 'error';
  query: string;
  animal?: DynamicAnimalRecord;
  message?: string;
}
