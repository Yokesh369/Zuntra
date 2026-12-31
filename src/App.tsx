import { useCallback, useEffect, useRef, useState } from 'react';
import Hero2026 from './components/Hero2026';
import EditorialShowcase from './components/EditorialShowcase';
import ProductsSection from './components/ProductsSection';
import InnovationSection from './components/InnovationSection';
import StudioCultureSection from './components/StudioCulture/StudioCultureSection';
import TeamSection from './components/TeamSection';
import NextChapterSection from './components/NextChapterSection';
import FinalWrappedSection from './components/FinalWrappedSection';
import './styles/products.css';
import './styles/innovation.css';
import './styles/studioCulture.css';
import './styles/team.css';
import './styles/nextChapter.css';
import './styles/finalWrapped.css';

const AUTO_GLIDE_SELECTORS = [
  '.ecosystem-intro',
  '#products',
  '#enterprises',
  '.innovation-intro',
  '.innovation-stack-wrapper',
  '#studio-culture-book',
  '#team',
  '.nc-intro-wrapper',
  '.nc-timeline-section',
  '#final-wrapped',
];

export function App() {
  const [heroReplayKey, setHeroReplayKey] = useState(0);
  const [introFinished, setIntroFinished] = useState(false);
  const snappedDownRef = useRef<Set<string>>(new Set());
  const snappedUpRef = useRef<Set<string>>(new Set());
  const lastScrollYRef = useRef(0);
  const lastSnapAtRef = useRef(0);

  // Smoothly auto-glide every slide into place in both directions (down & back up)
  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;
      const vh = window.innerHeight;
      const now = performance.now();

      if (delta < -2) {
        for (const sel of AUTO_GLIDE_SELECTORS) {
          const el = document.querySelector<HTMLElement>(sel);
          if (el && el.getBoundingClientRect().top > vh * 0.92) {
            snappedDownRef.current.delete(sel);
          }
        }

        if (now - lastSnapAtRef.current < 480) return;

        for (let idx = AUTO_GLIDE_SELECTORS.length - 1; idx >= 0; idx -= 1) {
          const sel = AUTO_GLIDE_SELECTORS[idx];
          if (snappedUpRef.current.has(sel)) continue;
          const el = document.querySelector<HTMLElement>(sel);
          if (!el) continue;
          const r = el.getBoundingClientRect();
          const isTallPinned = el.offsetHeight > vh * 1.15;

          if (!isTallPinned && r.top < -24 && r.top > -vh * 0.92) {
            snappedUpRef.current.add(sel);
            lastSnapAtRef.current = now;
            window.scrollTo({ top: currentY + r.top, behavior: 'smooth' });
            break;
          }
          if (isTallPinned && r.bottom > vh * 0.08 && r.bottom < vh * 0.94) {
            snappedUpRef.current.add(sel);
            lastSnapAtRef.current = now;
            window.scrollTo({ top: currentY + r.bottom - vh, behavior: 'smooth' });
            break;
          }
        }
        return;
      }

      if (delta <= 2) return;

      for (const sel of AUTO_GLIDE_SELECTORS) {
        const el = document.querySelector<HTMLElement>(sel);
        if (el && el.getBoundingClientRect().bottom < -40) {
          snappedUpRef.current.delete(sel);
        }
      }

      if (now - lastSnapAtRef.current < 480) return;

      for (const sel of AUTO_GLIDE_SELECTORS) {
        if (snappedDownRef.current.has(sel)) continue;
        const el = document.querySelector<HTMLElement>(sel);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top > 24 && r.top < vh * 0.95) {
          snappedDownRef.current.add(sel);
          snappedUpRef.current.delete(sel);
          lastSnapAtRef.current = now;
          window.scrollTo({ top: currentY + r.top, behavior: 'smooth' });
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [heroReplayKey]);

  const handleReplay = useCallback(() => {
    snappedDownRef.current.clear();
    snappedUpRef.current.clear();
    setIntroFinished(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
    setHeroReplayKey((k) => k + 1);
  }, []);

  return (
    <main className="app-root">
      <Hero2026 key={heroReplayKey} onIntroComplete={() => setIntroFinished(true)} />
      {introFinished && (
        <>
          <EditorialShowcase />
          <ProductsSection />
          <InnovationSection />
          <StudioCultureSection />
          <TeamSection />
          <NextChapterSection />
          <FinalWrappedSection onReplay={handleReplay} />
        </>
      )}
    </main>
  );
}

export default App;
