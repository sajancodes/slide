import { OZONE_USES } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide07Content: SlideContentMeta = {
  id: 'uses',
  number: '07',
  title: 'Uses of ozone',
  stepCount: OZONE_USES.length,
  stepLabels: OZONE_USES.map((u) => u.label),
  notes: [
    'Ozone is a strong oxidising agent, making it effective as a germicide and disinfectant.',
    'It sterilises water, purifies air in tunnels, theatres, and crowded places, bleaches silk and wax, and preserves meat, milk, and foodstuffs.',
    'In organic chemistry it locates multiple bonds in unsaturated compounds, and in the upper atmosphere it shields Earth from UV rays.',
  ],
  exportBullets: OZONE_USES.map((u) => `${u.label}: ${u.detail}`),
};
