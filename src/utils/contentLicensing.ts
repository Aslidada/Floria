export type LicenseTier = 'pd-cc0' | 'cc-by' | 'cc-by-sa' | 'rejected';

export interface LicenseEvaluation {
  allowed: boolean;
  tier: LicenseTier;
  /** Preference rank: 3 = Public Domain / CC0 (best), 2 = CC BY, 1 = CC BY-SA, 0 = Rejected */
  rank: number;
  normalizedCode: string;
  licenseUrl: string;
  requiresAttribution: boolean;
  requiresShareAlike: boolean;
  reason?: string;
}

export interface ContentAttribution {
  role: 'taxonomy' | 'facts' | 'image';
  sourceName: string;
  creator: string;
  licenseCode: string;
  licenseUrl: string;
  sourceUrl: string;
}

export interface CandidateMediaAsset {
  provider: 'wikimedia-commons' | 'inaturalist';
  imageUrl: string;
  creator: string;
  licenseRaw: string;
  licenseUrl?: string;
  sourceUrl: string;
  nonFree?: boolean;
}

export interface ApprovedMediaAsset {
  provider: 'wikimedia-commons' | 'inaturalist';
  imageUrl: string;
  attribution: ContentAttribution;
  tier: Exclude<LicenseTier, 'rejected'>;
}

const ALLOWED_IMAGE_HOSTS = new Set([
  'upload.wikimedia.org',
  'thumb.wikimedia.org',
  'static.inaturalist.org',
  'inaturalist-open-data.s3.amazonaws.com',
]);

const DISALLOWED_LICENSE_PATTERN =
  /(^|[^a-z])(nc|nd|non[- ]?commercial|no[- ]?deriv|all rights reserved|fair use|copyrighted|restricted|proprietary)([^a-z]|$)/i;

export function isSafeHttpsUrl(raw: string | undefined | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isAllowedImageHost(raw: string | undefined | null): boolean {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_IMAGE_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function stripHtmlToPlainText(raw: string | undefined | null, maxLength = 140): string {
  if (!raw || typeof raw !== 'string') return '';
  const withoutTags = raw.replace(/<[^>]*>/g, ' ');
  const decoded = withoutTags
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
  return decoded.replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function extractVersion(raw: string): string {
  const match = raw.match(/\b(1\.0|2\.0|2\.5|3\.0|4\.0)\b/);
  return match ? match[1] : '4.0';
}

/**
 * Central license evaluator used across both static catalog validation and
 * dynamic animal discovery. Prefers Public Domain / CC0, permits CC BY and
 * CC BY-SA with mandatory attribution, and rejects NC/ND/All Rights Reserved.
 */
export function evaluateContentLicense(
  licenseRaw: string | undefined | null,
  explicitLicenseUrl?: string,
): LicenseEvaluation {
  if (!licenseRaw || typeof licenseRaw !== 'string' || !licenseRaw.trim()) {
    return {
      allowed: false,
      tier: 'rejected',
      rank: 0,
      normalizedCode: 'Unknown',
      licenseUrl: '',
      requiresAttribution: true,
      requiresShareAlike: false,
      reason: 'Missing license metadata.',
    };
  }

  const trimmed = licenseRaw.trim();
  const safeExplicitUrl = isSafeHttpsUrl(explicitLicenseUrl) ? explicitLicenseUrl!.trim() : '';

  if (DISALLOWED_LICENSE_PATTERN.test(trimmed)) {
    return {
      allowed: false,
      tier: 'rejected',
      rank: 0,
      normalizedCode: trimmed,
      licenseUrl: '',
      requiresAttribution: true,
      requiresShareAlike: false,
      reason: `License "${trimmed}" is restricted (NC, ND, or copyrighted).`,
    };
  }

  if (/^original app illustration$/i.test(trimmed)) {
    return {
      allowed: true,
      tier: 'pd-cc0',
      rank: 3,
      normalizedCode: 'Original App Illustration',
      licenseUrl: '',
      requiresAttribution: false,
      requiresShareAlike: false,
    };
  }

  if (/^(cc[- ]?0(\s*1\.0)?|cc0\b)/i.test(trimmed)) {
    return {
      allowed: true,
      tier: 'pd-cc0',
      rank: 3,
      normalizedCode: 'CC0 1.0',
      licenseUrl: safeExplicitUrl || 'https://creativecommons.org/publicdomain/zero/1.0/',
      requiresAttribution: false,
      requiresShareAlike: false,
    };
  }

  if (/^(public domain|pd\b|pd[- ]|pdm\b)/i.test(trimmed)) {
    return {
      allowed: true,
      tier: 'pd-cc0',
      rank: 3,
      normalizedCode: 'Public Domain',
      licenseUrl: safeExplicitUrl || 'https://creativecommons.org/publicdomain/mark/1.0/',
      requiresAttribution: false,
      requiresShareAlike: false,
    };
  }

  if (/^cc[- ]?by[- ]?sa\b/i.test(trimmed)) {
    const version = extractVersion(trimmed);
    return {
      allowed: true,
      tier: 'cc-by-sa',
      rank: 1,
      normalizedCode: `CC BY-SA ${version}`,
      licenseUrl:
        safeExplicitUrl || `https://creativecommons.org/licenses/by-sa/${version}/`,
      requiresAttribution: true,
      requiresShareAlike: true,
    };
  }

  if (/^cc[- ]?by\b/i.test(trimmed)) {
    const version = extractVersion(trimmed);
    return {
      allowed: true,
      tier: 'cc-by',
      rank: 2,
      normalizedCode: `CC BY ${version}`,
      licenseUrl:
        safeExplicitUrl || `https://creativecommons.org/licenses/by/${version}/`,
      requiresAttribution: true,
      requiresShareAlike: false,
    };
  }

  // Open free-software / documentation licenses already allowed on Wikimedia curated items
  if (/^(gnu free documentation|gfdl|gpl|mit|apache|fal)\b/i.test(trimmed)) {
    return {
      allowed: true,
      tier: 'cc-by-sa',
      rank: 1,
      normalizedCode: trimmed,
      licenseUrl: safeExplicitUrl || 'https://www.gnu.org/licenses/fdl-1.3.en.html',
      requiresAttribution: true,
      requiresShareAlike: true,
    };
  }

  return {
    allowed: false,
    tier: 'rejected',
    rank: 0,
    normalizedCode: trimmed,
    licenseUrl: '',
    requiresAttribution: true,
    requiresShareAlike: false,
    reason: `Unrecognized license "${trimmed}".`,
  };
}

export function isApprovedOpenLicense(licenseRaw: string | undefined | null): boolean {
  return evaluateContentLicense(licenseRaw).allowed;
}

/**
 * Selects the best commercially safe, open-licensed image from candidate
 * Wikimedia Commons and iNaturalist photos.
 * Priority: Public Domain / CC0 > CC BY > CC BY-SA.
 * Tie-breaker on equal license rank: Wikimedia Commons > iNaturalist.
 */
export function selectBestLicensedImage(
  candidates: CandidateMediaAsset[],
): ApprovedMediaAsset | null {
  const scored: Array<{ asset: ApprovedMediaAsset; rank: number; providerBoost: number }> = [];

  for (const candidate of candidates) {
    if (candidate.nonFree) continue;
    if (!isAllowedImageHost(candidate.imageUrl)) continue;
    if (!isSafeHttpsUrl(candidate.sourceUrl)) continue;

    const evaluation = evaluateContentLicense(candidate.licenseRaw, candidate.licenseUrl);
    if (!evaluation.allowed || evaluation.tier === 'rejected') continue;

    const cleanedCreator = stripHtmlToPlainText(candidate.creator);
    if (evaluation.requiresAttribution && !cleanedCreator) {
      continue;
    }

    const sourceName =
      candidate.provider === 'wikimedia-commons' ? 'Wikimedia Commons' : 'iNaturalist';

    scored.push({
      rank: evaluation.rank,
      providerBoost: candidate.provider === 'wikimedia-commons' ? 1 : 0,
      asset: {
        provider: candidate.provider,
        imageUrl: candidate.imageUrl.trim(),
        tier: evaluation.tier,
        attribution: {
          role: 'image',
          sourceName,
          creator: cleanedCreator || sourceName,
          licenseCode: evaluation.normalizedCode,
          licenseUrl: evaluation.licenseUrl,
          sourceUrl: candidate.sourceUrl.trim(),
        },
      },
    });
  }

  if (scored.length === 0) return null;

  scored.sort((a, b) => {
    if (b.rank !== a.rank) return b.rank - a.rank;
    return b.providerBoost - a.providerBoost;
  });

  return scored[0].asset;
}

export function buildGbifTaxonomyAttribution(usageKey: number): ContentAttribution {
  return {
    role: 'taxonomy',
    sourceName: 'GBIF Backbone Taxonomy',
    creator: 'GBIF Secretariat',
    licenseCode: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl: `https://www.gbif.org/species/${usageKey}`,
  };
}

export function buildWikidataFactsAttribution(entityId: string): ContentAttribution {
  return {
    role: 'facts',
    sourceName: 'Wikidata',
    creator: 'Wikidata contributors',
    licenseCode: 'CC0 1.0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceUrl: `https://www.wikidata.org/wiki/${encodeURIComponent(entityId)}`,
  };
}
