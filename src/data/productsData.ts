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
    image: undefined,
    imageAlt: 'Huzzler preview image',
    learnMoreUrl: '#',
  },
  {
    id: 'z01-crew',
    index: '02',
    name: 'Z01 Crew',
    description:
      'Your Shoot. Your Studio. Your Crew. Find studios, production equipment and creative crew for your next shoot.',
    image: undefined,
    imageAlt: 'Z01 Crew preview image',
    learnMoreUrl: '#',
  },
  {
    id: 'rentit',
    index: '03',
    name: 'RentIt',
    description:
      'Find Your Space. Make It Yours. Discover PGs, flats, houses and commercial spaces for rent across Tamil Nadu.',
    image: undefined,
    imageAlt: 'RentIt preview image',
    learnMoreUrl: '#',
  },
  {
    id: 'wiviy',
    index: '04',
    name: 'Wiviy',
    description:
      'Meet Real People Who Share Your Interests. Meet people who share your interests and explore genuine connections.',
    image: undefined,
    imageAlt: 'Wiviy preview image',
    learnMoreUrl: '#',
  },
  {
    id: 'mungo',
    index: '05',
    name: 'Mungo',
    description:
      'Better Care for Every Paw. Book grooming, walking, boarding and veterinary care for your pet.',
    image: undefined,
    imageAlt: 'Mungo preview image',
    learnMoreUrl: '#',
  },
  {
    id: 'zuca',
    index: '06',
    name: 'Zuca',
    description:
      'Beauty Services, Delivered to Your Doorstep. Book certified beauty professionals for convenient salon services at home.',
    image: undefined,
    imageAlt: 'Zuca preview image',
    learnMoreUrl: '#',
  },
  {
    id: 'bidli',
    index: '07',
    name: 'Bidli',
    description:
      'Buy. Bid. Connect. Discover Your Next Great Find. Buy, bid and sell pre-loved products within your community.',
    image: undefined,
    imageAlt: 'Bidli preview image',
    learnMoreUrl: '#',
  },
];
