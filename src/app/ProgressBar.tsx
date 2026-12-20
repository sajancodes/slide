import { computeDeckProgress } from '../store/navigationLogic';
import { useSlideStore } from '../store/slideStore';

export function ProgressBar() {
  const slideIndex = useSlideStore((s) => s.slideIndex);
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const stepCounts = useSlideStore((s) => s.stepCounts);
  const progress = computeDeckProgress({ slideIndex, stepIndex }, stepCounts);

  return (
    <div
      className="progress-track"
      role="progressbar"
      aria-label="Presentation progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
    >
      <div
        className="progress-fill"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
