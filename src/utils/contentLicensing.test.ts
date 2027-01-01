import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateContentLicense,
  isAllowedImageHost,
  isApprovedOpenLicense,
  isSafeHttpsUrl,
  selectBestLicensedImage,
  stripHtmlToPlainText,
} from './contentLicensing';

test('evaluateContentLicense ranks PD/CC0 > CC BY > CC BY-SA and rejects NC/ND/ARR', () => {
  const cc0 = evaluateContentLicense('cc0');
  assert.equal(cc0.allowed, true);
  assert.equal(cc0.tier, 'pd-cc0');
  assert.equal(cc0.rank, 3);
  assert.equal(cc0.normalizedCode, 'CC0 1.0');

  const pd = evaluateContentLicense('Public Domain');
  assert.equal(pd.allowed, true);
  assert.equal(pd.tier, 'pd-cc0');
  assert.equal(pd.rank, 3);

  const ccBy = evaluateContentLicense('cc-by');
  assert.equal(ccBy.allowed, true);
  assert.equal(ccBy.tier, 'cc-by');
  assert.equal(ccBy.rank, 2);
  assert.equal(ccBy.requiresAttribution, true);
  assert.equal(ccBy.requiresShareAlike, false);

  const ccBySa = evaluateContentLicense('CC BY-SA 3.0');
  assert.equal(ccBySa.allowed, true);
  assert.equal(ccBySa.tier, 'cc-by-sa');
  assert.equal(ccBySa.rank, 1);
  assert.equal(ccBySa.requiresShareAlike, true);
  assert.equal(ccBySa.licenseUrl, 'https://creativecommons.org/licenses/by-sa/3.0/');

  // Strictly rejected licenses
  for (const restricted of [
    'cc-by-nc',
    'cc-by-nd',
    'CC BY-NC-SA 4.0',
    'All Rights Reserved',
    'Fair Use',
    'Copyrighted',
    '',
    null,
    undefined,
  ]) {
    const res = evaluateContentLicense(restricted);
    assert.equal(res.allowed, false, `Expected "${String(restricted)}" to be rejected`);
    assert.equal(isApprovedOpenLicense(restricted), false);
  }
});

test('selectBestLicensedImage prefers PD/CC0 over CC BY and excludes non-free or missing-creator photos', () => {
  const chosen = selectBestLicensedImage([
    {
      provider: 'inaturalist',
      imageUrl: 'https://inaturalist-open-data.s3.amazonaws.com/photos/1/medium.jpg',
      creator: 'Blocked Photographer',
      licenseRaw: 'cc-by-nc',
      sourceUrl: 'https://www.inaturalist.org/photos/1',
    },
    {
      provider: 'inaturalist',
      imageUrl: 'https://static.inaturalist.org/photos/2/medium.jpg',
      creator: '', // missing creator on CC BY must be rejected
      licenseRaw: 'cc-by',
      sourceUrl: 'https://www.inaturalist.org/photos/2',
    },
    {
      provider: 'wikimedia-commons',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Bird.jpg/640px-Bird.jpg',
      creator: '<a href="https://commons.wikimedia.org/wiki/User:Jane">Jane Naturalist</a>',
      licenseRaw: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bird.jpg',
    },
    {
      provider: 'wikimedia-commons',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Bird_pd.jpg/640px-Bird_pd.jpg',
      creator: 'U.S. Fish &amp; Wildlife Service',
      licenseRaw: 'Public domain',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bird_pd.jpg',
    },
  ]);

  assert.ok(chosen);
  assert.equal(chosen.tier, 'pd-cc0');
  assert.equal(chosen.attribution.licenseCode, 'Public Domain');
  assert.equal(chosen.attribution.creator, 'U.S. Fish & Wildlife Service');
  assert.equal(chosen.attribution.sourceName, 'Wikimedia Commons');
});

test('selectBestLicensedImage returns null when all candidates are restricted or untrusted hosts', () => {
  const none = selectBestLicensedImage([
    {
      provider: 'inaturalist',
      imageUrl: 'https://evil.example.com/photo.jpg',
      creator: 'Someone',
      licenseRaw: 'cc0',
      sourceUrl: 'https://www.inaturalist.org/photos/9',
    },
    {
      provider: 'wikimedia-commons',
      imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/nonfree.jpg',
      creator: 'Studio',
      licenseRaw: 'CC BY 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Nonfree.jpg',
      nonFree: true,
    },
  ]);

  assert.equal(none, null);
});

test('HTML stripping and URL host validators block XSS schemes and untrusted hosts', () => {
  assert.equal(
    stripHtmlToPlainText('<a href="javascript:alert(1)">Dr. Jane &amp; Co.</a>'),
    'Dr. Jane & Co.',
  );
  assert.equal(isSafeHttpsUrl('https://www.gbif.org/species/2480366'), true);
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpsUrl('http://example.com'), false);
  assert.equal(isAllowedImageHost('https://upload.wikimedia.org/test.jpg'), true);
  assert.equal(isAllowedImageHost('https://inaturalist-open-data.s3.amazonaws.com/p/1.jpg'), true);
  assert.equal(isAllowedImageHost('https://images.unsplash.com/photo-1'), false);
});
