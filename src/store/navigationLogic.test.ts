import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDeckProgress,
  computeNextCursor,
  computePrevCursor,
  formatSlideCounter,
  isAtDeckEnd,
  isAtDeckStart,
} from './navigationLogic';
import { getOzonePpmAtAltitude, SURFACE_PPM } from '../content/facts';

const STEPS = [1, 3, 3, 3, 2, 2, 5, 2, 2, 4, 4, 6] as const;

test('computeNextCursor advances internal step before slide', () => {
  const r1 = computeNextCursor({ slideIndex: 1, stepIndex: 0 }, STEPS);
  assert.deepEqual(r1, { next: { slideIndex: 1, stepIndex: 1 }, slideChanged: false });

  const r2 = computeNextCursor({ slideIndex: 1, stepIndex: 2 }, STEPS);
  assert.deepEqual(r2, { next: { slideIndex: 2, stepIndex: 0 }, slideChanged: true });
});

test('computePrevCursor reverses steps and lands on previous slide last step', () => {
  const r1 = computePrevCursor({ slideIndex: 2, stepIndex: 0 }, STEPS);
  assert.deepEqual(r1, { next: { slideIndex: 1, stepIndex: 2 }, slideChanged: true });

  const r2 = computePrevCursor({ slideIndex: 1, stepIndex: 2 }, STEPS);
  assert.deepEqual(r2, { next: { slideIndex: 1, stepIndex: 1 }, slideChanged: false });
});

test('boundaries return null and detect start/end accurately', () => {
  assert.equal(isAtDeckStart({ slideIndex: 0, stepIndex: 0 }), true);
  assert.equal(computePrevCursor({ slideIndex: 0, stepIndex: 0 }, STEPS), null);

  assert.equal(isAtDeckEnd({ slideIndex: 11, stepIndex: 5 }, STEPS), true);
  assert.equal(computeNextCursor({ slideIndex: 11, stepIndex: 5 }, STEPS), null);
});

test('formatSlideCounter pads single digits', () => {
  assert.equal(formatSlideCounter(0), '01');
  assert.equal(formatSlideCounter(2), '03');
  assert.equal(formatSlideCounter(11), '12');
});

test('computeDeckProgress stays clamped between 0 and 1', () => {
  assert.equal(computeDeckProgress({ slideIndex: 0, stepIndex: 0 }, STEPS), 0);
  assert.equal(computeDeckProgress({ slideIndex: 11, stepIndex: 5 }, STEPS), 1);
  const mid = computeDeckProgress({ slideIndex: 5, stepIndex: 0 }, STEPS);
  assert.ok(mid > 0.4 && mid < 0.55);
});

test('getOzonePpmAtAltitude matches syllabus endpoints', () => {
  assert.equal(getOzonePpmAtAltitude(0), SURFACE_PPM);
  assert.equal(getOzonePpmAtAltitude(18), 10);
  assert.ok(getOzonePpmAtAltitude(45) < 5);
});
