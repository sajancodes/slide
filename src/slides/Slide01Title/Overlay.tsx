import { Formula } from '../../components/Formula';
import { COURSE_TITLE, PRESENTER_NAME } from '../../content/facts';

export function Slide01Overlay() {
  return (
    <div className="slide-copy">
      <div className="slide-kicker">{COURSE_TITLE}</div>
      <h1 className="slide-title-hero">
        Ozone, <strong><Formula>O3</Formula></strong>
      </h1>
      <p className="slide-subtitle">The chemistry that protects life</p>
      <div className="slide-meta-line">
        <span>{PRESENTER_NAME}</span>
        <span className="slide-meta-sep" aria-hidden="true">·</span>
        <span>Press ArrowRight or Space to begin</span>
      </div>
    </div>
  );
}
