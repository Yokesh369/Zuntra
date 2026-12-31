import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import zuntraLogo from '../assets/supra-logo.png';
import { RECAP_SLIDES } from '../data/recapSlides';
import SupraLogoIntro from './SupraLogoIntro';
import RibbonCanvas3D from './RibbonCanvas3D';

type Stage = 'intro' | 'year-intro' | 'ribbon-scene';

interface Hero2026Props {
  onIntroComplete?: () => void;
}

export function Hero2026({ onIntroComplete }: Hero2026Props) {
  const [stage, setStage] = useState<Stage>('intro');
  const [logoDocked, setLogoDocked] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDarkHeader, setIsDarkHeader] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Always start from the very top on refresh so the ZUNTRA logo splash never gets skipped
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, []);

  // Honor reduced motion by jumping straight to the scrollable ribbon scene
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLogoDocked(true);
      setStage('ribbon-scene');
      onIntroComplete?.();
    }
  }, [onIntroComplete]);

  // Lock page scroll only during the 3s opening logo/2026 intro;
  // unlock as soon as the scroll-driven ribbon scene begins.
  useEffect(() => {
    const html = document.documentElement;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = html.style.overflow;

    if (stage !== 'ribbon-scene') {
      window.scrollTo(0, 0);
      document.body.style.overflow = 'hidden';
      html.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      html.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      html.style.overflow = prevHtmlOverflow;
    };
  }, [stage]);

  // Track scroll progress across the hero scroll spacer to drive the 3D ribbon from down -> up
  // while keeping .recap-shell sticky in .app-root so Section 2 slides up over it.
  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const track = trackRef.current;
        if (!track) return;
        const scrollable = Math.max(1, track.offsetHeight);
        const p = Math.min(1, Math.max(0, window.scrollY / scrollable));
        setScrollProgress(p);
      });
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Skip intro -> jump straight to the scrollable ribbon stage (or end of ribbon if already there)
  const handleSkip = useCallback(() => {
    clearTimers();
    setLogoDocked(true);
    onIntroComplete?.();
    if (stage !== 'ribbon-scene') {
      setStage('ribbon-scene');
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    window.scrollTo({
      top: track.offsetHeight,
      behavior: 'smooth',
    });
  }, [clearTimers, stage]);

  // Allow Escape to skip the opening intro
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && stage !== 'ribbon-scene') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, handleSkip]);

  // Preload & decode the 12 ribbon images right after the logo popup finishes so the intro never stutters
  useEffect(() => {
    if (stage === 'intro') return;
    const imgs: HTMLImageElement[] = [];
    for (const slide of RECAP_SLIDES) {
      const img = new Image();
      img.src = slide.src;
      img.decoding = 'async';
      imgs.push(img);
    }
    return () => {
      imgs.length = 0;
    };
  }, [stage]);

  // Timeline 00:00–00:03:
  //   0.00–1.85s: 3D ZUNTRA logo + wordmark intro docks into top-left
  //   1.85–3.05s: "YEAR IN REVIEW" / giant "2026" blur-to-sharp reveal
  //   3.05s+:     Scroll-driven 3D ribbon along the same curved S-loop path
  const handleIntroComplete = useCallback(() => {
    setLogoDocked(true);
    setStage('year-intro');
    onIntroComplete?.();

    timersRef.current.push(
      window.setTimeout(() => {
        setStage('ribbon-scene');
      }, 1200)
    );
  }, [onIntroComplete]);

  useEffect(() => {
    const checkDarkHeader = () => {
      const darkSections = document.querySelectorAll<HTMLElement>('[data-dark-header="true"]');
      let overDark = false;
      darkSections.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 48 && rect.bottom > 48) {
          overDark = true;
        }
      });
      setIsDarkHeader((prev) => (prev === overDark ? prev : overDark));
    };

    checkDarkHeader();
    window.addEventListener('scroll', checkDarkHeader, { passive: true });
    window.addEventListener('resize', checkDarkHeader, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkDarkHeader);
      window.removeEventListener('resize', checkDarkHeader);
    };
  }, []);

  const showYearIntro = stage === 'year-intro';
  const showRibbonScene = stage === 'ribbon-scene';
  const ribbonProgress = Math.min(1, 0.06 + scrollProgress * 0.94);
  const isRibbonFinished = showRibbonScene && scrollProgress >= 0.96;

  return (
    <>
      {/* Top Bar — rendered outside .recap-shell stacking context so it stays above all sections */}
      <header className={`recap-topbar${isDarkHeader ? ' is-dark-surface' : ''}`}>
        <div className="recap-brand-slot">
          {logoDocked && (
            <motion.div
              className="recap-brand-docked"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            >
              <img
                src={zuntraLogo}
                alt="Zuntra"
                className="recap-logo-docked"
              />
              <span className="recap-wordmark-docked">ZUNTRA</span>
            </motion.div>
          )}
        </div>

        <div className="recap-topbar-right">
          <span className="recap-pill-tag">2026 Recap</span>
          {!isRibbonFinished && (
            <button
              type="button"
              className="recap-skip-btn"
              onClick={handleSkip}
              aria-label="Skip intro animation to final hero state"
            >
              Skip →
            </button>
          )}
        </div>
      </header>

      <section
        className="recap-shell"
        aria-label="ZUNTRA - Wrap of 2026"
      >

        {/* Act 1 (0.00–1.85s): Centered 3D ZUNTRA logo + wordmark docking into top-left */}
        <AnimatePresence>
          {stage === 'intro' && (
            <SupraLogoIntro
              key="zuntra-intro"
              onComplete={handleIntroComplete}
            />
          )}
        </AnimatePresence>

        {/* Act 2 (1.85–3.05s): YEAR IN REVIEW / giant 2026 blur-to-sharp reveal */}
        <AnimatePresence>
          {showYearIntro && (
            <motion.div
              key="year-intro"
              className="year-intro-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.05, filter: 'blur(12px)' }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.span
                className="year-kicker"
                initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              >
                YEAR IN REVIEW
              </motion.span>
              <motion.h1
                className="year-number"
                initial={{ opacity: 0, scale: 0.9, filter: 'blur(14px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              >
                2026
              </motion.h1>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Act 3: Scroll-driven high-quality 3D image ribbon (keeps the same headline card throughout) */}
        <RibbonCanvas3D
          active={showRibbonScene}
          progress={ribbonProgress}
        />

        {showRibbonScene && (
          <motion.span
            className="hero-scroll-cue"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            aria-hidden="true"
          >
            Scroll ↓
          </motion.span>
        )}

        {/* Bottom-left minimal editorial micro-copy — scoped inside hero */}
        {logoDocked && (
          <motion.p
            className="recap-footnote"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            While every year brings new frontiers,
            <br />
            2026 became the year imagination
            <br />
            turned into something timeless.
          </motion.p>
        )}
      </section>
      <div
        ref={trackRef}
        style={{ height: '220svh', pointerEvents: 'none' }}
        aria-hidden="true"
      />
    </>
  );
}

export default Hero2026;
