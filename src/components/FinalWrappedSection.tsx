import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import zuntraLogo from '../assets/supra-logo.png';
import { WRAPPED_DATA } from '../data/wrappedData';

interface FinalWrappedSectionProps {
  /** Replays the full ZUNTRA 2026 Wrapped experience from the beginning */
  onReplay: () => void;
}

export function FinalWrappedSection({ onReplay }: FinalWrappedSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'shared'>('idle');
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const scheduleShareReset = () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => {
      setShareState('idle');
    }, 2400);
  };

  const handleExploreNext = () => {
    const target = document.getElementById('next-chapter');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleShare = async () => {
    const url = window.location.href;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: WRAPPED_DATA.sharePayload.title,
          text: WRAPPED_DATA.sharePayload.text,
          url,
        });
        setShareState('shared');
        scheduleShareReset();
        return;
      } catch (err) {
        // Ignore user-cancelled share dialog; fall through to clipboard only for real failure
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    // Clipboard fallback
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(url);
      } else {
        const temp = document.createElement('textarea');
        temp.value = url;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      setShareState('copied');
      scheduleShareReset();
    } catch {
      setShareState('copied');
      scheduleShareReset();
    }
  };

  const shareLabel =
    shareState === 'copied'
      ? WRAPPED_DATA.buttons.copied
      : shareState === 'shared'
      ? WRAPPED_DATA.buttons.shared
      : WRAPPED_DATA.buttons.share;

  return (
    <section
      id="final-wrapped"
      ref={sectionRef}
      className="fw-section"
      aria-label="ZUNTRA 2026 Wrapped Finale"
    >
      {/* 1. Large Centered Rounded Monochrome Container */}
      <motion.div
        className="fw-card"
        initial={{ opacity: 0, y: 24 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* 2. Original ZUNTRA Logo (original brand colors preserved) */}
        <motion.div
          className="fw-logo-wrap"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={inView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <img
            src={zuntraLogo}
            alt="ZUNTRA logo"
            className="fw-logo"
            loading="lazy"
            decoding="async"
          />
        </motion.div>

        {/* 3. Main Heading */}
        <motion.h2
          className="fw-heading"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.72, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          {WRAPPED_DATA.headingPrefix}{' '}
          <strong className="fw-heading-strong">{WRAPPED_DATA.headingHighlight}</strong>
        </motion.h2>

        {/* 4. Supporting Text */}
        <motion.p
          className="fw-subtitle"
          initial={{ opacity: 0, y: 14 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.66, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
        >
          {WRAPPED_DATA.supportingText}
        </motion.p>

        {/* 5. Three Action Buttons */}
        <div className="fw-actions">
          <motion.button
            type="button"
            className="fw-btn fw-btn--primary"
            onClick={handleExploreNext}
            initial={{ opacity: 0, y: 14 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.56, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
          >
            <span>{WRAPPED_DATA.buttons.explore}</span>
            <span className="fw-btn-icon" aria-hidden="true">↗</span>
          </motion.button>

          <motion.button
            type="button"
            className="fw-btn fw-btn--secondary"
            onClick={onReplay}
            initial={{ opacity: 0, y: 14 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.56, delay: 0.52, ease: [0.16, 1, 0.3, 1] }}
          >
            <span>{WRAPPED_DATA.buttons.replay}</span>
            <span className="fw-btn-icon" aria-hidden="true">↑</span>
          </motion.button>

          <motion.button
            type="button"
            className="fw-btn fw-btn--secondary"
            onClick={handleShare}
            aria-live="polite"
            initial={{ opacity: 0, y: 14 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: 0.56, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <svg
              className="fw-share-svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <span>{shareLabel}</span>
          </motion.button>
        </div>
      </motion.div>

      {/* 6. Minimal Monochrome Footer */}
      <motion.footer
        className="fw-footer"
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.65, delay: 0.72, ease: [0.16, 1, 0.3, 1] }}
      >
        <span>{WRAPPED_DATA.footer.left}</span>
        <span>{WRAPPED_DATA.footer.right}</span>
      </motion.footer>
    </section>
  );
}

export default FinalWrappedSection;
