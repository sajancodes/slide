import { IMPORTANCE_POINTS } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide08Content: SlideContentMeta = {
  id: 'shield',
  number: '08',
  title: "The ozone layer: Earth's sunscreen",
  stepCount: 2,
  stepLabels: ['Ozone layer ON', 'Ozone layer OFF'],
  notes: [
    'Toggle the ozone shield ON and OFF so students see incoming amber UV radiation stopped at the cyan shell versus hitting the surface.',
    'Without the ozone layer, harmful UV and cosmic rays reach Earth and destroy living organisms.',
    'It protects the Earth surface, ecosystems, human life, and balances the ozone–oxygen cycle.',
  ],
  exportBullets: [...IMPORTANCE_POINTS],
};
