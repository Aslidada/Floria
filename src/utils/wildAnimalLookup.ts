import type {
  DynamicAnimalRecord,
  WildConservationStatus,
  WildLookupApiResponse,
} from '../types/wildDiscovery';
import {
  buildGbifTaxonomyAttribution,
  buildWikidataFactsAttribution,
  selectBestLicensedImage,
  type CandidateMediaAsset,
  type ContentAttribution,
} from './contentLicensing';

const APP_USER_AGENT = 'TaxonomyExplorer/1.0 (Educational Animal Field Guide; open-license lookup)';
const UPSTREAM_TIMEOUT_MS = 4500;

export type FetchLike = (
  input: string,
  init?: { headers?: Record<string, string>; signal?: AbortSignal },
) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

const WIKIDATA_IUCN_STATUS: Record<string, WildConservationStatus> = {
  Q211005: { code: 'LC', label: 'Least Concern' },
  Q719675: { code: 'NT', label: 'Near Threatened' },
  Q278113: { code: 'VU', label: 'Vulnerable' },
  Q11394: { code: 'EN', label: 'Endangered' },
  Q219127: { code: 'CR', label: 'Critically Endangered' },
  Q239509: { code: 'EW', label: 'Extinct in the Wild' },
  Q237350: { code: 'EX', label: 'Extinct' },
  Q3245245: { code: 'DD', label: 'Data Deficient' },
};

const INAT_IUCN_STATUS: Record<string, WildConservationStatus> = {
  lc: { code: 'LC', label: 'Least Concern' },
  nt: { code: 'NT', label: 'Near Threatened' },
  vu: { code: 'VU', label: 'Vulnerable' },
  en: { code: 'EN', label: 'Endangered' },
  cr: { code: 'CR', label: 'Critically Endangered' },
  ew: { code: 'EW', label: 'Extinct in the Wild' },
  ex: { code: 'EX', label: 'Extinct' },
};

export function sanitizeAnimalQuery(raw: string | undefined | null): string {
  if (!raw || typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/[^a-zA-Z0-9\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length < 2 || cleaned.length > 80) return '';
  return cleaned;
}

async function fetchJsonWithTimeout(
  url: string,
  fetchImpl: FetchLike,
  timeoutMs = UPSTREAM_TIMEOUT_MS,
): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': APP_USER_AGENT,
      },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

interface InatPhoto {
  id?: number;
  license_code?: string | null;
  attribution?: string | null;
  medium_url?: string | null;
  url?: string | null;
}

interface InatTaxonResult {
  id?: number;
  name?: string;
  preferred_common_name?: string;
  rank?: string;
  observations_count?: number;
  conservation_status?: { status?: string } | null;
  default_photo?: InatPhoto | null;
  taxon_photos?: Array<{ photo?: InatPhoto | null }> | null;
}

interface InatLookupHit {
  taxonId: number;
  scientificName: string;
  commonName?: string;
  conservationStatus?: WildConservationStatus;
  photoCandidates: CandidateMediaAsset[];
}

function buildInatPhotoCandidate(photo: InatPhoto | null | undefined, taxonId: number): CandidateMediaAsset | null {
  if (!photo || !photo.license_code) return null;
  const rawUrl = photo.medium_url || (photo.url ? photo.url.replace('/square.', '/medium.') : '');
  if (!rawUrl) return null;
  const photoSource = photo.id
    ? `https://www.inaturalist.org/photos/${photo.id}`
    : `https://www.inaturalist.org/taxa/${taxonId}`;
  // Strip trailing "(c) ... some rights reserved" boilerplate gently if present while keeping creator name
  const creator = (photo.attribution ?? '')
    .replace(/^\(c\)\s*/i, '')
    .replace(/,?\s*(some rights reserved|no rights reserved|all rights reserved).*$/i, '')
    .trim();

  return {
    provider: 'inaturalist',
    imageUrl: rawUrl,
    creator,
    licenseRaw: photo.license_code,
    sourceUrl: photoSource,
  };
}

async function searchInaturalistAnimal(
  query: string,
  fetchImpl: FetchLike,
): Promise<InatLookupHit | null> {
  const params = new URLSearchParams({
    q: query,
    taxon_id: '1', // Strictly Kingdom Animalia
    rank: 'species',
    is_active: 'true',
    locale: 'en',
    per_page: '25',
  });
  const url = `https://api.inaturalist.org/v1/taxa?${params.toString()}`;
  const data = (await fetchJsonWithTimeout(url, fetchImpl)) as {
    results?: InatTaxonResult[];
  } | null;

  const results = Array.isArray(data?.results) ? data.results : [];
  if (results.length === 0) return null;

  const qLower = query.toLowerCase();
  const scoreMatch = (t: InatTaxonResult): number => {
    const common = t.preferred_common_name?.toLowerCase().trim() ?? '';
    const sci = t.name?.toLowerCase().trim() ?? '';
    if (common === qLower || sci === qLower) return 3;
    if (common.startsWith(`${qLower} `) || common.endsWith(` ${qLower}`)) return 2;
    if (common.includes(qLower) || sci.includes(qLower)) return 1;
    return 0;
  };

  // Prefer exact English common/scientific name match, then whole-word match, then observation count
  const sorted = [...results]
    .filter((t) => typeof t.id === 'number' && typeof t.name === 'string' && t.rank === 'species')
    .sort((a, b) => {
      const scoreDiff = scoreMatch(b) - scoreMatch(a);
      if (scoreDiff !== 0) return scoreDiff;
      return (b.observations_count ?? 0) - (a.observations_count ?? 0);
    });

  const best = sorted[0];
  if (!best || !best.id || !best.name) return null;

  const photoCandidates: CandidateMediaAsset[] = [];
  const seenUrls = new Set<string>();
  const rawPhotos: Array<InatPhoto | null | undefined> = [
    best.default_photo,
    ...(best.taxon_photos ?? []).map((tp) => tp?.photo),
  ];

  for (const photo of rawPhotos) {
    const candidate = buildInatPhotoCandidate(photo, best.id);
    if (candidate && !seenUrls.has(candidate.imageUrl)) {
      seenUrls.add(candidate.imageUrl);
      photoCandidates.push(candidate);
    }
  }

  const iucnCode = best.conservation_status?.status?.toLowerCase();
  const conservationStatus = iucnCode ? INAT_IUCN_STATUS[iucnCode] : undefined;

  return {
    taxonId: best.id,
    scientificName: best.name.trim(),
    commonName: best.preferred_common_name?.trim() || undefined,
    conservationStatus,
    photoCandidates,
  };
}

interface GbifMatchResponse {
  usageKey?: number;
  scientificName?: string;
  canonicalName?: string;
  rank?: string;
  matchType?: string;
  kingdom?: string;
  phylum?: string;
  class?: string;
  order?: string;
  family?: string;
  genus?: string;
  species?: string;
}

interface GbifTaxonHit {
  usageKey: number;
  scientificName: string;
  taxonomy: {
    kingdom: string;
    phylum: string;
    class: string;
    order: string;
    family: string;
    genus: string;
    species: string;
  };
}

function normalizeGbifRecord(raw: GbifMatchResponse | null | undefined): GbifTaxonHit | null {
  if (!raw || typeof raw.usageKey !== 'number' || raw.usageKey <= 0) return null;
  if (raw.matchType === 'NONE') return null;
  if (!raw.kingdom || raw.kingdom.toLowerCase() !== 'animalia') return null;
  if (raw.rank && raw.rank.toUpperCase() !== 'SPECIES') return null;

  const scientific = (raw.canonicalName || raw.species || raw.scientificName || '').trim();
  if (!scientific) return null;

  return {
    usageKey: raw.usageKey,
    scientificName: scientific,
    taxonomy: {
      kingdom: raw.kingdom.trim(),
      phylum: (raw.phylum ?? '').trim(),
      class: (raw.class ?? '').trim(),
      order: (raw.order ?? '').trim(),
      family: (raw.family ?? '').trim(),
      genus: (raw.genus ?? '').trim(),
      species: (raw.species ?? scientific).trim(),
    },
  };
}

async function resolveGbifTaxonomy(
  candidateScientificName: string,
  fallbackQuery: string,
  fetchImpl: FetchLike,
): Promise<GbifTaxonHit | null> {
  // 1. Primary exact match on scientific name in Kingdom Animalia
  const matchParams = new URLSearchParams({
    kingdom: 'Animalia',
    rank: 'SPECIES',
    name: candidateScientificName,
  });
  const matchUrl = `https://api.gbif.org/v1/species/match?${matchParams.toString()}`;
  const matchData = (await fetchJsonWithTimeout(matchUrl, fetchImpl)) as GbifMatchResponse | null;
  const matched = normalizeGbifRecord(matchData);
  if (matched) return matched;

  // 2. Fallback GBIF species search for common or alternate names
  const searchParams = new URLSearchParams({
    q: fallbackQuery,
    higherTaxonKey: '1', // Kingdom Animalia
    rank: 'SPECIES',
    status: 'ACCEPTED',
    limit: '5',
  });
  const searchUrl = `https://api.gbif.org/v1/species/search?${searchParams.toString()}`;
  const searchData = (await fetchJsonWithTimeout(searchUrl, fetchImpl)) as {
    results?: Array<GbifMatchResponse & { key?: number }>;
  } | null;

  const hits = Array.isArray(searchData?.results) ? searchData.results : [];
  for (const hit of hits) {
    const normalized = normalizeGbifRecord({
      ...hit,
      usageKey: hit.usageKey ?? hit.key,
    });
    if (normalized) return normalized;
  }

  return null;
}

interface WikidataFactsHit {
  entityId: string;
  label?: string;
  description?: string;
  conservationStatus?: WildConservationStatus;
  commonsImageFile?: string;
}

async function fetchWikidataFacts(
  scientificName: string,
  fetchImpl: FetchLike,
): Promise<WikidataFactsHit | null> {
  const searchParams = new URLSearchParams({
    action: 'wbsearchentities',
    search: scientificName,
    language: 'en',
    type: 'item',
    limit: '3',
    format: 'json',
  });
  const searchUrl = `https://www.wikidata.org/w/api.php?${searchParams.toString()}`;
  const searchData = (await fetchJsonWithTimeout(searchUrl, fetchImpl)) as {
    search?: Array<{ id?: string; label?: string; description?: string }>;
  } | null;

  const topId = searchData?.search?.find((item) => typeof item.id === 'string')?.id;
  if (!topId) return null;

  const entityParams = new URLSearchParams({
    action: 'wbgetentities',
    ids: topId,
    props: 'labels|descriptions|claims',
    languages: 'en',
    format: 'json',
  });
  const entityUrl = `https://www.wikidata.org/w/api.php?${entityParams.toString()}`;
  const entityData = (await fetchJsonWithTimeout(entityUrl, fetchImpl)) as {
    entities?: Record<
      string,
      {
        labels?: { en?: { value?: string } };
        descriptions?: { en?: { value?: string } };
        claims?: Record<
          string,
          Array<{
            mainsnak?: {
              datavalue?: { value?: string | { id?: string } };
            };
          }>
        >;
      }
    >;
  } | null;

  const entity = entityData?.entities?.[topId];
  if (!entity) return null;

  const p18Val = entity.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
  const commonsImageFile = typeof p18Val === 'string' && p18Val.trim() ? p18Val.trim() : undefined;

  const p141Val = entity.claims?.P141?.[0]?.mainsnak?.datavalue?.value;
  const iucnQid =
    p141Val && typeof p141Val === 'object' && typeof p141Val.id === 'string'
      ? p141Val.id
      : undefined;
  const conservationStatus = iucnQid ? WIKIDATA_IUCN_STATUS[iucnQid] : undefined;

  return {
    entityId: topId,
    label: entity.labels?.en?.value?.trim() || undefined,
    description: entity.descriptions?.en?.value?.trim() || undefined,
    conservationStatus,
    commonsImageFile,
  };
}

async function fetchWikimediaCommonsImage(
  fileName: string,
  fetchImpl: FetchLike,
): Promise<CandidateMediaAsset | null> {
  const title = fileName.startsWith('File:') ? fileName : `File:${fileName}`;
  const params = new URLSearchParams({
    action: 'query',
    titles: title,
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '640',
    format: 'json',
  });
  const url = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const data = (await fetchJsonWithTimeout(url, fetchImpl)) as {
    query?: {
      pages?: Record<
        string,
        {
          imageinfo?: Array<{
            thumburl?: string;
            url?: string;
            descriptionurl?: string;
            extmetadata?: Record<string, { value?: string }>;
          }>;
        }
      >;
    };
  } | null;

  const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
  const info = pages[0]?.imageinfo?.[0];
  if (!info) return null;

  const imageUrl = info.thumburl || info.url || '';
  const sourceUrl = info.descriptionurl || '';
  const meta = info.extmetadata ?? {};
  const licenseRaw = meta.LicenseShortName?.value ?? meta.License?.value ?? '';
  const licenseUrl = meta.LicenseUrl?.value;
  const creator = meta.Artist?.value ?? meta.Credit?.value ?? '';
  const nonFree = String(meta.NonFree?.value ?? '').toLowerCase() === 'true';

  if (!imageUrl || !sourceUrl) return null;

  return {
    provider: 'wikimedia-commons',
    imageUrl,
    creator,
    licenseRaw,
    licenseUrl,
    sourceUrl,
    nonFree,
  };
}

function toTitleCase(text: string): string {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Stateless, licensing-aware animal lookup orchestrating:
 * 1. iNaturalist (Animalia common-name search + secondary open-licensed photos)
 * 2. GBIF Backbone Taxonomy (authoritative taxonomic spine)
 * 3. Wikidata (CC0 structured description, IUCN status, and Wikimedia Commons P18 link)
 * 4. Wikimedia Commons (primary PD/CC0/CC-BY/CC-BY-SA image metadata)
 *
 * Wikipedia prose excerpts are intentionally deferred to avoid CC BY-SA prose complexity.
 */
export async function lookupWildAnimal(
  rawQuery: string,
  fetchImpl: FetchLike = fetch as unknown as FetchLike,
): Promise<WildLookupApiResponse> {
  const query = sanitizeAnimalQuery(rawQuery);
  if (!query) {
    return {
      status: 'error',
      query: rawQuery ?? '',
      message: 'Enter at least 2 letters of an animal name to search.',
    };
  }

  // Step 1: Resolve common name via iNaturalist (Animalia only)
  const inatHit = await searchInaturalistAnimal(query, fetchImpl);

  // Step 2: Validate canonical taxonomy via GBIF Backbone
  const gbifHit = await resolveGbifTaxonomy(
    inatHit?.scientificName || query,
    query,
    fetchImpl,
  );

  if (!gbifHit) {
    return {
      status: 'not-found',
      query,
      message: `No matching wild animal found for "${query}". Try a species name like "Kagu" or "Ocelot".`,
    };
  }

  // Step 3: Fetch Wikidata CC0 structured facts (+ P18 Commons file)
  const wikidataHit = await fetchWikidataFacts(gbifHit.scientificName, fetchImpl);

  // Step 4: Fetch Wikimedia Commons image metadata if Wikidata provided P18
  const candidateImages: CandidateMediaAsset[] = [];
  if (wikidataHit?.commonsImageFile) {
    const commonsCandidate = await fetchWikimediaCommonsImage(
      wikidataHit.commonsImageFile,
      fetchImpl,
    );
    if (commonsCandidate) {
      candidateImages.push(commonsCandidate);
    }
  }
  if (inatHit?.photoCandidates.length) {
    candidateImages.push(...inatHit.photoCandidates);
  }

  const approvedImage = selectBestLicensedImage(candidateImages);

  const attributions: ContentAttribution[] = [buildGbifTaxonomyAttribution(gbifHit.usageKey)];
  if (wikidataHit?.entityId) {
    attributions.push(buildWikidataFactsAttribution(wikidataHit.entityId));
  }
  if (approvedImage) {
    attributions.push(approvedImage.attribution);
  }

  const commonName =
    inatHit?.commonName ||
    (wikidataHit?.label &&
    wikidataHit.label.toLowerCase() !== gbifHit.scientificName.toLowerCase()
      ? toTitleCase(wikidataHit.label)
      : gbifHit.scientificName);

  const animal: DynamicAnimalRecord = {
    id: `wild:gbif-${gbifHit.usageKey}`,
    origin: 'external',
    commonName,
    scientificName: gbifHit.scientificName,
    gbifUsageKey: gbifHit.usageKey,
    inaturalistTaxonId: inatHit?.taxonId,
    wikidataId: wikidataHit?.entityId,
    taxonomy: gbifHit.taxonomy,
    shortDescription: wikidataHit?.description,
    conservationStatus: wikidataHit?.conservationStatus ?? inatHit?.conservationStatus,
    image: approvedImage
      ? {
          imageUrl: approvedImage.imageUrl,
          provider: approvedImage.provider,
          licenseTier: approvedImage.tier,
        }
      : null,
    attributions,
  };

  return {
    status: 'found',
    query,
    animal,
  };
}
