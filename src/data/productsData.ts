import huzzlerLogo from '../assets/images/logos/huzzler.jpg';
import z01Logo from '../assets/images/logos/z01.jpeg';
import rentitLogo from '../assets/images/logos/rentit.jpeg';
import clipLogo from '../assets/images/logos/clip.jpeg';
import mungoLogo from '../assets/images/logos/mungo.jpeg';
import zucaLogo from '../assets/images/logos/zuca.jpeg';
import bidliLogo from '../assets/images/logos/bidli.jpeg';

export interface ProductItem {
  /** Stable unique ID */
  id: string;
  /** Display order label (01 - 08) */
  index: string;
  /** Product name (exact requested order) */
  name: string;
  /**
   * Temporary placeholder introduction.
   * Replace this text with each product's final description when ready.
   */
  description: string;
  /**
   * Optional product image path/URL or static import.
   * Leave empty (`undefined`) to display the minimal placeholder visual.
   */
  image?: string;
  /** Accessible alt text for the product image */
  imageAlt?: string;
  /** Destination URL for the "Learn More" link */
  learnMoreUrl: string;
}

/**
 * Editable product catalog displayed in the exact required order.
 * Update `description`, `image`, `imageAlt`, and `learnMoreUrl` as assets are finalized.
 */
export const PRODUCTS_DATA: ProductItem[] = [
  {
    id: 'huzzler',
    index: '01',
    name: 'Huzzler',
    description:
      'Where Businesses Find Talent and Talent Finds Work. Connects businesses with skilled freelancers and helps talent find meaningful work.',
    image: huzzlerLogo,
    imageAlt: 'Huzzler logo',
    learnMoreUrl: 'https://www.huzzler.io/',
  },
  {
    id: 'mungo',
    index: '02',
    name: 'Mungo',
    description:
      'Better Care for Every Paw. Book grooming, walking, boarding and veterinary care for your pet.',
    image: mungoLogo,
    imageAlt: 'Mungo logo',
    learnMoreUrl: 'https://www.mungo.app/',
  },
  {
    id: 'clip',
    index: '03',
    name: 'Clip',
    description:
      'Meet Real People Who Share Your Interests. Meet people who share your interests and explore genuine connections.',
    image: clipLogo,
    imageAlt: 'Clip logo',
    learnMoreUrl: 'https://www.wiviy.com/',
  },
  {
    id: 'zuca',
    index: '04',
    name: 'Zuca',
    description:
      'Beauty Services, Delivered to Your Doorstep. Book certified beauty professionals for convenient salon services at home.',
    image: zucaLogo,
    imageAlt: 'Zuca logo',
    learnMoreUrl: 'https://www.zucabooking.com/',
  },
  {
    id: 'z01-crew',
    index: '05',
    name: 'Z01 Crew',
    description:
      'Your Shoot. Your Studio. Your Crew. Find studios, production equipment and creative crew for your next shoot.',
    image: z01Logo,
    imageAlt: 'Z01 Crew logo',
    learnMoreUrl: 'https://z01crew.com/',
  },
  {
    id: 'rentit',
    index: '06',
    name: 'RentIt',
    description:
      'Find Your Space. Make It Yours. Discover PGs, flats, houses and commercial spaces for rent across Tamil Nadu.',
    image: rentitLogo,
    imageAlt: 'RentIt logo',
    learnMoreUrl: 'https://myrentitapp.com/',
  },
  {
    id: 'bidli',
    index: '07',
    name: 'Bidli',
    description:
      'Buy. Bid. Connect. Discover Your Next Great Find. Buy, bid and sell pre-loved products within your community.',
    image: bidliLogo,
    imageAlt: 'Bidli logo',
    learnMoreUrl: 'https://www.bidli.in/',
  },
];
