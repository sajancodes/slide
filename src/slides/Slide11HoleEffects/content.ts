import { ADVERSE_EFFECTS, HOLE_DISCOVERY_DECADE } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide11Content: SlideContentMeta = {
  id: 'hole-effects',
  number: '11',
  title: 'The ozone hole and its effects',
  stepCount: ADVERSE_EFFECTS.length,
  stepLabels: ADVERSE_EFFECTS.map((e) => e.title),
  notes: [
    `The seasonal ozone hole over Antarctica was discovered in the ${HOLE_DISCOVERY_DECADE}.`,
    'Step through each of the four adverse effects caused by increased UV radiation reaching Earth.',
  ],
  exportBullets: [
    `Ozone hole discovered over Antarctica in the ${HOLE_DISCOVERY_DECADE}.`,
    ...ADVERSE_EFFECTS.map((e) => `${e.title}: ${e.detail}`),
  ],
};
