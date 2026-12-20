import { DEPLETION_CAUSES, FREON_COMPOUNDS } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide09Content: SlideContentMeta = {
  id: 'causes',
  number: '09',
  title: 'What destroys ozone',
  stepCount: 2,
  stepLabels: ['Six emission sources', 'Main culprit: CFCs (Freons)'],
  notes: [
    'Human activities release pollutants that gradually thin the stratospheric ozone layer.',
    'Highlight the six syllabus sources rising toward the shell, with CFCs marked as the primary culprit.',
    'Point to the four Freon coolants used in refrigerators and air conditioners: CFCl3, CCl2F2, CH2ClF, and CClF3.',
  ],
  exportBullets: [
    ...DEPLETION_CAUSES.map((c) => `${c.label}: ${c.detail}`),
    `Freons: ${FREON_COMPOUNDS.map((f) => `${f.formula} (${f.name})`).join(', ')}`,
  ],
};
