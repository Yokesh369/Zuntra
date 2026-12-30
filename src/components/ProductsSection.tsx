import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { PRODUCTS_DATA } from '../data/productsData';
import { ENTERPRISES_DATA } from '../data/enterprisesData';
import SwipeDeckSection from './SwipeDeckSection';

export function ProductsSection() {
  const introRef = useRef<HTMLElement | null>(null);
  // Observe the non-clipped parent section so the masked heading animation always triggers reliably
  const introInView = useInView(introRef, { once: true, amount: 0.15 });

  return (
    <div className="products-ecosystem-flow">
      {/* SECTION 2 – Pure White Introduction Screen (Always restored before Products) */}
      <section
        ref={introRef}
        className="ecosystem-intro"
        aria-label="12 Products. One Ecosystem."
      >
        <div className="ecosystem-intro-inner">
          <h2 className="ecosystem-intro-heading">
            <span className="ecosystem-mask-line">
              <motion.span
                className="ecosystem-mask-text"
                initial={{ y: '105%', opacity: 0 }}
                animate={introInView ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              >
                Seven Products.
              </motion.span>
            </span>
            <span className="ecosystem-mask-line">
              <motion.span
                className="ecosystem-mask-text ecosystem-intro-italic"
                initial={{ y: '105%', opacity: 0 }}
                animate={introInView ? { y: '0%', opacity: 1 } : { y: '105%', opacity: 0 }}
                transition={{ duration: 0.88, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              >
                One Vision. Endless Possibilities.
              </motion.span>
            </span>
          </h2>

          <motion.p
            className="ecosystem-intro-subtitle"
            initial={{ opacity: 0, y: 16 }}
            animate={introInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.72, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            Building digital experiences that connect people, create opportunities and simplify everyday life.
          </motion.p>
        </div>
      </section>

      {/* SECTION 3 & 4 – OUR PRODUCTS Heading + 7 Stacked Swipe Cards */}
      <SwipeDeckSection
        id="products"
        heading="OUR PRODUCTS"
        items={PRODUCTS_DATA}
        singularLabel="product"
        ariaLabel="Our Products showcase"
      />

      {/* SECTION 5 & 6 – OUR SERVICES Heading + 5 Stacked Swipe Cards */}
      <SwipeDeckSection
        id="enterprises"
        heading="OUR SERVICES"
        items={ENTERPRISES_DATA}
        singularLabel="service"
        ariaLabel="Our Services showcase"
      />
    </div>
  );
}

export default ProductsSection;
