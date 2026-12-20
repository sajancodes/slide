import { CONTROL_MEASURES, KEY_TAKEAWAYS } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide12Content: SlideContentMeta = {
  id: 'protection',
  number: '12',
  title: 'Protecting the layer',
  stepCount: CONTROL_MEASURES.length + 1,
  stepLabels: [
    ...CONTROL_MEASURES.map((_, i) => `Measure ${i + 1}`),
    'Key takeaways',
  ],
  notes: [
    'As CFC emissions drop, the ozone layer gradually recovers — represented by the closing cyan shell.',
    'Review the five syllabus control measures in order.',
    'Close on the five one-line takeaways and invite questions from the class.',
  ],
  exportBullets: [
    ...CONTROL_MEASURES,
    ...KEY_TAKEAWAYS.map((t) => `${t.topic}: ${t.summary}`),
  ],
};
