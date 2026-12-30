import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { RECAP_SLIDES } from '../data/recapSlides';

interface StoryChapter {
  number: string;
  title: string;
  description: string;
  image: string;
  alt: string;
}

const STORY_CHAPTERS: StoryChapter[] = [
  {
    number: '01',
    title: 'Imagination & Vision',
    description:
      'Every project began with an ambitious question—turning abstract concepts into clear visual direction before a single pixel moved.',
    image: RECAP_SLIDES[0].src, // image-01
    alt: RECAP_SLIDES[0].alt,
  },
  {
    number: '02',
    title: 'Momentum in Motion',
    description:
      'A year defined by steady creative velocity—refining rhythm, light, and interaction until every transition felt effortless.',
    image: RECAP_SLIDES[3].src, // image-04
    alt: RECAP_SLIDES[3].alt,
  },
  {
    number: '03',
    title: 'Ideas Made Real',
    description:
      'Complex thoughts distilled into tactile detail, where disciplined craft and quiet precision carried every story forward.',
    image: RECAP_SLIDES[5].src, // image-06
    alt: RECAP_SLIDES[5].alt,
  },
  {
    number: '04',
    title: 'Into What Comes Next',
    description:
      'With every milestone behind us, 2026 leaves a lasting foundation—opening space for bolder stories yet to be built.',
    image: RECAP_SLIDES[11].src, // image-12
    alt: RECAP_SLIDES[11].alt,
  },
];

const INTRO_LINES = [
  'A Year of Building.',
  'A Future of Possibilities.',
];

interface ParallaxImageBlockProps {
  chapter: StoryChapter;
  index: number;
  isActive: boolean;
  isPast: boolean;
  setRef: (el: HTMLElement | null) => void;
}

function ParallaxImageBlock({ chapter, index, isActive, isPast, setRef }: ParallaxImageBlockProps) {
  const blockRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: blockRef,
    offset: ['start end', 'end start'],
  });

  // Subtle vertical drift + gentle scale ease inside the frame
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.04, 1.08]);

  return (
    <article
      ref={(el) => {
        blockRef.current = el;
        setRef(el);
      }}
      data-chapter-index={index}
      className="editorial-chapter-media"
      id={`chapter-${chapter.number}`}
    >
      <motion.div
        className="editorial-image-frame"
        initial={{ opacity: 0, y: 160 }}
        animate={
          isActive
            ? { opacity: 1, y: 0 }
            : isPast
              ? { opacity: 0, y: -48 }
              : { opacity: 0, y: 160 }
        }
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.img
          src={chapter.image}
          alt={chapter.alt}
          className="editorial-image"
          style={{ y, scale }}
          loading={index === 0 ? 'eager' : 'lazy'}
          decoding="async"
        />
      </motion.div>

      {/* Mobile / tablet stacked copy — hidden on desktop where sticky right column renders */}
      <motion.div
        className="editorial-mobile-copy"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.28 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="editorial-mobile-num">{chapter.number}.</span>
        <h3 className="editorial-mobile-heading">{chapter.title}</h3>
        <p className="editorial-mobile-desc">{chapter.description}</p>
      </motion.div>
    </article>
  );
}

export function EditorialShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [storyInView, setStoryInView] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);
  const introRef = useRef<HTMLElement | null>(null);
  const storyContainerRef = useRef<HTMLElement | null>(null);
  const autoSnapLockRef = useRef<'none' | 'intro' | 'story'>('none');
  const snappedChapterRef = useRef(-1);
  const upSnapIntroRef = useRef(false);
  const lastScrollYRef = useRef(0);

  // Automatically glide the white intro card to top (1) first, then each chapter image (01-04) on further scroll,
  // and continuously sync activeIndex to the image in frame (including when scrolling back up)
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const syncActiveChapter = () => {
      const vh = window.innerHeight;
      const storyEl = storyContainerRef.current;
      if (storyEl) {
        const sr = storyEl.getBoundingClientRect();
        setStoryInView(sr.top < vh * 0.9 && sr.bottom > vh * 0.15);
      }

      const targetTop = 88;
      let closestIdx = 0;
      let minDist = Infinity;

      sectionRefs.current.forEach((el, idx) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dist = Math.abs(r.top - targetTop);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      setActiveIndex(closestIdx);
      if (storyEl && storyEl.getBoundingClientRect().top < vh * 0.75) {
        setRevealedCount((prev) => Math.max(prev, closestIdx + 1));
      }
    };

    syncActiveChapter();

    const onScroll = () => {
      syncActiveChapter();

      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      const introEl = introRef.current;
      const storyEl = storyContainerRef.current;
      const vh = window.innerHeight;

      // Auto-glide & reset locks cleanly when scrolling back up
      if (delta < -2) {
        for (let i = sectionRefs.current.length - 1; i >= 0; i -= 1) {
          const ch = sectionRefs.current[i];
          if (!ch) continue;
          const r = ch.getBoundingClientRect();
          if (r.top > vh * 0.9) {
            snappedChapterRef.current = Math.min(snappedChapterRef.current, i - 1);
          } else if (i < snappedChapterRef.current && r.top < 64 && r.top > -vh * 0.72) {
            snappedChapterRef.current = i;
            window.scrollTo({ top: currentY + r.top - 88, behavior: 'smooth' });
            return;
          }
        }
        if (storyEl && storyEl.getBoundingClientRect().top > vh * 0.9) {
          autoSnapLockRef.current = 'intro';
          snappedChapterRef.current = -1;
        } else if (
          introEl &&
          storyEl &&
          !upSnapIntroRef.current &&
          storyEl.getBoundingClientRect().top > vh * 0.12 &&
          storyEl.getBoundingClientRect().top < vh * 0.88
        ) {
          upSnapIntroRef.current = true;
          autoSnapLockRef.current = 'intro';
          snappedChapterRef.current = -1;
          window.scrollTo({ top: Math.max(0, currentY + introEl.getBoundingClientRect().top), behavior: 'smooth' });
          return;
        }
        if (introEl && introEl.getBoundingClientRect().top > vh * 0.9) {
          autoSnapLockRef.current = 'none';
          upSnapIntroRef.current = false;
        }
        return;
      }

      if (delta <= 2) return;
      upSnapIntroRef.current = false;

      // 1) White intro card enters -> automatically slide it all the way to position 1
      if (introEl && autoSnapLockRef.current === 'none') {
        const r = introEl.getBoundingClientRect();
        if (r.top > 24 && r.top < vh * 0.88) {
          autoSnapLockRef.current = 'intro';
          window.scrollTo({ top: currentY + r.top, behavior: 'smooth' });
          return;
        }
      }

      // 2) Chapters 01-04 -> automatically glide each image up to the reach point (88px under ZUNTRA)
      for (let i = 0; i < sectionRefs.current.length; i += 1) {
        if (i <= snappedChapterRef.current) continue;
        const ch = sectionRefs.current[i];
        if (!ch) continue;
        const r = ch.getBoundingClientRect();
        if (r.top > 104 && r.top < vh * 0.88) {
          autoSnapLockRef.current = 'story';
          snappedChapterRef.current = i;
          window.scrollTo({ top: currentY + r.top - 88, behavior: 'smooth' });
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Track which of the 4 image chapters is centered in the viewport and reveal rows sequentially
  useEffect(() => {
    const items = sectionRefs.current.filter((el): el is HTMLElement => el !== null);
    if (items.length === 0) return;

    const activeObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.chapterIndex);
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
              setRevealedCount((prev) => Math.max(prev, idx + 1));
            }
          }
        }
      },
      {
        rootMargin: '-38% 0px -38% 0px',
        threshold: 0,
      }
    );

    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.chapterIndex);
            if (!Number.isNaN(idx)) {
              setRevealedCount((prev) => Math.max(prev, idx + 1));
            }
          }
        }
      },
      {
        rootMargin: '-20% 0px -20% 0px',
        threshold: 0.45,
      }
    );

    items.forEach((el) => {
      activeObserver.observe(el);
      revealObserver.observe(el);
    });

    return () => {
      activeObserver.disconnect();
      revealObserver.disconnect();
    };
  }, []);

  const scrollToChapter = (idx: number) => {
    const target = sectionRefs.current[idx];
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="editorial-flow">
      {/* SECTION 2 — Minimal Pure White Introduction (slides up automatically first) */}
      <motion.section
        ref={introRef}
        className="editorial-intro"
        aria-label="Studio introduction"
        initial={{ y: 140, opacity: 0.92 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: false, amount: 0.08 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="editorial-intro-inner">
          <h2 className="editorial-intro-statement">
            {INTRO_LINES.map((line) => (
              <span key={line} className="editorial-mask-line">
                <span className="editorial-mask-text">{line}</span>
              </span>
            ))}
          </h2>

          <p className="editorial-intro-caption">
            From bold ideas to meaningful innovations, 2026 was a year of creating, growing and shaping what&apos;s next at Zuntra.
          </p>
        </div>
      </motion.section>

      {/* SECTION 3 — Four Scroll-Based Editorial Chapters (Split Sticky Reference Layout) */}
      <section
        ref={storyContainerRef}
        className="editorial-story"
        aria-label="Four chapters of 2026"
      >
        {/* Left column: sticky reach-point image stage on desktop + scroll sentinels */}
        <div className="editorial-story-media">
          <div className="editorial-desktop-stage">
            {STORY_CHAPTERS.map((chapter, idx) => {
              const isActive = storyInView && idx === activeIndex;
              const isPast = storyInView && idx < activeIndex;
              return (
                <motion.div
                  key={chapter.number}
                  className="editorial-stage-frame"
                  initial={{ opacity: 0, y: 180 }}
                  animate={
                    isActive
                      ? { opacity: 1, y: 0 }
                      : isPast
                        ? { opacity: 0, y: -48 }
                        : { opacity: 0, y: 180 }
                  }
                  transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
                >
                  <img
                    src={chapter.image}
                    alt={chapter.alt}
                    className="editorial-image"
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                </motion.div>
              );
            })}
          </div>

          {STORY_CHAPTERS.map((chapter, idx) => (
            <div
              key={chapter.number}
              ref={(el) => {
                sectionRefs.current[idx] = el;
              }}
              data-chapter-index={idx}
              id={`chapter-${chapter.number}`}
              className={`editorial-chapter-sentinel${idx === 0 ? ' editorial-chapter-sentinel--first' : ''}`}
              aria-hidden="true"
            />
          ))}

          {/* Mobile / tablet fallback stack */}
          <div className="editorial-mobile-stack">
            {STORY_CHAPTERS.map((chapter, idx) => (
              <ParallaxImageBlock
                key={chapter.number}
                chapter={chapter}
                index={idx}
                isActive={storyInView && idx === activeIndex}
                isPast={storyInView && idx < activeIndex}
                setRef={() => {}}
              />
            ))}
          </div>
        </div>

        {/* Right column (desktop): sticky minimal numbered index with active heading + description */}
        <aside className="editorial-story-rail" aria-label="Chapter index">
          <div className="editorial-rail-sticky">
            <span className="editorial-rail-eyebrow">2026 Highlights</span>

            <ol className="editorial-rail-list">
              {STORY_CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeIndex;
                const isRevealed = idx < revealedCount;

                return (
                  <motion.li
                    key={chapter.number}
                    className={`editorial-rail-item${isActive ? ' is-active' : ''}`}
                    initial={false}
                    animate={{
                      opacity: isRevealed ? 1 : 0,
                      y: isRevealed ? 0 : 18,
                    }}
                    transition={{
                      duration: 0.6,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <button
                      type="button"
                      className="editorial-rail-trigger"
                      onClick={() => scrollToChapter(idx)}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <span className="editorial-rail-num">{chapter.number}.</span>
                      <span className="editorial-rail-title">{chapter.title}</span>
                    </button>

                    <motion.div
                      className="editorial-rail-desc-wrap"
                      initial={false}
                      animate={{
                        height: isActive ? 'auto' : 0,
                        opacity: isActive ? 1 : 0,
                      }}
                      transition={{
                        duration: 0.45,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <p className="editorial-rail-desc">{chapter.description}</p>
                    </motion.div>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        </aside>
      </section>
    </div>
  );
}

export default EditorialShowcase;
