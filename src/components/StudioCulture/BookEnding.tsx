import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export function BookEnding() {
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  return (
    <section ref={ref} className="sc-ending" aria-label="Studio and Culture closing note">
      <motion.div
        className="sc-ending-inner"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <span className="sc-ending-label">END OF CHAPTER · 2026</span>
        <p className="sc-ending-text">
          Every spread holds a moment that shaped how we think, build, and grow together.
        </p>
      </motion.div>
    </section>
  );
}

export default BookEnding;
