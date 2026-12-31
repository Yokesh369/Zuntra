import { useEffect, useRef, useState } from 'react';
import zuntraLogo from '../assets/supra-logo.png';

interface SupraLogoIntroProps {
  /** Triggered when the logo + ZUNTRA lockup completes its dock into the top-left corner */
  onComplete: () => void;
}

type IntroPhase = 'init' | 'icon' | 'reveal' | 'dock';

export function SupraLogoIntro({ onComplete }: SupraLogoIntroProps) {
  const [phase, setPhase] = useState<IntroPhase>('init');
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let revealTimer = 0;
    let dockTimer = 0;
    let doneTimer = 0;

    const startSequence = () => {
      if (cancelled) return;
      window.requestAnimationFrame(() => {
        if (cancelled) return;
        setPhase('icon');
        revealTimer = window.setTimeout(() => setPhase('reveal'), 620);
        dockTimer = window.setTimeout(() => setPhase('dock'), 1580);
        doneTimer = window.setTimeout(() => onComplete(), 2200);
      });
    };

    const img = imgRef.current;
    if (img && typeof img.decode === 'function') {
      // Wait for logo bitmap decode (capped at 120ms) so the slide is 100% stutter-free
      Promise.race([
        img.decode().catch(() => {}),
        new Promise((resolve) => window.setTimeout(resolve, 120)),
      ]).then(startSequence);
    } else {
      startSequence();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(revealTimer);
      window.clearTimeout(dockTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const iconVisible = phase !== 'init';
  const isRevealed = phase === 'reveal' || phase === 'dock';
  const isDocked = phase === 'dock';

  return (
    <div className="intro-3d-shell" aria-label="Zuntra opening logo reveal">
      <div className={`intro-brand-lockup${isDocked ? ' is-docked' : ''}`}>
        <div
          className={`intro-3d-stack intro-icon-layer${iconVisible ? ' is-visible' : ''}${isRevealed ? ' is-revealed' : ''}`}
        >
          <img
            ref={imgRef}
            src={zuntraLogo}
            alt="Zuntra logo"
            className="intro-3d-face"
            fetchPriority="high"
            decoding="sync"
          />
        </div>

        <div className="intro-wordmark-mask">
          <span className={`intro-wordmark${isRevealed ? ' is-revealed' : ''}`}>
            ZUNTRA
          </span>
        </div>
      </div>
    </div>
  );
}

export default SupraLogoIntro;
