import { FORMATION_EQUATIONS } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide03Content: SlideContentMeta = {
  id: 'formation',
  number: '03',
  title: 'How ozone forms',
  stepCount: 3,
  stepLabels: ['O2 molecules drift', 'UV splits O2', 'O + O2 forms O3'],
  notes: [
    'Start with molecular oxygen drifting in the stratosphere.',
    'Incoming UV radiation breaks the double bond in an O2 molecule, producing two free oxygen atoms.',
    'A free oxygen atom collides and bonds with another O2 molecule to form bent ozone (O3).',
  ],
  exportBullets: [
    'High-energy UV radiation splits dioxygen molecules into free oxygen atoms.',
    'Atomic oxygen combines with another O2 molecule to produce ozone (O3).',
  ],
  exportEquation: `${FORMATION_EQUATIONS.step1}  ;  ${FORMATION_EQUATIONS.step2}`,
};
