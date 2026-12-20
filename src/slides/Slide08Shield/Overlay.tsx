import { IMPORTANCE_POINTS } from '../../content/facts';
import { useSlideStore } from '../../store/slideStore';

export function Slide08Overlay() {
  const ozoneShieldOn = useSlideStore((s) => s.ozoneShieldOn);
  const setOzoneShieldOn = useSlideStore((s) => s.setOzoneShieldOn);

  return (
    <div className="slide-copy">
      <div className={ozoneShieldOn ? 'slide-kicker' : 'slide-kicker slide-kicker--cl'}>
        08 · Importance
      </div>
      <h2 className="slide-title">Earth&rsquo;s sunscreen</h2>
      <p className="slide-body">
        {ozoneShieldOn
          ? 'The ozone layer absorbs harmful UV and cosmic radiation before it reaches the surface.'
          : 'Without the ozone shield, intense UV strikes Earth directly and threatens all living organisms.'}
      </p>

      <div className="control-row">
        <div className="seg-group" role="group" aria-label="Ozone layer shield toggle">
          <button
            type="button"
            className={ozoneShieldOn ? 'seg-btn seg-btn--active' : 'seg-btn'}
            onClick={() => setOzoneShieldOn(true)}
          >
            Ozone layer: ON
          </button>
          <button
            type="button"
            className={!ozoneShieldOn ? 'seg-btn seg-btn--danger seg-btn--active' : 'seg-btn'}
            onClick={() => setOzoneShieldOn(false)}
          >
            Ozone layer: OFF
          </button>
        </div>
      </div>

      <ul className="clean-list">
        {IMPORTANCE_POINTS.map((point, idx) => (
          <li key={point} className="clean-list-item clean-list-item--active">
            <span className="clean-list-index">{String(idx + 1).padStart(2, '0')}</span>
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
