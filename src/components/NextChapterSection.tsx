import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { NEXT_CHAPTER_PHASES, type TimelinePhase } from '../data/nextChapterData';

interface TimelineRowProps {
  item: TimelinePhase;
}

function TimelineRow({ item }: TimelineRowProps) {
  const rowRef = useRef<HTMLLIElement | null>(null);
  // Observe the unclipped row so each card reveals reliably as the user scrolls down
  const isInView = useInView(rowRef, { once: true, amount: 0.28 });
  const slideOffset = item.side === 'left' ? -40 : 40;

  return (
    <li ref={rowRef} className={`nc-timeline-row is-${item.side}`}>
      {/* Center circular marker connected to the vertical timeline line */}
      <motion.span
        className={`nc-marker${isInView ? ' is-active' : ''}`}
        initial={false}
        animate={{
          scale: isInView ? 1 : 0.68,
        }}
        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden="true"
      >
        <span className="nc-marker-dot" />
      </motion.span>

      {/* Alternating card */}
      <motion.article
        className="nc-card"
        initial={{ opacity: 0, x: slideOffset, y: 12 }}
        animate={
          isInView
            ? { opacity: 1, x: 0, y: 0 }
            : { opacity: 0, x: slideOffset, y: 12 }
        }
        transition={{ duration: 0.72, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="nc-connector" aria-hidden="true" />

        <div className="nc-card-meta">
          <span className="nc-card-phase">{item.phase}</span>
          <span className="nc-card-sep" aria-hidden="true">·</span>
          <span className="nc-card-category">{item.category}</span>
        </div>

        <h3 className="nc-card-heading">{item.heading}</h3>
        <p className="nc-card-desc">{item.description}</p>
      </motion.article>
    </li>
  );
}

export function NextChapterSection() {
  const introWrapRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLElement | null>(null);
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const timelineListRef = useRef<HTMLOListElement | null>(null);
  const [is2027, setIs2027] = useState(false);
  const [maxTravel, setMaxTravel] = useState(-640);

  // Automatically play 2026 -> 2027 transition shortly after entering view so fast scrolls never skip it
  const introInView = useInView(introWrapRef, { amount: 0.25 });

  useMotionValueEvent(useScroll({ target: introWrapRef, offset: ['start end', 'end start'] }).scrollYProgress, 'change', (p) => {
    if (p <= 0.05) setIs2027(false);
  });

  useEffect(() => {
    if (!introInView) return;
    const timer = window.setTimeout(() => {
      setIs2027(true);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [introInView]);

  // Measure timeline list height so Phase 05 (last card) stops cleanly in the middle of the viewport
  useEffect(() => {
    const updateTravel = () => {
      const container = timelineContainerRef.current;
      const list = timelineListRef.current;
      if (!container || !list) return;
      const lastItem = list.lastElementChild as HTMLElement | null;
      const containerH = container.clientHeight;
      const listH = list.scrollHeight;
      const lastH = lastItem ? lastItem.offsetHeight : 160;
      const travel = Math.min(0, -(listH - containerH * 0.5 - lastH * 0.5));
      setMaxTravel(travel);
    };

    updateTravel();
    window.addEventListener('resize', updateTravel, { passive: true });
    return () => window.removeEventListener('resize', updateTravel);
  }, []);

  // Pinned timeline scroll: static center stick + smoothly sliding content boxes up & down
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start start', 'end end'],
  });
  const rawListY = useTransform(timelineProgress, [0, 1], [0, maxTravel]);
  const smoothListY = useSpring(rawListY, { stiffness: 140, damping: 26, restDelta: 0.5 });

  return (
    <div id="next-chapter" className="nc-section">
      {/* PART 1 – Pure White Pinned Year Transition (2026 -> 2027) & Heading Reveal */}
      <div ref={introWrapRef} className="nc-intro-wrapper">
        <div className="nc-intro-sticky">
          <motion.div
            className="nc-year-display"
            animate={{
              scale: is2027 ? 0.74 : 1,
              y: is2027 ? -18 : 0,
            }}
            transition={{
              duration: 0.65,
              delay: is2027 ? 0.22 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
            aria-label="Year transition from 2026 to 2027"
          >
            <span className="nc-year-static">202</span>
            <span className="nc-digit-reel" aria-hidden="true">
              <motion.span
                className="nc-digit"
                initial={false}
                animate={{
                  y: is2027 ? '-108%' : '0%',
                  rotateX: is2027 ? 58 : 0,
                  opacity: is2027 ? 0 : 1,
                }}
                transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
              >
                6
              </motion.span>
              <motion.span
                className="nc-digit"
                initial={false}
                animate={{
                  y: is2027 ? '0%' : '108%',
                  rotateX: is2027 ? 0 : -58,
                  opacity: is2027 ? 1 : 0,
                }}
                transition={{ duration: 0.56, ease: [0.16, 1, 0.3, 1] }}
              >
                7
              </motion.span>
            </span>
          </motion.div>

          <motion.h2
            className="nc-main-heading"
            initial={false}
            animate={{
              opacity: is2027 ? 1 : 0,
              y: is2027 ? 0 : 28,
            }}
            transition={{
              duration: 0.6,
              delay: is2027 ? 0.32 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            THE NEXT CHAPTER STARTS NOW.
          </motion.h2>

          <motion.p
            className="nc-main-subtitle"
            initial={false}
            animate={{
              opacity: is2027 ? 1 : 0,
              y: is2027 ? 0 : 20,
            }}
            transition={{
              duration: 0.6,
              delay: is2027 ? 0.44 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            We built something meaningful in 2026. Now, we&apos;re ready to think bigger, build smarter and create what&apos;s next.
          </motion.p>
        </div>
      </div>

      {/* PART 2 – Pinned Static Center Stick + Smoothly Sliding Phase Cards */}
      <section ref={timelineRef} className="nc-timeline-section" aria-label="2027 Vision timeline">
        <div className="nc-timeline-viewport">
          <div ref={timelineContainerRef} className="nc-timeline-container">
            {/* Static Center Vertical Stick */}
            <div className="nc-timeline-rail" aria-hidden="true" />

            <motion.ol
              ref={timelineListRef}
              className="nc-timeline-list"
              style={{ y: smoothListY }}
            >
              {NEXT_CHAPTER_PHASES.map((item) => (
                <TimelineRow key={item.id} item={item} />
              ))}
            </motion.ol>
          </div>
        </div>
      </section>
    </div>
  );
}

export default NextChapterSection;
