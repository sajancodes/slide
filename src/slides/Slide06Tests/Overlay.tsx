import { Formula } from '../../components/Formula';
import { StepControl } from '../../components/StepControl';
import { TEST_FACTS } from '../../content/facts';
import { useSlideStore } from '../../store/slideStore';
import { slide06Content } from './content';

export function Slide06Overlay() {
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const goToStep = useSlideStore((s) => s.goToStep);

  return (
    <div className="slide-copy">
      <div className="slide-kicker">06 · Qualitative tests</div>
      <h2 className="slide-title">Tests for ozone</h2>

      {stepIndex === 0 ? (
        <>
          <p className="slide-body">
            Ozone passed into KI solution (pH {TEST_FACTS.kiPh}) liberates iodine, turning starch
            deep blue.
          </p>
          <div className="equation-stack">
            <div className="equation-row equation-row--active">
              <Formula>{TEST_FACTS.kiEquation}</Formula>
            </div>
            <div className="equation-row">
              <Formula>{TEST_FACTS.starchEquation}</Formula>
            </div>
          </div>
        </>
      ) : (
        <>
          <p className="slide-body">
            Ozone forms a black film of mercurous oxide on mercury; the drop loses its meniscus and
            sticks to glass.
          </p>
          <div className="equation-stack">
            <div className="equation-row equation-row--active">
              <Formula>{TEST_FACTS.mercuryEquation}</Formula>
              <span className="equation-tag">Black mark</span>
            </div>
          </div>
        </>
      )}

      <StepControl
        totalSteps={slide06Content.stepCount}
        activeStep={stepIndex}
        onSelectStep={goToStep}
        stepLabels={slide06Content.stepLabels}
      />
    </div>
  );
}
