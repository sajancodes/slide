import { STRUCTURE_FACTS } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide05Content: SlideContentMeta = {
  id: 'structure',
  number: '05',
  title: 'Structure of ozone',
  stepCount: 2,
  stepLabels: ['Resonance structures', 'Resonance hybrid'],
  notes: [
    'Confirmed by absorption spectra, electron diffraction, and microwave studies.',
    'Ozone is angular (bent) with a bond angle of 116.8°.',
    'Each O–O bond measures 1.278 Å — shorter than a single bond yet longer than a double bond — so both bonds share partial-double character.',
  ],
  exportBullets: [
    `Shape: ${STRUCTURE_FACTS.geometry}.`,
    `Bond angle: ${STRUCTURE_FACTS.bondAngleDeg}° · Bond length: ${STRUCTURE_FACTS.bondLengthAngstrom} Å.`,
    STRUCTURE_FACTS.bondComparison,
    `Studied via: ${STRUCTURE_FACTS.experimentalMethods}.`,
  ],
};
