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
    photo: undefined,
    photoAlt: 'Portrait placeholder for Vignesh S',
  },
  {
    id: 'member-02',
    number: '02',
    name: 'Dhayananthan SI',
    designation: 'Software Developer',
    photo: undefined,
    photoAlt: 'Portrait placeholder for Dhayananthan SI',
  },
  {
    id: 'member-03',
    number: '03',
    name: 'Kumudapriya V',
    designation: 'Executive HR and Finance Manager',
    photo: undefined,
    photoAlt: 'Portrait placeholder for Kumudapriya V',
  },
  {
    id: 'member-04',
    number: '04',
    name: 'Sirisha',
    designation: 'Executive Marketing Manager',
    photo: undefined,
    photoAlt: 'Portrait placeholder for Sirisha',
  },
  {
    id: 'member-05',
    number: '05',
    name: 'Janarthvasan T',
    designation: 'AI Systems Architect & Developer',
    photo: undefined,
    photoAlt: 'Portrait placeholder for Janarthvasan T',
  },
  {
    id: 'member-06',
    number: '06',
    name: 'Praneeth',
    designation: 'Forward Deployed Engineer',
    photo: undefined,
    photoAlt: 'Portrait placeholder for Praneeth',
  },
  {
    id: 'member-07',
    number: '07',
    name: 'Lokesh S',
    designation: 'UI/UX Designer',
    photo: undefined,
    photoAlt: 'Portrait placeholder for Lokesh S',
  },
];
