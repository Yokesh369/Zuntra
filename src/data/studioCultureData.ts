import workspaceImg from '../assets/images/diary/company-workspace.webp';
import collaborationImg from '../assets/images/diary/team-collaboration.jpg';
import productDevImg from '../assets/images/diary/innovation-in-action.jpg';
import teamActivitiesImg from '../assets/images/diary/product-build.jpg';
import creativeWorkspaceImg from '../assets/images/diary/creative-studio.jpg';
import behindTheScenesImg from '../assets/images/diary/behind-the-scenes.jpg';
import designPac3Img from '../assets/images/events/design-pac-3.jpg';
import marketingNexus2Img from '../assets/images/events/marketing-nexus-2.jpg';
import cognition26Img from '../assets/images/events/cognition-26.jpg';
import leadingAiAgeImg from '../assets/images/events/leading-ai-age.jpg';
import sheBuildsChennaiImg from '../assets/images/events/she-builds-chennai.jpg';
import blazeATrail4Img from '../assets/images/events/blaze-a-trail-4.jpg';

export interface BookSpreadItem {
  id: string;
  number: string;
  category: string;
  heading: string;
  description: string;
  supporting: string;
  image: string;
  imageAlt: string;
}

/**
 * Editable data array for all 11 Studio & Culture open-book spreads.
 * Replace any text or image file inside `src/assets/images/` to update a spread.
 */
export const STUDIO_SPREADS: BookSpreadItem[] = [
  {
    id: 'workspace',
    number: '01',
    category: 'COMPANY WORKSPACE',
    heading: 'The Zuntra Workspace',
    description:
      'A space where ideas take shape, creativity flows and innovation begins.',
    supporting: 'Light, architecture & clarity for focused work.',
    image: workspaceImg,
    imageAlt: 'Bright modern Zuntra creative studio workspace with natural sunlight and oak desks',
  },
  {
    id: 'collaboration',
    number: '02',
    category: 'TEAM COLLABORATION',
    heading: 'Better Together',
    description:
      'Different minds, shared ambitions and collaborative thinking driving meaningful innovation.',
    supporting: 'Shared perspective turns ideas into momentum.',
    image: collaborationImg,
    imageAlt: 'Diverse creative team collaborating around a minimalist light-wood conference table',
  },
  {
    id: 'innovation-in-action',
    number: '03',
    category: 'INNOVATION IN ACTION',
    heading: 'Turning Vision Into Reality',
    description:
      'Transformed ambitious ideas into practical digital solutions through creativity, technology and continuous innovation.',
    supporting: 'Curiosity, iteration & disciplined craft.',
    image: productDevImg,
    imageAlt: 'Product design and engineering team reviewing digital interfaces on studio displays',
  },
  {
    id: 'product-build',
    number: '04',
    category: 'PRODUCT BUILD',
    heading: 'From Ideas to Innovation',
    description:
      'Behind every product lies creative thinking, collaboration and continuous development.',
    supporting: 'Crafted from first sketch to production.',
    image: teamActivitiesImg,
    imageAlt: 'Colleagues collaborating on product development in the studio',
  },
  {
    id: 'creative-studio',
    number: '05',
    category: 'CREATIVE STUDIO',
    heading: 'Where Ideas Come Alive',
    description:
      'A creative environment built for brainstorming, experimentation and bringing fresh perspectives to life.',
    supporting: 'Designed to invite fresh perspectives.',
    image: creativeWorkspaceImg,
    imageAlt: 'Minimalist creative studio corner with mood board studies and sculptural lighting',
  },
  {
    id: 'behind-the-scenes',
    number: '06',
    category: 'BEHIND THE SCENES',
    heading: 'The Moments Between Milestones',
    description:
      'The teamwork, celebrations, everyday experiences and little moments that made 2026 memorable.',
    supporting: 'Where real breakthroughs quietly take shape.',
    image: behindTheScenesImg,
    imageAlt: 'Creators reviewing printed layout proofs and prototypes in golden-hour studio light',
  },
  {
    id: 'design-pac-3',
    number: '07',
    category: 'EVENT 01 · DESIGN PAC 3.0',
    heading: 'Design. Create. Challenge.',
    description:
      'A UI/UX design competition that brought creative minds together to explore ideas, challenge conventions and showcase their design thinking.',
    supporting: 'Events & Community · 2026',
    image: designPac3Img,
    imageAlt: 'Designers working through concepts during Design Pac 3.0',
  },
  {
    id: 'marketing-nexus-2',
    number: '08',
    category: 'EVENT 02 · MARKETING NEXUS 2.0',
    heading: 'Where Marketing Meets Innovation.',
    description:
      'An industry-focused gathering bringing students and professionals together for conversations on marketing, creativity and the evolving role of AI.',
    supporting: 'Events & Community · 2026',
    image: marketingNexus2Img,
    imageAlt: 'Marketing Nexus 2.0 industry session and discussion',
  },
  {
    id: 'cognition-26',
    number: '09',
    category: 'EVENT 03 · COGNITION 26',
    heading: "Think Beyond. Build What's Next.",
    description:
      'A hackathon encouraging participants to turn innovative ideas into practical solutions through technology, creativity and collaboration.',
    supporting: 'Hackathon · Events & Community · 2026',
    image: cognition26Img,
    imageAlt: 'Teams collaborating during Cognition 26 Hackathon',
  },
  {
    id: 'leading-ai-age',
    number: '10',
    category: 'EVENT 04 · LEADING IN THE AI AGE 2026',
    heading: 'Learn Today. Lead Tomorrow.',
    description:
      "A two-day learning experience exploring artificial intelligence, emerging technologies and the possibilities shaping tomorrow's leaders.",
    supporting: 'Events & Community · 2026',
    image: leadingAiAgeImg,
    imageAlt: 'Leading in the AI Age 2026 community learning gathering',
  },
  {
    id: 'she-builds-chennai',
    number: '11',
    category: 'EVENT 05 · SHE BUILDS CHENNAI × CCCL',
    heading: 'Empowering Ideas. Celebrating Women in Technology.',
    description:
      'A collaborative technology initiative bringing participants together to code, innovate, solve challenges and showcase their capabilities.',
    supporting: 'Hack Code & Challenge 3.0 · 2026',
    image: sheBuildsChennaiImg,
    imageAlt: 'She Builds Chennai × CCCL Hack Code & Challenge 3.0 celebration',
  },
  {
    id: 'blaze-a-trail',
    number: '12',
    category: 'EVENT 06 · BLAZE A TRAIL 4.0',
    heading: 'Ignite Ideas. Build the Future.',
    description:
      'A platform for emerging innovators to demonstrate creativity, technical skills and problem-solving through collaborative challenges.',
    supporting: 'Events & Community · 2026',
    image: blazeATrail4Img,
    imageAlt: 'Emerging innovators collaborating during Blaze a Trail 4.0',
  },
];
