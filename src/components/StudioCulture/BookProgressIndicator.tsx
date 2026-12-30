import { motion, type MotionValue } from 'framer-motion';

interface BookProgressIndicatorProps {
  activeIndex: number;
  totalCount: number;
  progressScaleX: MotionValue<number>;
  onJump: (index: number) => void;
}

export function BookProgressIndicator({
  activeIndex,
  totalCount,
  progressScaleX,
  onJump,
}: BookProgressIndicatorProps) {
  const currentLabel = String(activeIndex + 1).padStart(2, '0');
  const totalLabel = String(totalCount).padStart(2, '0');

  return (
    <div className="sc-book-footer">
      <div className="sc-progress-meta">
        <span className="sc-page-counter" aria-live="polite">
          <strong>{currentLabel}</strong>
          <span className="sc-page-counter-sep"> / </span>
          <span>{totalLabel}</span>
        </span>
        <span className="sc-scroll-hint">Scroll to turn pages</span>
      </div>

      <div className="sc-progress-track" aria-hidden="true">
        <motion.div className="sc-progress-fill" style={{ scaleX: progressScaleX }} />
      </div>

      <div className="sc-book-nav">
        <button
          type="button"
          className="sc-nav-btn"
          onClick={() => onJump(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Previous spread"
        >
          ←
        </button>
        <button
          type="button"
          className="sc-nav-btn"
          onClick={() => onJump(activeIndex + 1)}
          disabled={activeIndex === totalCount - 1}
          aria-label="Next spread"
        >
          →
        </button>
      </div>
    </div>
  );
}

export default BookProgressIndicator;
