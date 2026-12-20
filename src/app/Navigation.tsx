import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, FileText, Maximize2, Move3d, Presentation, RotateCcw } from 'lucide-react';
import {
  formatSlideCounter,
  isAtDeckEnd,
  isAtDeckStart,
} from '../store/navigationLogic';
import { useSlideStore } from '../store/slideStore';
import { SLIDES } from '../slides';

export function Navigation() {
  const slideIndex = useSlideStore((s) => s.slideIndex);
  const stepIndex = useSlideStore((s) => s.stepIndex);
  const stepCounts = useSlideStore((s) => s.stepCounts);
  const isTransitioning = useSlideStore((s) => s.isTransitioning);
  const notesOpen = useSlideStore((s) => s.notesOpen);
  const slidesModalOpen = useSlideStore((s) => s.slidesModalOpen);
  const next = useSlideStore((s) => s.next);
  const prev = useSlideStore((s) => s.prev);
  const toggleNotes = useSlideStore((s) => s.toggleNotes);
  const setSlidesModalOpen = useSlideStore((s) => s.setSlidesModalOpen);
  const cameraUserRotated = useSlideStore((s) => s.cameraUserRotated);
  const requestCameraReset = useSlideStore((s) => s.requestCameraReset);

  const cursor = { slideIndex, stepIndex };
  const atStart = isAtDeckStart(cursor);
  const atEnd = isAtDeckEnd(cursor, stepCounts);
  const activeSlide = SLIDES[slideIndex] ?? SLIDES[0];

  const handleFullscreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void document.documentElement.requestFullscreen?.();
    }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (slidesModalOpen) {
        if (event.key === 'Escape') setSlidesModalOpen(false);
        return;
      }
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement
      ) {
        return;
      }

      if (event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault();
        next();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prev();
      } else if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        handleFullscreen();
      } else if (event.key === 'n' || event.key === 'N') {
        event.preventDefault();
        toggleNotes();
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault();
        requestCameraReset();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [next, prev, toggleNotes, slidesModalOpen, setSlidesModalOpen, requestCameraReset]);

  return (
    <>
      <div className="chrome-top-right">
        <button
          type="button"
          className="chrome-icon-btn"
          aria-label="Export to Google Slides"
          onClick={() => setSlidesModalOpen(true)}
        >
          <Presentation size={14} aria-hidden="true" />
          <span>Google Slides</span>
        </button>
        <button
          type="button"
          className="chrome-icon-btn"
          aria-label="Toggle fullscreen (F)"
          title="Fullscreen (F)"
          onClick={handleFullscreen}
        >
          <Maximize2 size={14} aria-hidden="true" />
        </button>
      </div>

      {notesOpen && (
        <aside className="notes-panel" aria-label="Presenter notes">
          <div className="notes-header">
            <span>Speaker notes · Slide {activeSlide.meta.number}</span>
            <button
              type="button"
              className="chrome-icon-btn"
              style={{ height: '24px', padding: '0 0.5rem' }}
              aria-label="Close presenter notes"
              onClick={toggleNotes}
            >
              Close
            </button>
          </div>
          <ul className="notes-list">
            {activeSlide.meta.notes.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </aside>
      )}

      <div className="chrome-bottom-left">
        <div className="slide-counter" aria-live="polite" data-testid="slide-counter">
          <strong>{formatSlideCounter(slideIndex)}</strong> / {String(SLIDES.length).padStart(2, '0')}
        </div>
        <button
          type="button"
          className={notesOpen ? 'chrome-icon-btn chrome-icon-btn--active' : 'chrome-icon-btn'}
          aria-label="Toggle presenter notes (N)"
          aria-expanded={notesOpen}
          onClick={toggleNotes}
        >
          <FileText size={13} aria-hidden="true" />
          <span>Notes</span>
        </button>
      </div>

      <nav className="nav-center" aria-label="Slide navigation">
        <button
          type="button"
          className="nav-btn"
          aria-label="Previous step or slide"
          disabled={atStart || isTransitioning}
          onClick={prev}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>Back</span>
        </button>
        <button
          type="button"
          className="nav-btn nav-btn--primary"
          aria-label="Next step or slide"
          disabled={atEnd || isTransitioning}
          onClick={next}
        >
          <span>Next</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </nav>

      <div className="chrome-bottom-right">
        {cameraUserRotated ? (
          <button
            type="button"
            className="chrome-icon-btn chrome-icon-btn--active"
            aria-label="Reset 3D view (R)"
            title="Reset 3D view (R)"
            onClick={requestCameraReset}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Reset view</span>
          </button>
        ) : (
          <div className="orbit-hint" aria-hidden="true">
            <Move3d size={13} />
            <span>Drag to rotate · Scroll to zoom</span>
          </div>
        )}
      </div>
    </>
  );
}
