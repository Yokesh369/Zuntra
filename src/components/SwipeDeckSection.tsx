import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import type { ProductItem } from '../data/productsData';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(x: number): number {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
}

interface SwipeCardProps {
  item: ProductItem;
  index: number;
  totalCount: number;
  totalLabel: string;
  activeStep: MotionValue<number>;
  manualDragX: MotionValue<number>;
  isActive: boolean;
  onRequestStep: (targetIndex: number) => void;
}

function SwipeCard({
  item,
  index,
  totalCount,
  totalLabel,
  activeStep,
  manualDragX,
  isActive,
  onRequestStep,
}: SwipeCardProps) {
  const maxStep = totalCount - 1;
  // Alternating natural swipe direction left/right across the deck (for scrolling)
  const swipeDir = index % 2 === 0 ? -1 : 1;
  const dragDismissOpacity = useMotionValue(1);
  const dragFrozen = useMotionValue(0);
  const dragFreezeX = useMotionValue(0);

  useMotionValueEvent(activeStep, 'change', (step) => {
    if (step <= index + 0.15 && dragFrozen.get() === 1) {
      dragDismissOpacity.set(1);
      dragFrozen.set(0);
      dragFreezeX.set(0);
    }
  });

  // Single combined GPU transform for Tinder-style swipe (%) + live manual drag (px)
  const combinedX = useTransform(
    [activeStep, manualDragX, dragFrozen, dragFreezeX],
    ([rawStep, rawDrag, rawIsFrozen, rawFreezeX]) => {
      if ((rawIsFrozen as number) === 1) {
        return `${rawFreezeX as number}px`;
      }
      const step = rawStep as number;
      const drag = rawDrag as number;
      const delta = step - index;

      if (delta > 0) {
        const p = smoothstep(clamp(delta, 0, 1));
        const pct = swipeDir * p * 112;
        return `calc(${pct}% + ${isActive ? drag : 0}px)`;
      }
      const depth = -delta;
      const stackOffsetX = (index % 2 === 0 ? -1 : 1) * clamp(depth, 0, 2) * 8;
      return `${(isActive ? drag : 0) + stackOffsetX}px`;
    }
  );

  // Tinder-style stacked deck: clearly visible layered cards peeking out below
  const y = useTransform(activeStep, (step) => {
    const delta = step - index;
    if (delta <= 0) {
      const depth = -delta;
      return Math.min(depth, 2.4) * 18;
    }
    const p = smoothstep(clamp(delta, 0, 1));
    return p * -14;
  });

  const rotate = useTransform([activeStep, manualDragX], ([rawStep, rawDrag]) => {
    const step = rawStep as number;
    const drag = rawDrag as number;
    const delta = step - index;
    const stackTilt = index % 2 === 0 ? -3.2 : 3.2;

    if (delta <= 0) {
      const depth = -delta;
      const baseTilt = stackTilt * clamp(depth, 0, 2);
      const dragTilt = isActive ? clamp(drag / 20, -16, 16) : 0;
      return baseTilt + dragTilt;
    }
    const p = smoothstep(clamp(delta, 0, 1));
    return swipeDir * p * 14;
  });

  const scale = useTransform(activeStep, (step) => {
    const delta = step - index;
    if (delta <= 0) {
      const depth = -delta;
      return 1 - Math.min(depth, 2.4) * 0.04;
    }
    const p = smoothstep(clamp(delta, 0, 1));
    return 1 - p * 0.03;
  });

  // Keep swiping card solid & crisp until it clears the deck, and keep next 2 stacked cards visible
  const scrollOpacity = useTransform(activeStep, (step) => {
    const delta = step - index;
    if (delta <= 0) {
      const depth = -delta;
      if (depth <= 2.1) return 1;
      return clamp(1 - (depth - 2.1) * 1.2, 0, 1);
    }
    const p = clamp(delta, 0, 1);
    return 1 - smoothstep((p - 0.78) / 0.22);
  });

  const opacity = useTransform(
    [scrollOpacity, dragDismissOpacity],
    ([so, doVal]) => (so as number) * (doVal as number)
  );

  // Keep front card + immediate next card crisp (like the Tinder reference), hide deeper cards' copy
  const contentOpacity = useTransform(activeStep, (step) => {
    const delta = step - index;
    if (delta >= 0) return 1;
    const depth = -delta;
    if (depth <= 1.05) return 1;
    return clamp(1 - (depth - 1.05) / 0.35, 0, 1);
  });

  const pointerStartRef = useRef<{ x: number; y: number; time: number; dragging: boolean } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (!isActive) return;
    if ((e.target as HTMLElement).closest('a, button')) return;
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      time: performance.now(),
      dragging: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const start = pointerStartRef.current;
    if (!start || !isActive) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    if (!start.dragging) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        start.dragging = true;
      } else if (Math.abs(dy) > 10) {
        pointerStartRef.current = null;
        return;
      } else {
        return;
      }
    }
    manualDragX.set(dx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!start || !start.dragging) {
      animate(manualDragX, 0, { type: 'spring', stiffness: 420, damping: 32 });
      return;
    }

    const dx = e.clientX - start.x;
    const elapsed = Math.max(16, performance.now() - start.time);
    const velocity = dx / elapsed;
    const passed = Math.abs(dx) > 65 || Math.abs(velocity) > 0.35;

    if (passed && index < maxStep) {
      // Freeze card where pushed and fade it out right there as viewed, then advance to next card
      dragFreezeX.set(dx);
      dragFrozen.set(1);
      animate(dragFreezeX, dx + (dx >= 0 ? 75 : -75), { duration: 0.22, ease: 'easeOut' });
      animate(dragDismissOpacity, 0, { duration: 0.22, ease: 'easeOut' });
      manualDragX.set(0);
      onRequestStep(index + 1);
      return;
    }

    animate(manualDragX, 0, { type: 'spring', stiffness: 360, damping: 30 });
  };

  const handleLearnMoreClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (item.learnMoreUrl === '#') {
      e.preventDefault();
    }
  };

  return (
    <motion.article
      className={`product-swipe-card${isActive ? ' is-active' : ''}`}
      style={{
        zIndex: totalCount + 5 - index,
        x: combinedX,
        y,
        rotate,
        scale,
        opacity,
        pointerEvents: isActive ? 'auto' : 'none',
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDragStart={(e) => e.preventDefault()}
      aria-hidden={!isActive}
    >
      {/* 1. Top Image Container */}
      <div className="product-card-visual">
        {item.image ? (
          <img
            src={item.image}
            alt={item.imageAlt || item.name}
            className="product-card-img"
            loading={index < 2 ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
          />
        ) : (
          <div className="product-card-placeholder" aria-hidden="true">
            <motion.span className="product-placeholder-ring" style={{ opacity: contentOpacity }} />
            <motion.span className="product-placeholder-index" style={{ opacity: contentOpacity }}>
              {item.index}
            </motion.span>
            <motion.span className="product-placeholder-label" style={{ opacity: contentOpacity }}>
              Image Placeholder
            </motion.span>
          </div>
        )}
      </div>

      {/* 2–4. Structured Card Body (Name, Description, Bottom Learn More) */}
      <motion.div className="product-card-body" style={{ opacity: contentOpacity }}>
        <div className="product-card-copy">
          <div className="product-card-head">
            <h3 className="product-card-name">{item.name}</h3>
            <span className="product-card-count">
              {item.index} / {totalLabel}
            </span>
          </div>

          <p className="product-card-desc">{item.description}</p>
        </div>

        <a
          href={item.learnMoreUrl}
          className="product-card-link"
          onClick={handleLearnMoreClick}
          tabIndex={isActive ? 0 : -1}
          aria-label={`Learn more about ${item.name}`}
        >
          <span>Learn More</span>
          <span className="product-card-link-arrow" aria-hidden="true">→</span>
        </a>
      </motion.div>
    </motion.article>
  );
}

interface SwipeDeckSectionProps {
  id?: string;
  heading: string;
  items: ProductItem[];
  singularLabel: string;
  ariaLabel: string;
}

export function SwipeDeckSection({
  id,
  heading,
  items,
  singularLabel,
  ariaLabel,
}: SwipeDeckSectionProps) {
  const pinWrapperRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const manualDragX = useMotionValue(0);

  const totalCount = items.length;
  const maxStep = totalCount - 1;
  const totalLabel = String(totalCount).padStart(2, '0');
  const scrollDomainEnd = maxStep + 0.8;
  const leadIn = 0.25;

  const progressToStep = useCallback(
    (progress: number) => clamp(progress * (scrollDomainEnd + leadIn) - leadIn, 0, maxStep),
    [leadIn, maxStep, scrollDomainEnd]
  );

  const stepToProgress = useCallback(
    (step: number) => clamp((step + leadIn) / (scrollDomainEnd + leadIn), 0, 1),
    [leadIn, scrollDomainEnd]
  );

  // Balanced scroll runway (~72svh per card) so each scroll step advances one card cleanly
  const wrapperHeightSvh = Math.max(280, maxStep * 72 + 120);

  const { scrollYProgress } = useScroll({
    target: pinWrapperRef,
    offset: ['start start', 'end end'],
  });

  const activeStep = useTransform(scrollYProgress, progressToStep);

  useMotionValueEvent(activeStep, 'change', (val) => {
    const clamped = clamp(Math.floor(val + 0.6), 0, maxStep);
    setActiveIndex((prev) => (prev === clamped ? prev : clamped));
  });

  useEffect(() => {
    manualDragX.set(0);
  }, [activeIndex, manualDragX]);

  const scrollToIndex = useCallback(
    (targetIndex: number) => {
      const wrapper = pinWrapperRef.current;
      if (!wrapper) return;
      const clamped = clamp(targetIndex, 0, maxStep);
      const rect = wrapper.getBoundingClientRect();
      const wrapperTop = window.scrollY + rect.top;
      const scrollableDistance = Math.max(1, wrapper.offsetHeight - window.innerHeight);
      const targetScrollY = wrapperTop + stepToProgress(clamped) * scrollableDistance;

      window.scrollTo({
        top: targetScrollY,
        behavior: 'smooth',
      });
    },
    [maxStep, stepToProgress]
  );

  return (
    <section
      id={id}
      ref={pinWrapperRef}
      className="products-pin-wrapper"
      style={{ height: `${wrapperHeightSvh}svh` }}
      aria-label={ariaLabel}
    >
      <div className="products-pin-viewport">
        <div className="products-header">
          <h2 className="products-heading">{heading}</h2>
          <span className="products-counter" aria-live="polite">
            {String(activeIndex + 1).padStart(2, '0')} / {totalLabel}
          </span>
        </div>

        <div
          className="products-deck-stage"
          role="region"
          aria-roledescription="carousel"
          aria-label={`Swipeable ${singularLabel} cards`}
        >
          <div className="products-deck-stack">
            {items.map((item, index) => (
              <SwipeCard
                key={item.id}
                item={item}
                index={index}
                totalCount={totalCount}
                totalLabel={totalLabel}
                activeStep={activeStep}
                manualDragX={manualDragX}
                isActive={index === activeIndex}
                onRequestStep={scrollToIndex}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default SwipeDeckSection;
