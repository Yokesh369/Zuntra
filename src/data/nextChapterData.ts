export interface TimelinePhase {
  id: string;
  phase: string;
  category: string;
  heading: string;
  description: string;
  side: 'left' | 'right';
}

/**
 * Editable data for the 5-phase ZUNTRA 2027 Vision vertical timeline.
 */
export const NEXT_CHAPTER_PHASES: TimelinePhase[] = [
  {
    id: 'phase-01',
    phase: 'PHASE 01',
    category: 'AI & R&D',
    heading: 'Upcoming Innovations',
    description:
      'Advancing our research and innovation efforts to explore intelligent products, emerging technologies and next-generation solutions.',
    side: 'left',
  },
  {
    id: 'phase-02',
    phase: 'PHASE 02',
    category: 'PRODUCT EXPANSION',
    heading: 'New Product Possibilities',
    description:
      'Expanding the Zuntra ecosystem with new platforms, enhanced experiences and solutions designed for evolving real-world needs.',
    side: 'right',
  },
  {
    id: 'phase-03',
    phase: 'PHASE 03',
    category: 'TECHNOLOGY EXPLORATION',
    heading: "Exploring What's Next",
    description:
      'Exploring emerging technologies, intelligent systems and innovative approaches to shape future-ready digital experiences.',
    side: 'left',
  },
  {
    id: 'phase-04',
    phase: 'PHASE 04',
    category: 'PEOPLE & COMMUNITY',
    heading: 'Team Growth & Community',
    description:
      'Strengthening our team, welcoming fresh talent and building meaningful collaborations with creators, innovators and industry communities.',
    side: 'right',
  },
  {
    id: 'phase-05',
    phase: 'PHASE 05',
    category: '2027 VISION',
    heading: 'Bigger Goals. Bold Ambitions.',
    description:
      'Turning our 2026 momentum into a stronger, more impactful and globally connected future.',
    side: 'left',
  },
];
