import { StepControl } from '../../components/StepControl';
import { ADVERSE_EFFECTS, HOLE_DISCOVERY_DECADE } from '../../content/facts';
import { useSlideStore } from '../../store/slideStore';
import { slide11Content } from './content';

export function Slide11Overlay() {
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const goToStep = useSlideStore((s) => s.goToStep);

  return (
    <div className="slide-copy">
      <div className="slide-kicker slide-kicker--cl">
        11 · Antarctica · {HOLE_DISCOVERY_DECADE}
      </div>
      <h2 className="slide-title">The ozone hole and its effects</h2>
      <p className="slide-body">
        Severe thinning over Antarctica was discovered in the {HOLE_DISCOVERY_DECADE}.
      </p>

      <ul className="clean-list">
        {ADVERSE_EFFECTS.map((effect, idx) => {
          if (idx > stepIndex) return null;
          return (
            <li
              key={effect.title}
              className={
                idx === stepIndex ? 'clean-list-item clean-list-item--danger' : 'clean-list-item'
              }
            >
              <span className="clean-list-index">{String(idx + 1).padStart(2, '0')}</span>
              <span>
                <strong className="slide-body-strong">{effect.title}.</strong> {effect.detail}
              </span>
            </li>
          );
        })}
      </ul>

      <StepControl
        totalSteps={slide11Content.stepCount}
        activeStep={stepIndex}
        onSelectStep={goToStep}
        stepLabels={slide11Content.stepLabels}
      />
    </div>
  );
}
