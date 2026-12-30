import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import zuntraLogo from '../assets/supra-logo.png';

interface SupraLogoIntroProps {
  /** Triggered when the logo + ZUNTRA lockup completes its dock into the top-left corner */
  onComplete: () => void;
}

export function SupraLogoIntro({ onComplete }: SupraLogoIntroProps) {
  const [stage, setStage] = useState<'center' | 'dock'>('center');

  useEffect(() => {
    // Hold centered crisp lockup briefly, then dock smoothly into top-left corner
    const dockTimer = window.setTimeout(() => {
      setStage('dock');
    }, 1250);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 1900);

    return () => {
      window.clearTimeout(dockTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <motion.div
      className="intro-3d-shell"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      aria-label="Zuntra 3D opening logo"
    >
      <motion.div
        className="intro-brand-lockup"
        initial={{
          x: 0,
          y: 0,
          scale: 0.9,
          rotateY: -14,
          rotateX: 6,
          opacity: 0,
        }}
        animate={
          stage === 'dock'
            ? {
                x: 'calc(-50vw + 114px)',
                y: 'calc(-50svh + 40px)',
                scale: 0.28,
                rotateY: 0,
                rotateX: 0,
                opacity: 0.0,
              }
            : {
                x: 0,
                y: 0,
                scale: [0.9, 1.02, 1],
                rotateY: [-14, 0, 0],
                rotateX: [6, 0, 0],
                opacity: [0, 1, 1],
              }
        }
        transition={
          stage === 'dock'
            ? {
                duration: 0.62,
                ease: [0.65, 0, 0.25, 1],
              }
            : {
                duration: 0.95,
                times: [0, 0.6, 1],
                ease: [0.22, 1, 0.36, 1],
              }
        }
      >
        <div className="intro-3d-stack">
          <img
            src={zuntraLogo}
            alt="Zuntra logo"
            className="intro-3d-face"
            fetchPriority="high"
            decoding="sync"
          />

          <div
            className="intro-3d-sheen"
            style={{
              transform: 'translateZ(5px)',
              WebkitMaskImage: `url(${zuntraLogo})`,
              maskImage: `url(${zuntraLogo})`,
            }}
            aria-hidden="true"
          >
            <motion.div
              className="intro-3d-sheen-beam"
              initial={{ x: '-95%', opacity: 0 }}
              animate={{ x: ['-95%', '95%'], opacity: [0, 0.9, 0] }}
              transition={{
                delay: 0.32,
                duration: 1.18,
                ease: [0.25, 0.1, 0.25, 1],
              }}
            />
          </div>
        </div>

        <motion.span
          className="intro-wordmark"
          initial={{ opacity: 0, x: -16, letterSpacing: '0.32em' }}
          animate={{ opacity: 1, x: 0, letterSpacing: '0.20em' }}
          transition={{
            delay: 0.2,
            duration: 1.0,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          ZUNTRA
        </motion.span>
      </motion.div>
    </motion.div>
  );
}

export default SupraLogoIntro;
