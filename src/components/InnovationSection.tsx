import { useRef } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import {
  INNOVATION_CARDS,
  INNOVATION_INTRO_IMAGE,
  type InnovationCardItem,
} from '../data/innovationCardsData';

const CARD_COUNT = INNOVATION_CARDS.length; // Exactly 5 cards
const MAX_INDEX = CARD_COUNT - 1; // 4 slide-over transitions
const SCROLL_DOMAIN_END = MAX_INDEX + 0.65; // Brief hold on card 05 before releasing pin

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(x: number): number {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
}

interface StackedCardProps {
  card: InnovationCardItem;
  index: number;
  activePos: MotionValue<number>;
}

function StackedCard({ card, index, activePos }: StackedCardProps) {
  // Incoming card slides smoothly UP from below the viewport to cover the previous card
  const y = useTransform(activePos, (pos) => {
    const delta = pos - index;
    if (index === 0 && delta <= 0) return '0%';
    if (delta < 0) {
      // Waiting below viewport: enter smoothly over [index - 1, index]
      const enterP = smoothstep(clamp(1 + delta, 0, 1));
      return `${(1 - enterP) * 108}%`;
    }
    // Already arrived: recede subtly upward so the top edge peeks cleanly in the stack
    const depth = Math.min(delta, 4);
    return `${-depth * 18}px`;
  });

  const scale = useTransform(activePos, (pos) => {
    const delta = pos - index;
    if (delta <= 0) return 1;
    const depth = Math.min(delta, 4);
    return 1 - depth * 0.042;
  });

  const rotateX = useTransform(activePos, (pos) => {
    const delta = pos - index;
    if (delta <= 0) return 0;
    return Math.min(delta, 3) * 1.6;
  });

  // Keep stacked cards opaque white with a soft receding wash — zero distracting ghost text behind incoming card
  const veilOpacity = useTransform(activePos, (pos) => {
    const delta = pos - index;
    if (delta <= 0) return 0;
    return clamp(delta * 0.09, 0, 0.28);
  });

  const opacity = useTransform(activePos, (pos) => {
    const delta = pos - index;
    if (index > 0 && delta < -0.98) return 0;
    if (delta > 3.2) return clamp(1 - (delta - 3.2) * 0.8, 0.25, 1);
    return 1;
  });

  const handleLearnMoreClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (card.learnMoreUrl === '#') {
      e.preventDefault();
    }
  };

  return (
    <motion.article
      className="innovation-stack-card"
      style={{
        zIndex: 10 + index,
        y,
        scale,
        rotateX,
        opacity,
      }}
    >
      {/* Subtle depth wash overlay when another card slides above this one */}
      <motion.span
        className="innovation-card-veil"
        style={{ opacity: veilOpacity }}
        aria-hidden="true"
      />

      {/* Left Side — Content (Category, Heading, Description, Learn More) */}
      <div className="innovation-card-content">
        <span className="innovation-card-category">{card.category}</span>
        <h3 className="innovation-card-heading">{card.heading}</h3>
        <p className="innovation-card-desc">{card.description}</p>
        <a
          href={card.learnMoreUrl}
          className="innovation-card-link"
          onClick={handleLearnMoreClick}
          aria-label={`Learn more about ${card.heading}`}
        >
          <span>Learn More</span>
          <span className="innovation-card-link-arrow" aria-hidden="true">→</span>
        </a>
      </div>

      {/* Right Side — Image (~40% width on desktop, top on mobile) */}
      <div className="innovation-card-media">
        <img
          src={card.image}
          alt={card.imageAlt}
          className="innovation-card-img"
          loading={index < 2 ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>
    </motion.article>
  );
}

export function InnovationSection() {
  const introRef = useRef<HTMLElement | null>(null);
  const stackWrapperRef = useRef<HTMLElement | null>(null);

  // Observe the non-clipped parent section so text and right-side image always reveal reliably
  const introInView = useInView(introRef, { once: true, amount: 0.18 });

  // Scroll-driven stacked card progression across all 5 cards
  const { scrollYProgress } = useScroll({
    target: stackWrapperRef,
    offset: ['start start', 'end end'],
  });

  const activePos = useTransform(scrollYProgress, (p) => clamp(p * SCROLL_DOMAIN_END, 0, MAX_INDEX));

  return (
    <div className="innovation-flow">
      {/* SECTION 1 – IMAGINE. EXPLORE. INNOVATE. (75% Left Text / 25% Right Image) */}
      <section
        ref={introRef}
        className="innovation-intro"
        aria-label="Imagine. Explore. Innovate."
      >
        <div className="innovation-intro-left">
          <h2 className="innovation-intro-heading">
            <motion.span
              className="innovation-heading-line"
              initial={{ opacity: 0, y: 28 }}
              animate={introInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              Imagine. Explore.{' '}
              <span className="innovation-heading-italic">Innovate.</span>
            </motion.span>
          </h2>

          <motion.p
            className="innovation-intro-desc"
            initial={{ opacity: 0, y: 20 }}
            animate={introInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.78, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            Turning possibilities into intelligent solutions through research,
            artificial intelligence and emerging technologies.
          </motion.p>
        </div>

        <div className="innovation-intro-right">
          <motion.div
            className="innovation-intro-visual"
            initial={{ opacity: 0, x: 64, scale: 0.94, rotateY: -10 }}
            animate={
              introInView
                ? { opacity: 1, x: 0, scale: 1, rotateY: -4 }
                : { opacity: 0, x: 64, scale: 0.94, rotateY: -10 }
            }
            transition={{ duration: 0.95, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            <img
              src={INNOVATION_INTRO_IMAGE.src}
              alt={INNOVATION_INTRO_IMAGE.alt}
              className="innovation-intro-img"
              loading="eager"
              decoding="async"
            />
          </motion.div>
        </div>
      </section>

      {/* SECTION 2 – FIVE STACKED SCROLL CARDS (Pinned vertical slide-over stack) */}
      <section
        ref={stackWrapperRef}
        className="innovation-stack-wrapper"
        aria-label="Innovation highlights"
      >
        <div className="innovation-stack-viewport">
          <div className="innovation-stack-stage">
            {INNOVATION_CARDS.map((card, index) => (
              <StackedCard
                key={card.id}
                card={card}
                index={index}
                activePos={activePos}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default InnovationSection;
