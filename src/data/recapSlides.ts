import image01 from '../assets/images/strip/strip-01.jpg';
import image02 from '../assets/images/strip/strip-02.jpg';
import image03 from '../assets/images/strip/priority-1.jpg';
import image04 from '../assets/images/strip/priority-2.jpg';
import image05 from '../assets/images/strip/strip-05.jpg';
import image06 from '../assets/images/strip/strip-06.jpg';
import image07 from '../assets/images/strip/strip-07.jpg';
import image08 from '../assets/images/strip/strip-08.jpg';
import image09 from '../assets/images/strip/strip-09.jpg';
import image10 from '../assets/images/strip/strip-10.jpg';
import image11 from '../assets/images/strip/strip-11.jpg';
import image12 from '../assets/images/strip/strip-12.jpg';
import image13 from '../assets/images/strip/strip-13.jpg';
import image14 from '../assets/images/strip/strip-14.jpg';
import image15 from '../assets/images/strip/strip-15.jpg';
import image16 from '../assets/images/strip/strip-16.jpg';
import image17 from '../assets/images/strip/strip-17.jpg';
import image18 from '../assets/images/strip/strip-18.jpg';

export type TransitionPreset =
  | 'perspective-left'
  | 'dolly-zoom'
  | 'perspective-right'
  | 'horizon-tilt'
  | 'diagonal-glide'
  | 'portal-bloom';

export interface RecapSlide {
  id: string;
  number: string;
  chapter: string;
  title: string;
  alt: string;
  src: string;
  glow: string;
  preset: TransitionPreset;
  /** Subtle Ken Burns zoom direction during the hold phase */
  kenBurnsScale: [number, number];
  kenBurnsX: [string, string];
}

export const RECAP_SLIDES: RecapSlide[] = [
  {
    id: 'image-01',
    number: '01',
    chapter: 'Chapter 01',
    title: 'Imagination',
    alt: 'Futuristic glass atrium at twilight filled with floating violet and magenta light prisms',
    src: image01,
    glow: 'radial-gradient(circle, rgba(192, 66, 255, 0.72) 0%, rgba(109, 40, 217, 0.35) 55%, transparent 78%)',
    preset: 'dolly-zoom',
    kenBurnsScale: [1.02, 1.09],
    kenBurnsX: ['-0.6%', '0.6%'],
  },
  {
    id: 'image-02',
    number: '02',
    chapter: 'Chapter 02',
    title: 'Craft & Blueprint',
    alt: 'Macro view of translucent frosted-glass geometric prototypes with violet and cyan rim lighting',
    src: image02,
    glow: 'radial-gradient(circle, rgba(91, 231, 255, 0.56) 0%, rgba(124, 58, 237, 0.38) 55%, transparent 78%)',
    preset: 'perspective-left',
    kenBurnsScale: [1.08, 1.02],
    kenBurnsX: ['0.8%', '-0.4%'],
  },
  {
    id: 'image-03',
    number: '03',
    chapter: 'Chapter 03',
    title: 'Collaboration',
    alt: 'Designers and engineers collaborating around an illuminated glass table in deep purple and amber light',
    src: image03,
    glow: 'radial-gradient(circle, rgba(245, 158, 11, 0.44) 0%, rgba(139, 92, 246, 0.42) 56%, transparent 78%)',
    preset: 'diagonal-glide',
    kenBurnsScale: [1.03, 1.09],
    kenBurnsX: ['-0.9%', '0.4%'],
  },
  {
    id: 'image-04',
    number: '04',
    chapter: 'Chapter 04',
    title: 'Momentum',
    alt: 'Long-exposure ultraviolet, cyan, and magenta light trails sweeping through a dark reflective tunnel',
    src: image04,
    glow: 'radial-gradient(circle, rgba(168, 85, 247, 0.72) 0%, rgba(56, 189, 248, 0.34) 55%, transparent 78%)',
    preset: 'perspective-right',
    kenBurnsScale: [1.02, 1.11],
    kenBurnsX: ['0.5%', '-0.8%'],
  },
  {
    id: 'image-05',
    number: '05',
    chapter: 'Chapter 05',
    title: 'Architecture',
    alt: 'Sculptural futuristic pavilion of dark anodized glass ribbons glowing with violet seams over mirror water',
    src: image05,
    glow: 'radial-gradient(circle, rgba(124, 58, 237, 0.74) 0%, rgba(192, 132, 252, 0.28) 58%, transparent 78%)',
    preset: 'horizon-tilt',
    kenBurnsScale: [1.07, 1.01],
    kenBurnsX: ['-0.5%', '0.5%'],
  },
  {
    id: 'image-06',
    number: '06',
    chapter: 'Chapter 06',
    title: 'Breakthrough',
    alt: 'Crystalline fiber-optic neural sphere glowing with lavender, sapphire, and rose-gold cores',
    src: image06,
    glow: 'radial-gradient(circle, rgba(232, 121, 249, 0.58) 0%, rgba(59, 130, 246, 0.38) 54%, transparent 78%)',
    preset: 'portal-bloom',
    kenBurnsScale: [1.02, 1.1],
    kenBurnsX: ['0%', '0.5%'],
  },
  {
    id: 'image-07',
    number: '07',
    chapter: 'Chapter 07',
    title: 'Rhythm',
    alt: 'Luminous liquid-glass soundwaves and pearlescent violet droplets vibrating above a dark stage',
    src: image07,
    glow: 'radial-gradient(circle, rgba(236, 72, 153, 0.58) 0%, rgba(99, 102, 241, 0.4) 56%, transparent 78%)',
    preset: 'perspective-left',
    kenBurnsScale: [1.08, 1.02],
    kenBurnsX: ['-0.6%', '0.6%'],
  },
  {
    id: 'image-08',
    number: '08',
    chapter: 'Chapter 08',
    title: 'Scale',
    alt: 'Aerial twilight view above clouds overlooking a futuristic skyline beneath violet aurora light rays',
    src: image08,
    glow: 'radial-gradient(circle, rgba(139, 92, 246, 0.68) 0%, rgba(45, 212, 191, 0.26) 56%, transparent 78%)',
    preset: 'horizon-tilt',
    kenBurnsScale: [1.02, 1.09],
    kenBurnsX: ['0.6%', '-0.6%'],
  },
  {
    id: 'image-09',
    number: '09',
    chapter: 'Chapter 09',
    title: 'Precision',
    alt: 'Extreme close-up of a sculptural matte-black optical lens and sapphire prisms reflecting purple light',
    src: image09,
    glow: 'radial-gradient(circle, rgba(96, 165, 250, 0.58) 0%, rgba(168, 85, 247, 0.42) 55%, transparent 78%)',
    preset: 'dolly-zoom',
    kenBurnsScale: [1.09, 1.02],
    kenBurnsX: ['-0.4%', '0.7%'],
  },
  {
    id: 'image-10',
    number: '10',
    chapter: 'Chapter 10',
    title: 'Connection',
    alt: 'Translucent crystal globe encircled by golden-violet and cyan light arcs against deep space',
    src: image10,
    glow: 'radial-gradient(circle, rgba(56, 189, 248, 0.56) 0%, rgba(147, 51, 234, 0.4) 56%, transparent 78%)',
    preset: 'perspective-right',
    kenBurnsScale: [1.02, 1.09],
    kenBurnsX: ['0.5%', '-0.5%'],
  },
  {
    id: 'image-11',
    number: '11',
    chapter: 'Chapter 11',
    title: 'Celebration',
    alt: 'Minimalist stage inside a dark cathedral gallery filled with floating amethyst and champagne-gold orbs',
    src: image11,
    glow: 'radial-gradient(circle, rgba(251, 191, 36, 0.42) 0%, rgba(192, 66, 255, 0.5) 56%, transparent 78%)',
    preset: 'diagonal-glide',
    kenBurnsScale: [1.03, 1.09],
    kenBurnsX: ['-0.5%', '0.5%'],
  },
  {
    id: 'image-12',
    number: '12',
    chapter: 'Chapter 12',
    title: 'Into 2027',
    alt: 'Monumental dark portal archway standing on a mirror lake opening toward a luminous violet horizon',
    src: image12,
    glow: 'radial-gradient(circle, rgba(216, 180, 254, 0.72) 0%, rgba(124, 58, 237, 0.48) 54%, transparent 78%)',
    preset: 'portal-bloom',
    kenBurnsScale: [1.02, 1.12],
    kenBurnsX: ['0%', '0%'],
  },
  {
    id: 'image-13',
    number: '13',
    chapter: 'Chapter 13',
    title: 'Community',
    alt: 'Zuntra team members at DevFest 2026 Chennai',
    src: image13,
    glow: 'radial-gradient(circle, rgba(192, 66, 255, 0.72) 0%, rgba(109, 40, 217, 0.35) 55%, transparent 78%)',
    preset: 'dolly-zoom',
    kenBurnsScale: [1.02, 1.09],
    kenBurnsX: ['-0.5%', '0.5%'],
  },
  {
    id: 'image-14',
    number: '14',
    chapter: 'Chapter 14',
    title: 'Recognition',
    alt: 'Zuntra team receiving memento on stage',
    src: image14,
    glow: 'radial-gradient(circle, rgba(91, 231, 255, 0.56) 0%, rgba(124, 58, 237, 0.38) 55%, transparent 78%)',
    preset: 'perspective-left',
    kenBurnsScale: [1.08, 1.02],
    kenBurnsX: ['0.6%', '-0.4%'],
  },
  {
    id: 'image-15',
    number: '15',
    chapter: 'Chapter 15',
    title: 'Milestones',
    alt: 'Award and recognition moment at campus event',
    src: image15,
    glow: 'radial-gradient(circle, rgba(245, 158, 11, 0.44) 0%, rgba(139, 92, 246, 0.42) 56%, transparent 78%)',
    preset: 'diagonal-glide',
    kenBurnsScale: [1.03, 1.09],
    kenBurnsX: ['-0.7%', '0.4%'],
  },
  {
    id: 'image-16',
    number: '16',
    chapter: 'Chapter 16',
    title: 'Togetherness',
    alt: 'Zuntra team members smiling together outdoors',
    src: image16,
    glow: 'radial-gradient(circle, rgba(168, 85, 247, 0.72) 0%, rgba(56, 189, 248, 0.34) 55%, transparent 78%)',
    preset: 'perspective-right',
    kenBurnsScale: [1.02, 1.1],
    kenBurnsX: ['0.5%', '-0.6%'],
  },
  {
    id: 'image-17',
    number: '17',
    chapter: 'Chapter 17',
    title: 'Outing',
    alt: 'Zuntra team gathered on a scenic lakeside wooden deck',
    src: image17,
    glow: 'radial-gradient(circle, rgba(124, 58, 237, 0.74) 0%, rgba(192, 132, 252, 0.28) 58%, transparent 78%)',
    preset: 'horizon-tilt',
    kenBurnsScale: [1.07, 1.01],
    kenBurnsX: ['-0.5%', '0.5%'],
  },
  {
    id: 'image-18',
    number: '18',
    chapter: 'Chapter 18',
    title: 'Memories',
    alt: 'Zuntra team group portrait by the lake',
    src: image18,
    glow: 'radial-gradient(circle, rgba(232, 121, 249, 0.58) 0%, rgba(59, 130, 246, 0.38) 54%, transparent 78%)',
    preset: 'portal-bloom',
    kenBurnsScale: [1.02, 1.1],
    kenBurnsX: ['0%', '0.5%'],
  },
];
