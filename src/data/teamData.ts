import kumudapriyaImg from '../assets/images/team/kumudapriya.jpg';
import praneethImg from '../assets/images/team/praneeth.jpg';
import vigneshImg from '../assets/images/team/vignesh.jpg';
import dhayaImg from '../assets/images/team/dhaya.jpg';
import lokeshImg from '../assets/images/team/lokesh.jpg';
import sirishaImg from '../assets/images/team/sirisha.jpg';
import janarthvasanImg from '../assets/images/team/janarthvasan.jpg';

export interface TeamMember {
  id: string;
  /** Display index (01 - 10) */
  number: string;
  /** Editable person's name */
  name: string;
  /** Editable job designation */
  designation: string;
  /** Optional editable short bio / introduction */
  bio?: string;
  /**
   * Optional portrait photograph URL or static import.
   * Leave `undefined` to display a clean monochrome temporary portrait placeholder.
   */
  photo?: string;
  photoAlt: string;
}

/**
 * Editable team roster (exactly 10 members arranged along the semicircular arc).
 * Replace placeholder names, designations, bios, and portrait images when ready.
 */
export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'member-01',
    number: '01',
    name: 'Vignesh S',
    designation: 'Software Developer',
    photo: vigneshImg,
    photoAlt: 'Vignesh S',
  },
  {
    id: 'member-02',
    number: '02',
    name: 'Dhayananthan SI',
    designation: 'Software Developer',
    photo: dhayaImg,
    photoAlt: 'Dhayananthan SI',
  },
  {
    id: 'member-03',
    number: '03',
    name: 'Kumudapriya V',
    designation: 'Executive HR and Finance Manager',
    photo: kumudapriyaImg,
    photoAlt: 'Kumudapriya V',
  },
  {
    id: 'member-04',
    number: '04',
    name: 'Sirisha',
    designation: 'Executive Marketing Manager',
    photo: sirishaImg,
    photoAlt: 'Sirisha',
  },
  {
    id: 'member-05',
    number: '05',
    name: 'Janarthvasan T',
    designation: 'AI Systems Architect & Developer',
    photo: janarthvasanImg,
    photoAlt: 'Janarthvasan T',
  },
  {
    id: 'member-06',
    number: '06',
    name: 'Praneeth',
    designation: 'Forward Deployed Engineer',
    photo: praneethImg,
    photoAlt: 'Praneeth',
  },
  {
    id: 'member-07',
    number: '07',
    name: 'Lokesh S',
    designation: 'UI/UX Designer',
    photo: lokeshImg,
    photoAlt: 'Lokesh S',
  },
];
