import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import zuntraLogo from '../../assets/supra-logo.png';

export function StudioCultureIntro() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.16 });

  return (
    <section
      ref={sectionRef}
      className="sc-intro"
      aria-label="Section 04: Studio and Culture"
    >
      <div className="sc-intro-header">
        <div className="sc-brand">
          <img src={zuntraLogo} alt="Zuntra" className="sc-brand-logo" />
          <span className="sc-brand-wordmark">ZUNTRA</span>
        </div>
      </div>

      <div className="sc-intro-ambient" aria-hidden="true" />

      <div className="sc-intro-content">
        <motion.span
          className="sc-intro-label"
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          SECTION 04 · STUDIO &amp; CULTURE
        </motion.span>

        <h2 className="sc-intro-heading">
          <motion.span
            className="sc-intro-line"
            initial={{ opacity: 0, y: 26 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
            transition={{ duration: 0.8, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            More Than Products.
          </motion.span>
          <motion.span
            className="sc-intro-line sc-intro-serif"
            initial={{ opacity: 0, y: 28 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
            transition={{ duration: 0.85, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            A Growing Ecosystem.
          </motion.span>
        </h2>

        <motion.p
          className="sc-intro-desc"
          initial={{ opacity: 0, y: 18 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
          transition={{ duration: 0.78, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
        >
          Step inside the spaces, collaboration rituals, and creative moments powering
          every idea built throughout 2026.
        </motion.p>
      </div>
    </section>
  );
}

export default StudioCultureIntro;
