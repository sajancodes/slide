import { CFC_DESTRUCTION_FACTOR, CFC_MECHANISM_STEPS } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide10Content: SlideContentMeta = {
  id: 'mechanism',
  number: '10',
  title: 'The CFC chain reaction',
  stepCount: CFC_MECHANISM_STEPS.length,
  stepLabels: CFC_MECHANISM_STEPS.map((s) => s.title),
  notes: [
    'This is the central chemistry mechanism of ozone depletion.',
    'UV splits CCl2F2 (Freon-12), releasing a chlorine free radical (Cl•).',
    'Notice Cl• is regenerated in step 3, so it re-enters the cycle continuously.',
    `One CFC molecule can destroy about ${CFC_DESTRUCTION_FACTOR.toLocaleString()} ozone molecules.`,
  ],
  exportBullets: [
    ...CFC_MECHANISM_STEPS.map((s) => `${s.step}. ${s.equation}`),
    `One CFC molecule can destroy ~${CFC_DESTRUCTION_FACTOR.toLocaleString()} ozone molecules.`,
  ],
};
