import { TEST_FACTS } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide06Content: SlideContentMeta = {
  id: 'tests',
  number: '06',
  title: 'Tests for ozone',
  stepCount: 2,
  stepLabels: ['Starch–KI solution test', 'Tailing of mercury'],
  notes: [
    `Test 1: Bubble ozone into KI solution at pH ${TEST_FACTS.kiPh}. Liberated iodine turns starch solution deep blue.`,
    `Note on equation: ${TEST_FACTS.kiBalancedNote}.`,
    'Test 2: Ozone oxidises shiny liquid mercury on glass to a black layer of mercurous oxide (Hg2O), making it lose its convex meniscus and stick ("tail") to glass.',
  ],
  exportBullets: [
    `Starch–KI test (pH ${TEST_FACTS.kiPh}): ${TEST_FACTS.kiEquation}; ${TEST_FACTS.starchEquation}.`,
    `Tailing of mercury: ${TEST_FACTS.mercuryEquation} (${TEST_FACTS.mercuryProduct}).`,
  ],
};
