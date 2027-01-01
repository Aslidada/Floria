import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampZoom,
  computeFitZoom,
  computePinchZoom,
  getDefaultInitialZoom,
  getTouchDistance,
} from './touchZoom';

test('getDefaultInitialZoom selects comfortable defaults for phone, tablet, and desktop', () => {
  assert.equal(getDefaultInitialZoom(390), 75);
  assert.equal(getDefaultInitialZoom(639), 75);
  assert.equal(getDefaultInitialZoom(820), 90);
  assert.equal(getDefaultInitialZoom(1023), 90);
  assert.equal(getDefaultInitialZoom(1024), 100);
  assert.equal(getDefaultInitialZoom(1440), 100);
  assert.equal(getDefaultInitialZoom(0), 100);
  assert.equal(getDefaultInitialZoom(Number.NaN), 100);
});

test('getTouchDistance calculates accurate Euclidean distance between two fingers', () => {
  assert.equal(getTouchDistance({ x: 0, y: 0 }, { x: 30, y: 40 }), 50);
  assert.equal(getTouchDistance({ x: 100, y: 200 }, { x: 100, y: 200 }), 0);
});

test('computePinchZoom scales smoothly and respects min/max zoom bounds', () => {
  // Pinch outward 1.5x from 80% -> 120%
  assert.equal(computePinchZoom(80, 100, 150), 120);
  // Pinch inward 0.5x from 100% -> 50%
  assert.equal(computePinchZoom(100, 200, 100), 50);
  // Clamps at upper bound 150%
  assert.equal(computePinchZoom(100, 50, 200), 150);
  // Clamps at lower bound 50%
  assert.equal(computePinchZoom(75, 200, 40), 50);
  // Graceful fallback on invalid distances
  assert.equal(computePinchZoom(90, 0, 100), 90);
  assert.equal(computePinchZoom(90, 100, 0), 90);
});

test('computeFitZoom calculates 5%-stepped zoom fitting content inside viewport', () => {
  // 800x600 tree inside 432x432 viewport (usable 400x400 -> 50%)
  assert.equal(computeFitZoom(800, 600, 432, 432), 50);
  // 600x400 tree inside 512x432 viewport (usable 480x400 -> 80%)
  assert.equal(computeFitZoom(600, 400, 512, 432), 80);
  // Very large tree clamps at 50%
  assert.equal(computeFitZoom(2400, 1800, 390, 500), 50);
  // Small tree caps at maxZoom (default 110%)
  assert.equal(computeFitZoom(200, 150, 1000, 700), 110);
  // Invalid dimensions fall back safely to 100%
  assert.equal(computeFitZoom(0, 400, 390, 500), 100);
});

test('clampZoom handles non-finite values and bounds cleanly', () => {
  assert.equal(clampZoom(42), 50);
  assert.equal(clampZoom(185), 150);
  assert.equal(clampZoom(87.4), 87);
  assert.equal(clampZoom(Number.NaN), 100);
});
