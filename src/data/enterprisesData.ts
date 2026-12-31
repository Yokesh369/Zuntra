import type { ProductItem } from './productsData';
import cubeforgeLogo from '../assets/images/logos/cubeforge-labs.jpeg';
import entwyLogo from '../assets/images/logos/entwy.jpeg';
import razzleLogo from '../assets/images/logos/razzle.jpeg';
import workziLogo from '../assets/images/logos/workzi.jpeg';
import talvivoLogo from '../assets/images/logos/talvivo.jpeg';

/**
 * Editable enterprise catalog displayed in the exact required order.
 * Update `description`, `image`, `imageAlt`, and `learnMoreUrl` as assets are finalized.
 */
export const ENTERPRISES_DATA: ProductItem[] = [
  {
    id: 'talvivo',
    index: '01',
    name: 'TalVivo',
    description:
      'Smarter Hiring Starts Here. Screen, assess and interview candidates with AI-powered recruitment tools.',
    image: talvivoLogo,
    imageAlt: 'TalVivo logo',
    learnMoreUrl: 'https://www.talvivo.io/',
  },
  {
    id: 'workzi',
    index: '02',
    name: 'Workzi',
    description:
      'Your Team and Projects, in Sync. Manage teams, track attendance and organise projects in one app.',
    image: workziLogo,
    imageAlt: 'Workzi logo',
    learnMoreUrl: 'https://www.workzi.app/',
  },
  {
    id: 'cubeforgelabs',
    index: '03',
    name: 'CubeForgeLabs',
    description:
      'Create More. Create Smarter. Create social posts, videos and digital content in one place.',
    image: cubeforgeLogo,
    imageAlt: 'CubeForgeLabs logo',
    learnMoreUrl: 'https://cubeforge.app/',
  },
  {
    id: 'razzle',
    index: '04',
    name: 'Razzle',
    description:
      'Your Identity. One Tap Away. Create digital business cards and instantly share your professional details.',
    image: razzleLogo,
    imageAlt: 'Razzle logo',
    learnMoreUrl: '#',
  },
  {
    id: 'entwy',
    index: '05',
    name: 'Entwy',
    description:
      'Apps and AI, Built Around Your Business. Design and build business applications and AI-powered digital solutions.',
    image: entwyLogo,
    imageAlt: 'Entwy logo',
    learnMoreUrl: '#',
  },
];
