import test from 'node:test';
import assert from 'node:assert/strict';
import { lookupWildAnimal, sanitizeAnimalQuery, type FetchLike } from './wildAnimalLookup';

function createMockFetch(routes: Record<string, unknown>): FetchLike {
  return async (url: string) => {
    for (const [pattern, payload] of Object.entries(routes)) {
      if (url.includes(pattern)) {
        return {
          ok: true,
          status: 200,
          json: async () => payload,
        };
      }
    }
    return {
      ok: false,
      status: 404,
      json: async () => ({}),
    };
  };
}

test('sanitizeAnimalQuery trims punctuation and rejects too-short or empty queries', () => {
  assert.equal(sanitizeAnimalQuery('  Kagu!  '), 'Kagu');
  assert.equal(sanitizeAnimalQuery("Baird's tapir"), "Baird's tapir");
  assert.equal(sanitizeAnimalQuery('a'), '');
  assert.equal(sanitizeAnimalQuery(''), '');
});

test('lookupWildAnimal resolves iNaturalist -> GBIF -> Wikidata CC0 -> Wikimedia Commons PD photo', async () => {
  const mockFetch = createMockFetch({
    'api.inaturalist.org/v1/taxa': {
      results: [
        {
          id: 416,
          name: 'Rhynochetos jubatus',
          preferred_common_name: 'Kagu',
          rank: 'species',
          observations_count: 140,
          default_photo: {
            id: 901,
            license_code: 'cc-by-nc', // Restricted -> must be rejected!
            attribution: '(c) Restricted User, some rights reserved (CC BY-NC)',
            medium_url: 'https://inaturalist-open-data.s3.amazonaws.com/photos/901/medium.jpg',
          },
          taxon_photos: [
            {
              photo: {
                id: 902,
                license_code: 'cc-by',
                attribution: '(c) Field Observer, some rights reserved',
                medium_url: 'https://inaturalist-open-data.s3.amazonaws.com/photos/902/medium.jpg',
              },
            },
          ],
        },
      ],
    },
    'api.gbif.org/v1/species/match': {
      usageKey: 2474357,
      canonicalName: 'Rhynochetos jubatus',
      rank: 'SPECIES',
      matchType: 'EXACT',
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Aves',
      order: 'Eurypygiformes',
      family: 'Rhynochetidae',
      genus: 'Rhynochetos',
      species: 'Rhynochetos jubatus',
    },
    'action=wbsearchentities': {
      search: [{ id: 'Q193341', label: 'Kagu', description: 'species of bird' }],
    },
    'action=wbgetentities': {
      entities: {
        Q193341: {
          labels: { en: { value: 'kagu' } },
          descriptions: {
            en: { value: 'crested flightless bird endemic to New Caledonia' },
          },
          claims: {
            P18: [{ mainsnak: { datavalue: { value: 'Kagu_portrait.jpg' } } }],
            P141: [{ mainsnak: { datavalue: { value: { id: 'Q11394' } } } }],
          },
        },
      },
    },
    'commons.wikimedia.org/w/api.php': {
      query: {
        pages: {
          '123': {
            imageinfo: [
              {
                thumburl:
                  'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Kagu_portrait.jpg/640px-Kagu_portrait.jpg',
                descriptionurl: 'https://commons.wikimedia.org/wiki/File:Kagu_portrait.jpg',
                extmetadata: {
                  LicenseShortName: { value: 'CC0' },
                  Artist: { value: '<a href="https://example.org">New Caledonia Park</a>' },
                },
              },
            ],
          },
        },
      },
    },
  });

  const res = await lookupWildAnimal('kagu', mockFetch);
  assert.equal(res.status, 'found');
  assert.ok(res.animal);
  assert.equal(res.animal.id, 'wild:gbif-2474357');
  assert.equal(res.animal.commonName, 'Kagu');
  assert.equal(res.animal.scientificName, 'Rhynochetos jubatus');
  assert.equal(res.animal.taxonomy.order, 'Eurypygiformes');
  assert.equal(res.animal.shortDescription, 'crested flightless bird endemic to New Caledonia');
  assert.equal(res.animal.conservationStatus?.code, 'EN');

  // Wikimedia CC0 photo must beat iNaturalist CC BY and reject CC BY-NC
  assert.ok(res.animal.image);
  assert.equal(res.animal.image.provider, 'wikimedia-commons');
  assert.equal(res.animal.image.licenseTier, 'pd-cc0');

  // Verify complete centralized TASL attributions (GBIF + Wikidata + Wikimedia Commons)
  assert.equal(res.animal.attributions.length, 3);
  assert.ok(res.animal.attributions.some((a) => a.role === 'taxonomy' && a.licenseCode === 'CC BY 4.0'));
  assert.ok(res.animal.attributions.some((a) => a.role === 'facts' && a.licenseCode === 'CC0 1.0'));
  assert.ok(
    res.animal.attributions.some(
      (a) => a.role === 'image' && a.creator === 'New Caledonia Park' && a.licenseCode === 'CC0 1.0',
    ),
  );
});

test('lookupWildAnimal falls back to null image when only copyrighted/NC photos exist', async () => {
  const mockFetch = createMockFetch({
    'api.inaturalist.org/v1/taxa': {
      results: [
        {
          id: 500,
          name: 'Solenodon paradoxus',
          preferred_common_name: 'Hispaniolan Solenodon',
          rank: 'species',
          default_photo: {
            id: 501,
            license_code: null, // All rights reserved
            attribution: '(c) Private Photographer, all rights reserved',
            medium_url: 'https://static.inaturalist.org/photos/501/medium.jpg',
          },
        },
      ],
    },
    'api.gbif.org/v1/species/match': {
      usageKey: 2435048,
      canonicalName: 'Solenodon paradoxus',
      rank: 'SPECIES',
      matchType: 'EXACT',
      kingdom: 'Animalia',
      phylum: 'Chordata',
      class: 'Mammalia',
      order: 'Eulipotyphla',
      family: 'Solenodontidae',
      genus: 'Solenodon',
      species: 'Solenodon paradoxus',
    },
  });

  const res = await lookupWildAnimal('solenodon', mockFetch);
  assert.equal(res.status, 'found');
  assert.equal(res.animal?.image, null);
  assert.equal(res.animal?.attributions.length, 1);
  assert.equal(res.animal?.attributions[0].role, 'taxonomy');
});

test('lookupWildAnimal returns not-found cleanly when GBIF finds no Animalia species', async () => {
  const mockFetch = createMockFetch({
    'api.inaturalist.org/v1/taxa': { results: [] },
    'api.gbif.org/v1/species/match': { matchType: 'NONE' },
    'api.gbif.org/v1/species/search': { results: [] },
  });

  const res = await lookupWildAnimal('unicorn dragon', mockFetch);
  assert.equal(res.status, 'not-found');
  assert.equal(res.animal, undefined);
});
