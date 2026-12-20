import { OZONIZER_FACTS } from '../../content/facts';
import type { SlideContentMeta } from '../types';

export const slide04Content: SlideContentMeta = {
  id: 'ozonizer',
  number: '04',
  title: 'The Siemens ozonizer',
  stepCount: 3,
  stepLabels: ['Apparatus set-up', 'Silent discharge on', 'Ozonized oxygen collected'],
  notes: [
    'Pure, dry oxygen enters the space between two concentric glass tubes coated with tin foil.',
    'An induction coil applies a silent electric discharge — avoiding sparks so ozone does not decompose.',
    'Only part of the oxygen converts to ozone; the mixture is called ozonized oxygen. Fractional separation yields pure ozone.',
  ],
  exportBullets: [
    `${OZONIZER_FACTS.inputGas} enters tin-foil coated concentric glass tubes.`,
    `Induction coil provides ${OZONIZER_FACTS.condition.toLowerCase()}.`,
    `Output is ${OZONIZER_FACTS.outputGas.toLowerCase()}; pure ozone obtained by ${OZONIZER_FACTS.purificationMethod.toLowerCase()}.`,
  ],
  exportEquation: `${OZONIZER_FACTS.equation}   ${OZONIZER_FACTS.enthalpy}`,
};
