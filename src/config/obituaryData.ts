export interface ObituarySegment {
  text: string;
  bold?: boolean;
}

export type ObituaryParagraph = ObituarySegment[];

export interface GuestbookEntry {
  id: string;
  author: string;
  date: string;
  message: string;
}

export const OBITUARY_URL = 'https://memorials.university.edu/in-memoriam/jeb-whistleflare';
export const OBITUARY_PORTRAIT_URL = '/assets/aistudio/Jeb_new_color_0307b349.png';

export const OBITUARY_HEADER = {
  institutionLabel: 'University Memorials',
  title: 'In Loving Memory of Jeb Whistleflare',
  dates: 'August 18th, 2100 – April 22nd, 2121',
};

export const OBITUARY_PARAGRAPHS: ObituaryParagraph[] = [
  [
    { text: 'Today', bold: true },
    { text: ', we announce with profound sadness the passing of ' },
    { text: 'Jeb Whistleflare', bold: true },
    {
      text: ', a beloved student, gifted musician, cherished friend, and an irreplaceable part of our university community.',
    },
  ],
  [
    { text: 'He', bold: true },
    { text: ' was a gentle soul whose warmth could brighten even the darkest of days.' },
  ],
  [
    { text: 'Everyone', bold: true },
    {
      text: ' who knew Jeb remembers his generosity, compassion, and remarkable ability to bring people together.',
    },
  ],
  [
    { text: 'Very', bold: true },
    {
      text: ' few people possessed such a natural gift for making others feel welcome, appreciated, and understood.',
    },
  ],
  [
    { text: 'Of', bold: true },
    {
      text: ' all the things Jeb accomplished throughout his life, music remained his greatest passion.',
    },
  ],
  [
    { text: 'In', bold: true },
    {
      text: ' music, Jeb found a way to express himself, connect with others, and make the world around him a little more beautiful.',
    },
  ],
  [
    { text: 'Despite', bold: true },
    {
      text: ' having been orphaned at a young age, he never allowed his difficult beginnings to define his future.',
    },
  ],
  [
    { text: 'Before', bold: true },
    {
      text: ' long, his extraordinary musical abilities caught the attention of those who recognized something special in him.',
    },
  ],
  [
    { text: 'Opportunity', bold: true },
    {
      text: ' came when he needed it most, offering him the chance to receive an education and pursue the art he had always loved.',
    },
  ],
  [
    { text: 'Under', bold: true },
    {
      text: ' the guidance of those who believed in him, Jeb was given the chance to nurture his talents and discover his full potential.',
    },
  ],
  [
    { text: 'Never', bold: true },
    {
      text: ' one to take such an opportunity for granted, he dedicated himself wholeheartedly to his craft.',
    },
  ],
  [
    { text: 'During', bold: true },
    {
      text: ' his time at the university, he blossomed into an extraordinary musician whose performances touched countless lives.',
    },
  ],
  [
    { text: 'Above', bold: true },
    {
      text: " all, Jeb's journey stands as a testament to perseverance and the importance of believing in others.",
    },
  ],
  [
    { text: 'Remembering', bold: true },
    {
      text: ' him means remembering not only the musician, but the kind and generous person behind the music.',
    },
  ],
  [
    { text: 'Even', bold: true },
    {
      text: ' in the face of hardship, he never lost the warmth and sincerity that made him so special.',
    },
  ],
  [
    { text: 'No', bold: true },
    {
      text: ' words can truly express how deeply his absence will be felt by everyone fortunate enough to have known him.',
    },
  ],
  [
    { text: 'Every', bold: true },
    { text: ' person whose life he touched carries a memory worth cherishing.' },
  ],
  [
    { text: 'Each', bold: true },
    {
      text: ' of those memories serves as a reminder of the joy and kindness he brought into the world.',
    },
  ],
  [
    { text: 'Very', bold: true },
    { text: ' few lives leave behind such a lasting impression on an entire community.' },
  ],
  [
    { text: 'In', bold: true },
    {
      text: ' the years to come, may his music continue to inspire those who hear it and encourage them to follow their own dreams.',
    },
  ],
  [
    { text: 'Through', bold: true },
    {
      text: ' his story, we are reminded that greatness can come from the most unexpected places, and that sometimes, all someone needs is a chance.',
    },
  ],
  [
    { text: 'As', bold: true },
    {
      text: ' we say goodbye, we hope his memory will encourage us to show others the same compassion he showed throughout his life.',
    },
  ],
  [
    { text: 'But', bold: true },
    { text: ' though he may have left the stage, his music will never truly end.' },
  ],
  [
    { text: 'Let', bold: true },
    {
      text: ' us carry his kindness forward and never forget the remarkable young man who gave so much to those around him.',
    },
  ],
  [
    { text: 'Eventually', bold: true },
    {
      text: ', the songs may fade, but the memories of Jeb Whistleflare will remain with us.',
    },
  ],
];

export const OBITUARY_CLOSING = {
  leadBold: 'Rest peacefully, Jeb Whistleflare.',
  epitaph: 'You may have left the stage, but your music will never truly end.',
};

export const OBITUARY_GUESTBOOK_ENTRIES: GuestbookEntry[] = [
  {
    id: 'gb-1',
    author: 'Maya Ellison',
    date: 'April 23rd, 2121',
    message:
      "I still can't believe you're gone, Jeb. Campus feels so much quieter without you. I'll never forget how you used to play music outside the library. You always managed to make even the worst days better. Rest easy. ❤️",
  },
  {
    id: 'gb-2',
    author: 'Andy Rivers',
    date: 'April 23rd, 2121',
    message:
      "One of the kindest people I've ever met. He helped me through my first semester when I barely knew anyone. I hope wherever he is, there's a piano waiting for him.",
  },
  {
    id: 'gb-3',
    author: 'Lena Voss',
    date: 'April 24th, 2121',
    message:
      "Jeb was the reason I finally had the courage to join the music club. He never made anyone feel like they weren't good enough. Thank you for everything.",
  },
  {
    id: 'gb-4',
    author: 'Professor Eleanor Hayes',
    date: 'April 24th, 2121',
    message:
      'It was a privilege to have known and taught Jeb. His dedication to music was extraordinary, and his kindness toward his fellow students was equally remarkable. He will be deeply missed.',
  },
  {
    id: 'gb-5',
    author: 'Crys Jones',
    date: 'April 25th, 2121',
    message:
      "Does anyone have a recording of his performance from the winter recital? I've been looking everywhere. I wish I'd appreciated those moments more while we still had them.",
  },
  {
    id: 'gb-6',
    author: 'Natalie Velez',
    date: 'April 25th, 2121',
    message:
      "I remember him staying behind after rehearsals to help everyone pack up. He never wanted anyone to feel left out. That's the sort of person he was.",
  },
  {
    id: 'gb-7',
    author: 'Montes',
    date: 'April 26th, 2121',
    message:
      'Some people leave behind more than memories. Some leave behind things that should never have been found.',
  },
  {
    id: 'gb-8',
    author: 'Heather Masters',
    date: 'April 26th, 2121',
    message:
      "I didn't know Jeb very well, but I remember hearing him play once. It was beautiful. My condolences to everyone who knew him personally.",
  },
  {
    id: 'gb-9',
    author: 'Anonymous',
    date: 'April 27th, 2121',
    message:
      'The university has been very quiet about what happened that night. I hope someone eventually tells the whole story.',
  },
  {
    id: 'gb-10',
    author: 'Kieran Krane',
    date: 'April 28th, 2121',
    message:
      'Rest in peace, Jeb. You deserved so much more time. I hope your music continues to reach people for years to come.',
  },
  {
    id: 'gb-11',
    author: 'Anonymous',
    date: 'April 29th, 2121',
    message: "He wasn't supposed to be there.",
  },
];
