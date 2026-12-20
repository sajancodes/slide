import { Formula } from '../../components/Formula';
import { StepControl } from '../../components/StepControl';
import { FORMATION_EQUATIONS } from '../../content/facts';
import { useSlideStore } from '../../store/slideStore';
import { slide03Content } from './content';

export function Slide03Overlay() {
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const goToStep = useSlideStore((s) => s.goToStep);

  const caption =
    stepIndex === 0
      ? 'Oxygen molecules (O₂) drift steadily through the stratosphere.'
      : stepIndex === 1
        ? 'An amber UV photon splits one O₂ molecule into two reactive oxygen atoms.'
        : 'A free oxygen atom bonds with O₂ to form an angular, glowing ozone molecule.';

  return (
    <div className="slide-copy">
      <div className="slide-kicker slide-kicker--uv">03 · Natural formation</div>
      <h2 className="slide-title">How ozone forms</h2>
      <p className="slide-body">{caption}</p>

      <div className="equation-stack">
        <div className={stepIndex === 1 ? 'equation-row equation-row--uv' : 'equation-row'}>
          <Formula>{FORMATION_EQUATIONS.step1}</Formula>
          <span className="equation-tag">Photolysis</span>
        </div>
        <div className={stepIndex === 2 ? 'equation-row equation-row--active' : 'equation-row'}>
          <Formula>{FORMATION_EQUATIONS.step2}</Formula>
          <span className="equation-tag">Combination</span>
        </div>
      </div>

      <StepControl
        totalSteps={slide03Content.stepCount}
        activeStep={stepIndex}
        onSelectStep={goToStep}
        stepLabels={slide03Content.stepLabels}
      />
    </div>
  );
}
