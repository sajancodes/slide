import { AnimatePresence, motion } from 'framer-motion';
import { GoogleSlidesModal } from './GoogleSlidesModal';
import { Navigation } from './Navigation';
import { ProgressBar } from './ProgressBar';
import { Stage } from './Stage';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { SLIDES } from '../slides';
import { useSlideStore } from '../store/slideStore';

export function App() {
  const slideIndex = useSlideStore((s) => s.slideIndex);
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const reducedMotion = useReducedMotion();

  const activeSlide = SLIDES[slideIndex] ?? SLIDES[0];
  const ActiveOverlay = activeSlide.Overlay;

  return (
    <main
      className="app-shell"
      data-slide={activeSlide.meta.number}
      data-step={String(stepIndex + 1)}
    >
      <ProgressBar />
      <Stage />
      <div className="stage-vignette" aria-hidden="true" />
      <div className="overlay-scrim" aria-hidden="true" />

      <section className="overlay-layer" aria-label={`Slide ${activeSlide.meta.number}: ${activeSlide.meta.title}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.meta.id}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{
              duration: reducedMotion ? 0.05 : 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <ActiveOverlay />
          </motion.div>
        </AnimatePresence>
      </section>

      <Navigation />
      <GoogleSlidesModal />
    </main>
  );
}
