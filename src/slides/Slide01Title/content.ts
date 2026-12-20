import { COURSE_TITLE, PRESENTER_NAME } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide01Content: SlideContentMeta = {
  id: 'title',
  number: '01',
  title: 'Ozone, O3',
  stepCount: 1,
  notes: [
    'Welcome the class to Unit 9.3: the chemistry of ozone.',
    'Explain that the glowing cyan shell represents the thin stratospheric ozone layer shielding Earth.',
    'Use the right arrow or Space key to step through every reaction and demonstration live.',
  ],
  exportBullets: [
    'The chemistry that protects life',
    COURSE_TITLE,
    `Presented by ${PRESENTER_NAME}`,
  ],
};
