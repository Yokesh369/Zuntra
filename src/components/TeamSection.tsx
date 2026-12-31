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
  if (viewportW >= 1400) return { rx: 640, ry: 350, cardW: 190 };
  if (viewportW >= 1180) return { rx: 540, ry: 300, cardW: 170 };
  if (viewportW >= 960) return { rx: 450, ry: 260, cardW: 152 };
  return { rx: 350, ry: 220, cardW: 136 };
}

interface ArcCardProps {
  member: TeamMember;
  memberIdx: number;
  offset: number;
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
  memberIdx,
  offset,
  metrics,
  isHovered,
  onSelect,
  onHoverStart,
  onHoverEnd,
}: ArcCardProps) {
  const absOffset = Math.abs(offset);
  const isVisible = absOffset <= 2;

  const clampedOffset = Math.max(-3, Math.min(3, offset));
  const angleDeg = clampedOffset * 22;
  const angleRad = (angleDeg * Math.PI) / 180;
  const targetX = Math.sin(angleRad) * metrics.rx;
  const targetY = (1 - Math.cos(angleRad)) * metrics.ry;
  const targetRotate = clampedOffset * 18;
  const targetScale =
    absOffset === 0 ? 1.04 : absOffset === 1 ? 0.94 : absOffset === 2 ? 0.84 : 0.72;
  const targetOpacity = !isVisible ? 0 : 1;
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
      initial={{
        x: targetX,
        y: targetY,
        rotate: targetRotate,
        scale: targetScale,
        opacity: 0,
      }}
      animate={{
        x: targetX,
        y: targetY + (isHovered ? -4 : 0),
        rotate: targetRotate,
        scale: isHovered ? targetScale * 1.03 : targetScale,
        opacity: targetOpacity,
      }}
      transition={{
        type: 'spring',
        stiffness: 320,
        damping: 30,
        mass: 0.8,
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
              loading="eager"
              decoding="async"
              draggable={false}
            />
          ) : (
            <PortraitPlaceholder index={memberIdx} number={member.number} />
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
  const [step, setStep] = useState(0);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);
  const [manualTick, setManualTick] = useState(0);
  const [metrics, setMetrics] = useState<ArcMetrics>(() =>
    getArcMetrics(typeof window !== 'undefined' ? window.innerWidth : 1440)
  );

  const activeIdx = ((step % MEMBER_COUNT) + MEMBER_COUNT) % MEMBER_COUNT;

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
      setStep(0);
      setHasStartedLoop(true);
    }
  }, [sectionInView]);

  // Continuous automatic semi-circle rotation (resets cleanly on manual click & pauses on hover)
  useEffect(() => {
    if (!hasStartedLoop || hoveredSlot !== null) return;
    let intervalId = 0;
    const kickDelay = manualTick > 0 ? 1800 : 550;
    const kickId = window.setTimeout(() => {
      setStep((prev) => prev + 1);
      intervalId = window.setInterval(() => {
        setStep((prev) => prev + 1);
      }, 1800);
    }, kickDelay);
    return () => {
      window.clearTimeout(kickId);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [hasStartedLoop, hoveredSlot, manualTick]);

  const stepBy = (delta: number) => {
    setHoveredSlot(null);
    setStep((prev) => prev + delta);
    setManualTick((t) => t + 1);
  };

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
            {[-3, -2, -1, 0, 1, 2, 3].map((rel) => {
              const virtualSlot = step + rel;
              const memberIdx = ((virtualSlot % MEMBER_COUNT) + MEMBER_COUNT) % MEMBER_COUNT;
              const member = TEAM_MEMBERS[memberIdx];
              return (
                <SemicircleCard
                  key={virtualSlot}
                  member={member}
                  memberIdx={memberIdx}
                  offset={rel}
                  metrics={metrics}
                  isHovered={hoveredSlot === virtualSlot}
                  onSelect={() => {
                    if (rel !== 0) stepBy(rel);
                  }}
                  onHoverStart={() => setHoveredSlot(virtualSlot)}
                  onHoverEnd={() =>
                    setHoveredSlot((prev) => (prev === virtualSlot ? null : prev))
                  }
                />
              );
            })}
          </div>

          <div className="team-arc-mist" aria-hidden="true" />

          <div className="team-wheel-controls">
            <button
              type="button"
              className="team-wheel-btn"
              onClick={() => stepBy(-1)}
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
              onClick={() => stepBy(1)}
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
