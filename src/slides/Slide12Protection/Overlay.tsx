import { StepControl } from '../../components/StepControl';
import { CONTROL_MEASURES, KEY_TAKEAWAYS } from '../../content/facts';
import { useSlideStore } from '../../store/slideStore';
import { slide12Content } from './content';

export function Slide12Overlay() {
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const goToStep = useSlideStore((s) => s.goToStep);

  const isTakeaways = stepIndex === CONTROL_MEASURES.length;

  return (
    <div className="slide-copy">
      <div className="slide-kicker">
        {isTakeaways ? '12 · Summary' : '12 · Control measures'}
      </div>
      <h2 className="slide-title">
        {isTakeaways ? 'Key takeaways' : 'Protecting the layer'}
      </h2>

      {!isTakeaways ? (
        <ul className="clean-list">
          {CONTROL_MEASURES.map((measure, idx) => (
            <li
              key={measure}
              className={
                idx <= stepIndex ? 'clean-list-item clean-list-item--active' : 'clean-list-item'
              }
            >
              <span className="clean-list-index">{String(idx + 1).padStart(2, '0')}</span>
              <span>{measure}</span>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <ul className="clean-list">
            {KEY_TAKEAWAYS.map((item, idx) => (
              <li key={item.topic} className="clean-list-item clean-list-item--active">
                <span className="clean-list-index">{String(idx + 1).padStart(2, '0')}</span>
                <span>
                  <strong className="slide-body-strong">{item.topic}:</strong> {item.summary}
                </span>
              </li>
            ))}
          </ul>
          <p className="slide-title" style={{ marginTop: '0.5rem', color: 'var(--color-ozone)' }}>
            Questions?
          </p>
        </>
      )}

      <StepControl
        totalSteps={slide12Content.stepCount}
        activeStep={stepIndex}
        onSelectStep={goToStep}
        stepLabels={slide12Content.stepLabels}
      />
    </div>
  );
}
