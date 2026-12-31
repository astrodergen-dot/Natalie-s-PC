import { buildR2Url } from './cloudflareVideos';

export type PoliceDivisionId = 'missing-persons' | 'arrest-records' | 'death-records';

export interface ArrestRecord {
  /** Unique record number, e.g. "RD-2121-0421-001" */
  id: string;
  fullName: string;
  /** ISO date string (YYYY-MM-DD) for filtering & sorting */
  dateOfBirth: string;
  dateOfBirthDisplay: string;
  /** ISO date string (YYYY-MM-DD) for filtering & sorting */
  dateOfArrest: string;
  dateOfArrestDisplay: string;
  location: string;
  department: string;
  /** Local asset path (wrapped with assetUrl when rendered) */
  image: string;
  charges: string[];
  incident: string;
  status: string;
  additionalInformation: string;
  classification: string;
  /** Optional formal withholding notice shown in the detailed document view */
  withheldNotice?: string;
  /** ISO date string (YYYY-MM-DD) */
  lastUpdated: string;
  lastUpdatedDisplay: string;
}

export const POLICE_PORTAL_URL = 'https://www.unioncity.gov/public-records';
export const POLICE_PORTAL_DISPLAY_URL = 'www.unioncity.gov/public-records';

export const POLICE_PORTAL_INFO = {
  departmentName: 'UNION CITY POLICE DEPARTMENT',
  divisionName: 'Public Records & Missing Persons Division',
  description:
    'Providing public access to official records, public safety notices, and missing persons information.',
  footerDepartment: 'Union City Police Department — Public Records Division',
  footerRecordTag: 'Publicly Released Record | RD-2121',
  unavailableNotice: 'Records in this division are currently unavailable.',
};

/**
 * Centralized arrest records dataset.
 * Add future arrest records here with the same structure and image paths.
 */
export const arrestRecords: ArrestRecord[] = [
  {
    id: 'RD-2121-0421-001',
    fullName: 'Josiah Dejo Pen',
    dateOfBirth: '2098-10-30',
    dateOfBirthDisplay: 'October 30th, 2098',
    dateOfArrest: '2121-04-21',
    dateOfArrestDisplay: 'April 21st, 2121',
    location: 'Riverdale University',
    department: 'Union City Police Department',
    image: '/assets/aistudio/d3_7dbd4fd9.PNG',
    charges: [
      'Arson',
      'Involuntary Manslaughter',
      'Reckless Endangerment',
      'Destruction of Property',
      'Conspiracy to Commit Arson',
    ],
    incident: 'Riverdale University Fire',
    status: 'Pending Investigation',
    additionalInformation:
      'The suspect was taken into custody in connection with the fire at Riverdale University. Investigators are examining the circumstances surrounding the incident, including the resulting fatalities and extensive property damage.',
    classification: 'Public',
    lastUpdated: '2121-04-22',
    lastUpdatedDisplay: 'April 22nd, 2121',
  },
  {
    id: 'RD-2121-0421-002',
    fullName: 'Hector Klempke Williams',
    dateOfBirth: '2096-08-28',
    dateOfBirthDisplay: 'August 28th, 2096',
    dateOfArrest: '2121-04-21',
    dateOfArrestDisplay: 'April 21st, 2121',
    location: 'Riverdale University',
    department: 'Union City Police Department',
    image: '/assets/aistudio/d1_301a7259.PNG',
    charges: [
      'Arson',
      'Involuntary Manslaughter',
      'Reckless Endangerment',
      'Destruction of Property',
      'Conspiracy to Commit Arson',
      'Rape / Sexual Assault',
    ],
    incident: 'Riverdale University Fire',
    status: 'Pending Investigation',
    additionalInformation:
      'The suspect was arrested in connection with the Riverdale University incident. In addition to the charges relating to the university fire, a separate sexual-offense allegation was included in the investigation. Further details remain withheld pending legal proceedings.',
    classification: 'Public — Certain Details Withheld',
    withheldNotice:
      'Certain information has been withheld from public release pending legal proceedings.',
    lastUpdated: '2121-04-22',
    lastUpdatedDisplay: 'April 22nd, 2121',
  },
  {
    id: 'RD-2121-0421-003',
    fullName: 'Nim Marcoon Kerdle',
    dateOfBirth: '2098-02-01',
    dateOfBirthDisplay: 'February 1st, 2098',
    dateOfArrest: '2121-04-21',
    dateOfArrestDisplay: 'April 21st, 2121',
    location: 'Riverdale University',
    department: 'Union City Police Department',
    image: '/assets/aistudio/d2_9394fdac.PNG',
    charges: [
      'Arson',
      'Involuntary Manslaughter',
      'Reckless Endangerment',
      'Destruction of Property',
      'Conspiracy to Commit Arson',
    ],
    incident: 'Riverdale University Fire',
    status: 'Pending Investigation',
    additionalInformation:
      "The suspect was taken into custody following the Riverdale University fire. Authorities are investigating the suspect's alleged involvement in the incident and the events surrounding the resulting casualties.",
    classification: 'Public',
    lastUpdated: '2121-04-22',
    lastUpdatedDisplay: 'April 22nd, 2121',
  },
];

/** Placeholder collections reserved for future divisions. */
export const missingPersonsRecords: Record<string, never>[] = [];
export const deathRecords: Record<string, never>[] = [];

export const SERAPHIMS_FIRE_AUDIO_URL = buildR2Url('SeraphimsFire.MP3');
export const DARK_AUDIO_URL = buildR2Url('Dark.mp3');
export const FALLEN_VIDEO_URL = buildR2Url('fallen.mp4');
export const KIERAN_DEATH_RECORD_GIF_PATH = '/assets/aistudio/Kieransuffers_afc30e6d.gif';

export const KIERAN_DEATH_RECORD = {
  id: 'Tfeulzk',
  fullName: 'Kieran Krane',
  dateOfDeath: 'April 22nd, 2121',
  locationOfDeath: 'Union City Hospital',
  dateConfirmed: 'April 22nd, 2121',
  confirmingAuthority: 'Union City Hospital / Municipal Police Department',
  reportedCauseOfDeath:
    'Fatal injuries sustained during a fire-related incident. The victim was admitted to Union City Hospital with extensive burn injuries and was subsequently pronounced deceased.',
  caseStatus: 'Closed',
  additionalInformation: [
    'Kieran Krane was a student affiliated with Riverdale university and a member of the Krane family.',
    'At the time of his death, Krane was believed to have been present during the university fire incident of April 22nd, 2121.',
    'Hospital records confirm that he was transported to Union City Hospital following the incident. Despite medical intervention, he did not survive his injuries.',
    'Further details regarding the circumstances surrounding his involvement in the incident have not been released to the public.',
  ],
  associatedInformation: [
    { label: 'Known Affiliations', value: 'Krane Family' },
    { label: 'Occupation', value: 'University Student' },
    { label: 'Next of Kin', value: '[NOT PUBLICLY DISCLOSED]' },
    { label: 'Related Incident', value: 'University Fire — April 22nd, 2121' },
    { label: 'Public Record Classification', value: 'Public' },
    { label: 'Last Updated', value: 'April 29th, 2121' },
  ],
  notice:
    'This record contains information released for public documentation purposes. Additional case materials may be subject to investigative restrictions.',
  image: KIERAN_DEATH_RECORD_GIF_PATH,
} as const;
