import image02 from '../assets/images/image-02.jpg';
import image03 from '../assets/images/image-03.jpg';
import image05 from '../assets/images/image-05.jpg';
import image07 from '../assets/images/image-07.jpg';
import image08 from '../assets/images/image-08.jpg';
import image10 from '../assets/images/image-10.jpg';

export interface InnovationCardItem {
  id: string;
  /** Editable category / section label above the heading */
  category: string;
  /** Editable card heading */
  heading: string;
  /** Editable short description */
  description: string;
  /** Editable destination URL for "Learn More →" */
  learnMoreUrl: string;
  /** Unique visual asset for this card */
  image: string;
  imageAlt: string;
}

/** Right-side (25%) abstract technology visual for "Imagine. Explore. Innovate." */
export const INNOVATION_INTRO_IMAGE = {
  src: image02,
  alt: 'Abstract translucent frosted-glass geometric technology forms with cool violet and cyan rim lighting',
};

/**
 * Editable content for the 5 stacked scroll cards.
 * Replace `category`, `heading`, `description`, `learnMoreUrl`, and `image` as final copy arrives.
 */
export const INNOVATION_CARDS: InnovationCardItem[] = [
  {
    id: 'innovation-01',
    category: 'PILLAR 01 · ARTIFICIAL INTELLIGENCE',
    heading: 'Artificial Intelligence',
    description:
      'Exploring intelligent systems and machine learning to create smarter, human-centred digital experiences.',
    learnMoreUrl: '#',
    image: image03,
    imageAlt: 'Creative researchers collaborating around an illuminated glass workspace',
  },
  {
    id: 'innovation-02',
    category: 'PILLAR 02 · AI-POWERED SOLUTIONS',
    heading: 'AI-Powered Solutions',
    description:
      'Transforming complex business challenges into intelligent applications and practical digital solutions.',
    learnMoreUrl: '#',
    image: image05,
    imageAlt: 'Sculptural dark glass architectural pavilion glowing over mirror water',
  },
  {
    id: 'innovation-03',
    category: 'PILLAR 03 · INTELLIGENT WORKFLOWS',
    heading: 'Intelligent Workflows',
    description:
      'Simplifying business processes through connected systems, intelligent tools and efficient workflows.',
    learnMoreUrl: '#',
    image: image07,
    imageAlt: 'Luminous liquid-glass soundwaves and droplets suspended in motion',
  },
  {
    id: 'innovation-04',
    category: 'PILLAR 04 · RESEARCH & DEVELOPMENT',
    heading: 'Research & Development',
    description:
      'Experimenting with emerging ideas, technologies and frameworks to develop innovative solutions.',
    learnMoreUrl: '#',
    image: image08,
    imageAlt: 'Elevated twilight view above clouds overlooking an illuminated futuristic horizon',
  },
  {
    id: 'innovation-05',
    category: 'PILLAR 05 · EMERGING TECHNOLOGIES',
    heading: 'Emerging Technologies',
    description:
      'Exploring next-generation technologies to discover new possibilities and shape future-ready solutions.',
    learnMoreUrl: '#',
    image: image10,
    imageAlt: 'Translucent crystal globe encircled by luminous orbital light arcs',
  },
];
