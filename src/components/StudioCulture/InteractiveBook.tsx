import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import { STUDIO_SPREADS } from '../../data/studioCultureData';
import BookHeader from './BookHeader';
import BookCanvas3D from './BookCanvas3D';

const SPREAD_COUNT = STUDIO_SPREADS.length; // 11 spreads
// Timeline [0..12]:
//   0..1:   Front cover closed -> opens onto Spread 01
//   1..11:  10 curved inner leaves turning across Spread 01..11
//   11..12: Spread 11 -> closes gracefully onto back hardcover
const TIMELINE_MAX = SPREAD_COUNT + 1; // 12

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function InteractiveBook() {
  const pinWrapperRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isClosed, setIsClosed] = useState(true);

  // Generous scroll runway (~58svh per turn) so each spread turns smoothly and unhurriedly
  const wrapperHeightSvh = TIMELINE_MAX * 58 + 100;

  const { scrollYProgress } = useScroll({
    target: pinWrapperRef,
    offset: ['start start', 'end end'],
  });

  // Map scroll [0..1] smoothly across [0..12] (brief pause on closed cover & final spread)
  const timelineVal = useTransform(scrollYProgress, (p) => {
    const mapped = p * (TIMELINE_MAX + 0.6) - 0.3;
    return clamp(mapped, 0, TIMELINE_MAX);
  });

  useMotionValueEvent(timelineVal, 'change', (val) => {
    timelineRef.current = val;
    const spreadIdx = clamp(Math.round(val - 1), 0, SPREAD_COUNT - 1);
    setActiveIndex((prev) => (prev === spreadIdx ? prev : spreadIdx));
    const closedNow = val < 0.38;
    setIsClosed((prev) => (prev === closedNow ? prev : closedNow));
  });

  const getTimeline = useCallback(() => timelineRef.current, []);

  // Preload all 11 unique images eagerly while near the book
  useEffect(() => {
    const imgs = STUDIO_SPREADS.map((s) => {
      const img = new Image();
      img.src = s.image;
      return img;
    });
    return () => {
      imgs.length = 0;
    };
  }, []);

  // Jump cleanly to any spread (used by ← / → controls and clicking left/right side of 3D book)
  const scrollToTimeline = useCallback((targetTimeline: number) => {
    const wrapper = pinWrapperRef.current;
    if (!wrapper) return;
    const clamped = clamp(targetTimeline, 0, TIMELINE_MAX);
    const targetProgress = clamp((clamped + 0.3) / (TIMELINE_MAX + 0.6), 0, 1);
    const rect = wrapper.getBoundingClientRect();
    const wrapperTop = window.scrollY + rect.top;
    const scrollableDistance = Math.max(1, wrapper.offsetHeight - window.innerHeight);

    window.scrollTo({
      top: wrapperTop + targetProgress * scrollableDistance,
      behavior: 'smooth',
    });
  }, []);

  const handleBookSideClick = useCallback(
    (direction: -1 | 1) => {
      const current = timelineRef.current;
      // If cover is still closed and user clicks right -> open straight to Spread 01!
      if (current < 0.5 && direction === 1) {
        scrollToTimeline(1);
        return;
      }
      const nextSpread = clamp(Math.round(current - 1) + direction, 0, SPREAD_COUNT - 1);
      scrollToTimeline(nextSpread + 1);
    },
    [scrollToTimeline]
  );

  const activeSpread = STUDIO_SPREADS[activeIndex];

  return (
    <section
      id="studio-culture-book"
      ref={pinWrapperRef}
      className="sc-book-wrapper"
      style={{ height: `${wrapperHeightSvh}svh` }}
      data-dark-header="true"
      aria-label="Zuntra 2026 Studio and Culture digital book"
    >
      <div className="sc-book-viewport">
        {/* Full-bleed dark wood desk WebGL canvas sits behind minimal floating HUD */}
        <div className="sc-book-stage">
          <BookCanvas3D getTimeline={getTimeline} onSideClick={handleBookSideClick} />
        </div>

        {/* Soft outer studio vignette framing the illuminated dark walnut desk */}
        <div className="sc-book-vignette" aria-hidden="true" />

        <BookHeader />

        {/* Subtle editorial cue visible in upper-left while book is closed (matches video 00:00–00:03) */}
        <AnimatePresence>
          {isClosed && (
            <motion.div
              className="sc-closed-prompt"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              aria-hidden="true"
            >
              <p className="sc-closed-title">
                More Than Technology.
                <br />
                A Culture of Creating.
              </p>
              <span className="sc-closed-hint">Scroll or click the cover to open</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Portrait Fallback — Keeps Content + Full Photograph Together as One Spread */}
        <div className="sc-mobile-stage">
          <AnimatePresence mode="wait">
            <motion.article
              key={activeSpread.id}
              className="sc-mobile-spread"
              initial={{ opacity: 0, rotateY: -8, x: 24 }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              exit={{ opacity: 0, rotateY: 8, x: -24 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="sc-mobile-photo-wrap">
                <img
                  src={activeSpread.image}
                  alt={activeSpread.imageAlt}
                  className="sc-photo-img"
                  loading="eager"
                />
                <span className="sc-photo-tint" aria-hidden="true" />
              </div>

              <div className="sc-mobile-copy">
                <div className="sc-page-top">
                  <span className="sc-page-category">{activeSpread.category}</span>
                  <span className="sc-page-folio">{activeSpread.number}</span>
                </div>
                <span className="sc-page-rule" aria-hidden="true" />
                <h3 className="sc-page-heading">{activeSpread.heading}</h3>
                <p className="sc-page-description">{activeSpread.description}</p>
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

export default InteractiveBook;
