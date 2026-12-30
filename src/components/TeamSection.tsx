import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { TEAM_MEMBERS, type TeamMember } from '../data/teamData';

const MEMBER_COUNT = TEAM_MEMBERS.length; // 10 cards rotating through a 5-card semi-circle

interface ArcMetrics {
  rx: number;
  ry: number;
  cardW: number;
}

function getArcMetrics(viewportW: number): ArcMetrics {
  if (viewportW >= 1400) return { rx: 660, ry: 520, cardW: 196 };
  if (viewportW >= 1180) return { rx: 560, ry: 450, cardW: 176 };
  if (viewportW >= 960) return { rx: 460, ry: 380, cardW: 156 };
  return { rx: 360, ry: 300, cardW: 140 };
}

interface ArcCardProps {
  member: TeamMember;
  index: number;
  activeIdx: number;
  metrics: ArcMetrics;
  isHovered: boolean;
  onSelect: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
}

function PortraitPlaceholder({ index, number }: { index: number; number: string }) {
  const toneClass = `is-tone-${index % 5}`;
  return (
    <div className={`team-portrait-placeholder ${toneClass}`} aria-hidden="true">
      <svg
        className="team-portrait-silhouette"
        viewBox="0 0 120 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="60" cy="54" r="24" fill="currentColor" opacity="0.22" />
        <path
          d="M16 146C18 112 36 96 60 96C84 96 102 112 104 146"
          fill="currentColor"
          opacity="0.18"
        />
      </svg>
      <span className="team-portrait-num">{number}</span>
    </div>
  );
}

function SemicircleCard({
  member,
  index,
  activeIdx,
  metrics,
  isHovered,
  onSelect,
  onHoverStart,
  onHoverEnd,
}: ArcCardProps) {
  let offset = index - activeIdx;
  if (offset > MEMBER_COUNT / 2) offset -= MEMBER_COUNT;
  if (offset < -MEMBER_COUNT / 2) offset += MEMBER_COUNT;

  const absOffset = Math.abs(offset);
  const isVisible = absOffset <= 2;

  const clampedOffset = Math.max(-3, Math.min(3, offset));
  const angleDeg = clampedOffset * 22;
  const angleRad = (angleDeg * Math.PI) / 180;
  const targetX = Math.sin(angleRad) * metrics.rx;
  const targetY = (1 - Math.cos(angleRad)) * metrics.ry;
  const targetRotate = clampedOffset * 18;
  const targetScale =
    absOffset === 0 ? 1.06 : absOffset === 1 ? 0.94 : absOffset === 2 ? 0.84 : 0.72;
  const targetOpacity = !isVisible ? 0 : absOffset === 2 ? 0.9 : 1;
  const zIndex = isHovered ? 50 : 20 - absOffset * 3;

  return (
    <motion.div
      className="team-arc-slot"
      style={{
        width: `${metrics.cardW}px`,
        marginLeft: `${-metrics.cardW / 2}px`,
        zIndex,
        pointerEvents: isVisible ? 'auto' : 'none',
      }}
      initial={false}
      animate={{
        x: targetX,
        y: targetY + (isHovered ? -14 : 0),
        rotate: targetRotate,
        scale: isHovered ? targetScale * 1.04 : targetScale,
        opacity: targetOpacity,
      }}
      transition={{
        type: 'spring',
        stiffness: 240,
        damping: 26,
      }}
    >
      <article
        className={`team-card${offset === 0 ? ' is-center' : ''}${isHovered ? ' is-hovered' : ''}`}
        onClick={onSelect}
        onMouseEnter={onHoverStart}
        onMouseLeave={onHoverEnd}
      >
        <div className="team-card-photo-wrap">
          {member.photo ? (
            <img
              src={member.photo}
              alt={member.photoAlt}
              className="team-card-photo"
              loading={isVisible ? 'eager' : 'lazy'}
              decoding="async"
              draggable={false}
            />
          ) : (
            <PortraitPlaceholder index={index} number={member.number} />
          )}
        </div>

        <div className="team-card-meta">
          <h3 className="team-card-name">{member.name}</h3>
          <p className="team-card-role">{member.designation}</p>
        </div>
      </article>
    </motion.div>
  );
}

export function TeamSection() {
  const headingRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [metrics, setMetrics] = useState<ArcMetrics>(() =>
    getArcMetrics(typeof window !== 'undefined' ? window.innerWidth : 1440)
  );

  const headingInView = useInView(headingRef, { once: true, amount: 0.25 });
  const sectionInView = useInView(sectionRef, { amount: 0.2 });
  const hasVisitedRef = useRef(false);
  const [hasStartedLoop, setHasStartedLoop] = useState(false);

  useEffect(() => {
    const onResize = () => setMetrics(getArcMetrics(window.innerWidth));
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Always start on Member 01 the first time the user reaches #team, then keep the loop running
  useEffect(() => {
    if (sectionInView && !hasVisitedRef.current) {
      hasVisitedRef.current = true;
      setActiveIdx(0);
      setHasStartedLoop(true);
    }
  }, [sectionInView]);

  // Continuous automatic semi-circle rotation (quick first step, pauses only when hovering a card)
  useEffect(() => {
    if (!hasStartedLoop || hoveredIdx !== null) return;
    let intervalId = 0;
    const kickId = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % MEMBER_COUNT);
      intervalId = window.setInterval(() => {
        setActiveIdx((prev) => (prev + 1) % MEMBER_COUNT);
      }, 1800);
    }, 550);
    return () => {
      window.clearTimeout(kickId);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [hasStartedLoop, hoveredIdx]);

  return (
    <section
      id="team"
      ref={sectionRef}
      className="team-section-wrapper"
      aria-label="The People Behind the Possibilities"
    >
      <div className="team-sticky-viewport">
        {/* Centered Monochrome Section Heading */}
        <div ref={headingRef} className="team-header">
          <h2 className="team-heading">
            <motion.span
              className="team-heading-line"
              initial={{ opacity: 0, y: 24 }}
              animate={headingInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
            >
              Great Ideas.
            </motion.span>
            <motion.span
              className="team-heading-line team-heading-italic"
              initial={{ opacity: 0, y: 26 }}
              animate={headingInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
              transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              Greater Minds.
            </motion.span>
          </h2>

          <motion.p
            className="team-subtitle"
            initial={{ opacity: 0, y: 16 }}
            animate={headingInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: 0.72, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            Behind every product, innovation and milestone is a team that makes it happen. Meet the people whose skills, creativity and dedication helped shape Zuntra&apos;s journey throughout 2026.
          </motion.p>
        </div>

        {/* Desktop & Tablet 5-Card Semi-Circle Wheel Rotating Across All 10 Members */}
        <div
          className="team-arc-stage"
          role="list"
          aria-label="Team members arranged in a semi-circle carousel"
        >
          <span className="team-arc-guide" aria-hidden="true" />

          <div className="team-arc-origin">
            {TEAM_MEMBERS.map((member, index) => (
              <SemicircleCard
                key={member.id}
                member={member}
                index={index}
                activeIdx={activeIdx}
                metrics={metrics}
                isHovered={hoveredIdx === index}
                onSelect={() => setActiveIdx(index)}
                onHoverStart={() => setHoveredIdx(index)}
                onHoverEnd={() => setHoveredIdx((prev) => (prev === index ? null : prev))}
              />
            ))}
          </div>

          <div className="team-wheel-controls">
            <button
              type="button"
              className="team-wheel-btn"
              onClick={() => setActiveIdx((prev) => (prev - 1 + MEMBER_COUNT) % MEMBER_COUNT)}
              aria-label="Previous team member"
            >
              ←
            </button>
            <span className="team-wheel-count">
              {String(activeIdx + 1).padStart(2, '0')} / {String(MEMBER_COUNT).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="team-wheel-btn"
              onClick={() => setActiveIdx((prev) => (prev + 1) % MEMBER_COUNT)}
              aria-label="Next team member"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Staggered Curved 2-Column Fan (clean, readable, zero overlap) */}
      <div className="team-mobile-header">
        <h2 className="team-heading">
          <span className="team-heading-line">Great Ideas.</span>
          <span className="team-heading-line team-heading-italic">Greater Minds.</span>
        </h2>
        <p className="team-subtitle">
          Behind every product, innovation and milestone is a team that makes it happen. Meet the people whose skills, creativity and dedication helped shape Zuntra&apos;s journey throughout 2026.
        </p>
      </div>

      <div className="team-mobile-fan" role="list" aria-label="Team members">
        {TEAM_MEMBERS.map((member, index) => {
          const isLeft = index % 2 === 0;
          return (
            <motion.article
              key={member.id}
              role="listitem"
              className={`team-card team-mobile-card${isLeft ? ' is-left' : ' is-right'}`}
              initial={{ opacity: 0, y: 28, rotate: isLeft ? -4 : 4 }}
              whileInView={{ opacity: 1, y: 0, rotate: isLeft ? -2 : 2 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.65,
                delay: (index % 2) * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <div className="team-card-photo-wrap">
                {member.photo ? (
                  <img
                    src={member.photo}
                    alt={member.photoAlt}
                    className="team-card-photo"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <PortraitPlaceholder index={index} number={member.number} />
                )}
              </div>
              <div className="team-card-meta">
                <h3 className="team-card-name">{member.name}</h3>
                <p className="team-card-role">{member.designation}</p>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}

export default TeamSection;
