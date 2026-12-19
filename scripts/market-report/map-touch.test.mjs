import test from 'node:test';
import assert from 'node:assert/strict';
import { nearestTouchDot } from './map-touch.mjs';

const bounds = { left: 10, top: 20, right: 394, bottom: 260, width: 384, height: 240 };

test('touch selection finds the closest visible dot within 18 screen pixels', () => {
  const dots = [{ point: [100, 100] }, { point: [120, 100] }];
  const transform = { apply: point => point };
  assert.equal(nearestTouchDot(dots, transform, bounds, 57, 60), dots[1]);
  assert.equal(nearestTouchDot(dots, transform, bounds, 10, 20), null);
});

test('touch selection uses the zoom transform and ignores offscreen dots', () => {
  const dots = [{ point: [100, 100] }, { point: [500, 100] }];
  const transform = { apply: ([x, y]) => [x * 2 - 100, y * 2 - 100] };
  assert.equal(nearestTouchDot(dots, transform, bounds, 53, 62), dots[0]);
  const offscreen = [{ point: [500, 100] }];
  assert.equal(nearestTouchDot(offscreen, transform, bounds, 394, 60), null);
});
