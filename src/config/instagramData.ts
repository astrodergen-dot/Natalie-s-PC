export interface InstagramUser {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  avatarColor: string;
  initials: string;
  verified?: boolean;
  bio?: string;
  stats?: {
    posts: number;
    followers: string;
    following: number;
  };
}

export interface InstagramReply {
  id: string;
  userId: string;
  text: string;
  timestamp: string;
  likes: number;
}

export interface InstagramComment {
  id: string;
  userId: string;
  text: string;
  timestamp: string;
  likes: number;
  replies?: InstagramReply[];
}

export interface InstagramPost {
  id: string;
  authorId?: string;
  date: string;
  type: 'image' | 'video';
  mediaUrl: string;
  caption: string;
  likes: number;
  comments: InstagramComment[];
  location?: string;
  /** Optional poster image URL for video posts */
  posterUrl?: string;
  /** Optional user IDs tagged in this post */
  taggedUserIds?: string[];
  /** Optional CSS object-position hint for grid thumbnails */
  gridObjectPosition?: 'top' | 'center' | 'bottom';
}

export interface InstagramProfileData {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio: string;
  verified: boolean;
  stats: {
    posts: number;
    followers: string;
    following: number;
  };
  posts: InstagramPost[];
  isPlaceholder?: boolean;
}

export const INSTAGRAM_STORAGE_KEY = 'natalie_velez_instagram_v1';

export const JEB_PROFILE: Omit<InstagramProfileData, 'posts'> = {
  userId: 'jeb',
  username: 'jebby.whistles',
  displayName: 'Jeb Whistleflare',
  avatarUrl: '/assets/aistudio/image__1__15ce2aeb.png',
  bio: 'M21, Raven. Making the world a better place little by little <3',
  verified: true,
  stats: {
    posts: 6,
    followers: '500k',
    following: 1,
  },
};

export const RAMZY_PROFILE: Omit<InstagramProfileData, 'posts'> = {
  userId: 'ramzy',
  username: 'ramrey02',
  displayName: 'Ramzy Rey',
  avatarUrl: '/assets/aistudio/BeachTime_2cc64db2.png',
  bio: 'M22, Ram. Living comfortably. Looking fabulous. 🥂',
  verified: false,
  stats: {
    posts: 8,
    followers: '5,785',
    following: 407,
  },
};

export const CURRENT_IG_USER_ID = 'natalie';

export const INSTAGRAM_USERS: Record<string, InstagramUser> = {
  jeb: {
    id: 'jeb',
    username: 'jebby.whistles',
    displayName: 'Jeb Whistleflare',
    avatarUrl: '/assets/aistudio/image__1__15ce2aeb.png',
    avatarColor: '#334155',
    initials: 'JW',
    verified: true,
    bio: JEB_PROFILE.bio,
    stats: JEB_PROFILE.stats,
  },
  natalie: {
    id: 'natalie',
    username: 'natalie.velez',
    displayName: 'Natalie Velez',
    avatarUrl: '/assets/aistudio/Natalie_dd0a6b26.png',
    avatarColor: '#7c2d12',
    initials: 'NV',
  },
  david: {
    id: 'david',
    username: 'david.k',
    displayName: 'David',
    avatarColor: '#1e293b',
    initials: 'D',
  },
  ramzy: {
    id: 'ramzy',
    username: 'ramrey02',
    displayName: 'Ramzy Rey',
    avatarUrl: '/assets/aistudio/BeachTime_2cc64db2.png',
    avatarColor: '#1d4ed8',
    initials: 'RR',
    bio: RAMZY_PROFILE.bio,
    stats: RAMZY_PROFILE.stats,
  },
  andy: {
    id: 'andy',
    username: 'andyrivers',
    displayName: 'Andy Rivers',
    avatarColor: '#0f766e',
    initials: 'AR',
  },
  crys: {
    id: 'crys',
    username: 'crys.jones',
    displayName: 'Crys Jones',
    avatarColor: '#9333ea',
    initials: 'CJ',
  },
  milo: { id: 'milo', username: 'milo_keys', displayName: 'Milo Park', avatarColor: '#4338ca', initials: 'MP' },
  tessa: { id: 'tessa', username: 'tessa.in.bloom', displayName: 'Tessa Ward', avatarColor: '#be185d', initials: 'TW' },
  kieran: { id: 'kieran', username: 'kieran.mp3', displayName: 'Kieran Hale', avatarColor: '#0369a1', initials: 'KH' },
  sana: { id: 'sana', username: 'sanawrites', displayName: 'Sana Noor', avatarColor: '#b45309', initials: 'SN' },
  leo: { id: 'leo', username: 'leothefox', displayName: 'Leo Vance', avatarColor: '#15803d', initials: 'LV' },
  priya: { id: 'priya', username: 'priya.frames', displayName: 'Priya Mehta', avatarColor: '#c2410c', initials: 'PM' },
  jules: { id: 'jules', username: 'jules_nightowl', displayName: 'Jules', avatarColor: '#475569', initials: 'J' },
  eli: { id: 'eli', username: 'eli.chord', displayName: 'Eli Grant', avatarColor: '#3730a3', initials: 'EG' },
  nina: { id: 'nina', username: 'nina.roasts', displayName: 'Nina Cho', avatarColor: '#0e7490', initials: 'NC' },
  devon: { id: 'devon', username: 'devonb_', displayName: 'Devon Brooks', avatarColor: '#52525b', initials: 'DB' },
  harper: { id: 'harper', username: 'harper.sings', displayName: 'Harper Reed', avatarColor: '#be123c', initials: 'HR' },
  omar: { id: 'omar', username: 'omar.tapes', displayName: 'Omar Farooq', avatarColor: '#4d7c0f', initials: 'OF' },
  chloe: { id: 'chloe', username: 'chloepaints', displayName: 'Chloe Kim', avatarColor: '#7e22ce', initials: 'CK' },
  finn: { id: 'finn', username: 'finn_on_35mm', displayName: 'Finn Mercer', avatarColor: '#0f172a', initials: 'FM' },
  maya: { id: 'maya', username: 'maya.linn', displayName: 'Maya Linn', avatarColor: '#047857', initials: 'ML' },
  tobias: { id: 'tobias', username: 'tobias.r', displayName: 'Tobias', avatarColor: '#9f1239', initials: 'T' },
  zoe: { id: 'zoe', username: 'zoe.vinyl', displayName: 'Zoe Sato', avatarColor: '#1e40af', initials: 'ZS' },
  gabi: { id: 'gabi', username: 'gabiii.m', displayName: 'Gabi Morales', avatarColor: '#a21caf', initials: 'GM' },
  nate: { id: 'nate', username: 'nate.plays', displayName: 'Nate Foster', avatarColor: '#3f6212', initials: 'NF' },
  iris: { id: 'iris', username: 'iriscloud_', displayName: 'Iris Chen', avatarColor: '#0284c7', initials: 'IC' },
  owen: { id: 'owen', username: 'owen.drafts', displayName: 'Owen Bell', avatarColor: '#334155', initials: 'OB' },
  rue: { id: 'rue', username: 'rue.afterhours', displayName: 'Rue', avatarColor: '#6d28d9', initials: 'R' },
  sam: { id: 'sam', username: 'sammy.k', displayName: 'Sammy', avatarColor: '#b91c1c', initials: 'SK' },
  vera: { id: 'vera', username: 'vera.notes', displayName: 'Vera Cole', avatarColor: '#0d9488', initials: 'VC' },
};

/**
 * Format ISO date strings (e.g. "2121-04-17") into readable display format.
 */
export function formatInstagramDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  if (!y || !m || !d || m < 1 || m > 12) return isoDate;
  return `${months[m - 1]} ${d}, ${y}`;
}

export const JEB_POSTS: InstagramPost[] = [
  {
    id: 'jeb-post-001',
    date: '2121-04-17',
    type: 'video',
    mediaUrl: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/Jeb%20Song.mp4',
    posterUrl: '/assets/aistudio/image__1__15ce2aeb.png',
    caption: 'A piano cover of jane!',
    likes: 184210,
    comments: [
      // --- Ordinary early comments right after posting ---
      {
        id: 'c1-01',
        userId: 'milo',
        text: 'The way you softened the bridge around the halfway mark literally gave me chills. Best cover of this song I have ever heard.',
        timestamp: 'Apr 17, 2121',
        likes: 2841,
        replies: [
          {
            id: 'r1-01a',
            userId: 'eli',
            text: 'Right?? That left hand voicing is insane.',
            timestamp: 'Apr 17, 2121',
            likes: 194,
          },
          {
            id: 'r1-01b',
            userId: 'vera',
            text: 'Coming back to this thread months later hurts so bad. He played with his whole heart.',
            timestamp: 'Jul 3, 2121',
            likes: 912,
          },
        ],
      },
      {
        id: 'c1-02',
        userId: 'ramzy',
        text: 'bro really woke up and decided to wreck my entire evening with one piano video. drop the sheet music already',
        timestamp: 'Apr 17, 2121',
        likes: 4120,
        replies: [
          {
            id: 'r1-02a',
            userId: 'crys',
            text: 'you dont even read sheet music ramzy stop lying',
            timestamp: 'Apr 17, 2121',
            likes: 1380,
          },
          {
            id: 'r1-02b',
            userId: 'ramzy',
            text: 'ok fair but i would frame it on my wall',
            timestamp: 'Apr 17, 2121',
            likes: 864,
          },
        ],
      },
      {
        id: 'c1-03',
        userId: 'david',
        text: '❤️',
        timestamp: 'Apr 17, 2121',
        likes: 14902,
      },
      {
        id: 'c1-04',
        userId: 'tessa',
        text: 'jane has always been my comfort song and hearing you play it like this feels like a warm hug.',
        timestamp: 'Apr 17, 2121',
        likes: 1205,
      },
      {
        id: 'c1-05',
        userId: 'kieran',
        text: 'Please put this on streaming! I am tired of screen recording your posts just to listen on the train lol',
        timestamp: 'Apr 17, 2121',
        likes: 2188,
      },
      {
        id: 'c1-06',
        userId: 'crys',
        text: 'oh sure just casually drop the prettiest thing ive heard all year on a random saturday. i hate how talented you are',
        timestamp: 'Apr 17, 2121',
        likes: 3294,
      },
      {
        id: 'c1-07',
        userId: 'sana',
        text: 'I swear I recognize every tiny breath in your playing. Nobody covers songs quite like you, Jeb.',
        timestamp: 'Apr 17, 2121',
        likes: 643,
      },
      {
        id: 'c1-08',
        userId: 'andy',
        text: 'There is something so steady and gentle about how you carry the melody here. Really proud of you, man. Come grab coffee this week when you get a free afternoon.',
        timestamp: 'Apr 17, 2121',
        likes: 2917,
      },
      {
        id: 'c1-09',
        userId: 'priya',
        text: 'The lighting on the keys is unreal too. Instant save.',
        timestamp: 'Apr 17, 2121',
        likes: 318,
      },
      {
        id: 'c1-10',
        userId: 'leo',
        text: 'Listening to this with rain on my window right now. 10/10 vibe.',
        timestamp: 'Apr 18, 2121',
        likes: 412,
      },
      {
        id: 'c1-11',
        userId: 'jules',
        text: 'i have replayed this like eleven times already and im not stopping',
        timestamp: 'Apr 18, 2121',
        likes: 506,
      },
      {
        id: 'c1-12',
        userId: 'nina',
        text: 'Still cannot believe you learned most of this by ear. Unreal talent.',
        timestamp: 'Apr 18, 2121',
        likes: 389,
      },
      {
        id: 'c1-13',
        userId: 'devon',
        text: 'My mom walked past my room while I was watching this and asked who was playing. You officially have a new fan.',
        timestamp: 'Apr 18, 2121',
        likes: 721,
      },
      {
        id: 'c1-14',
        userId: 'harper',
        text: 'Wait can we do a vocal + piano collab on this someday??',
        timestamp: 'Apr 19, 2121',
        likes: 488,
        replies: [
          {
            id: 'r1-14a',
            userId: 'maya',
            text: 'this comment makes my heart ache so much now',
            timestamp: 'Jun 12, 2121',
            likes: 645,
          },
        ],
      },
      {
        id: 'c1-15',
        userId: 'omar',
        text: 'That chord resolution at the end is pure magic. Always makes my day when you upload.',
        timestamp: 'Apr 19, 2121',
        likes: 267,
      },
      {
        id: 'c1-16',
        userId: 'chloe',
        text: 'Literally painting to this on loop tonight. Thank you for sharing your music with us <3',
        timestamp: 'Apr 19, 2121',
        likes: 334,
      },
      {
        id: 'c1-17',
        userId: 'finn',
        text: 'Every single cover gets better than the last. How do you even top this?',
        timestamp: 'Apr 20, 2121',
        likes: 215,
      },
      {
        id: 'c1-18',
        userId: 'zoe',
        text: 'If you ever press a vinyl of these late-night piano sessions I am buying five copies immediately.',
        timestamp: 'Apr 20, 2121',
        likes: 540,
      },
      {
        id: 'c1-19',
        userId: 'nate',
        text: 'Tried playing the intro after watching this and immediately humbled myself lol',
        timestamp: 'Apr 21, 2121',
        likes: 302,
      },
      {
        id: 'c1-20',
        userId: 'gabi',
        text: 'you make the piano sound like it’s whispering. honestly breathtaking.',
        timestamp: 'Apr 21, 2121',
        likes: 478,
      },
      {
        id: 'c1-21',
        userId: 'iris',
        text: 'Found your account last month and binge-watched everything. So glad I caught this one fresh!',
        timestamp: 'Apr 22, 2121',
        likes: 196,
      },
      {
        id: 'c1-22',
        userId: 'owen',
        text: 'Simple, honest, no gimmicks. Just a guy who really cares about music.',
        timestamp: 'Apr 23, 2121',
        likes: 611,
      },
      {
        id: 'c1-23',
        userId: 'tobias',
        text: 'I always notice how happy you look playing even when the song is bittersweet.',
        timestamp: 'Apr 24, 2121',
        likes: 423,
      },
      {
        id: 'c1-24',
        userId: 'rue',
        text: 'Bookmarking this for late nights when everything feels too loud.',
        timestamp: 'Apr 26, 2121',
        likes: 882,
      },
      // --- Slight confusion as time passes ---
      {
        id: 'c1-25',
        userId: 'sam',
        text: 'Hope you are doing okay Jeb! Have not seen you post anything in a couple weeks.',
        timestamp: 'May 11, 2121',
        likes: 1320,
      },
      {
        id: 'c1-26',
        userId: 'kieran',
        text: 'wait why are people commenting weird stuff on other posts? did something happen?',
        timestamp: 'May 18, 2121',
        likes: 1844,
        replies: [
          {
            id: 'r1-26a',
            userId: 'tessa',
            text: 'I really hope it is just a rumor. Nobody has said anything official yet.',
            timestamp: 'May 18, 2121',
            likes: 730,
          },
          {
            id: 'r1-26b',
            userId: 'devon',
            text: 'Someone from his hometown confirmed it earlier today. I feel sick.',
            timestamp: 'May 19, 2121',
            likes: 2104,
          },
        ],
      },
      // --- Natural transition into mourning ---
      {
        id: 'c1-27',
        userId: 'maya',
        text: 'No. Please tell me this is not real. He was literally twenty-one.',
        timestamp: 'May 19, 2121',
        likes: 5230,
      },
      {
        id: 'c1-28',
        userId: 'eli',
        text: 'Wait what happened to him?? I was just watching this video two days ago and everything felt normal.',
        timestamp: 'May 19, 2121',
        likes: 3182,
      },
      {
        id: 'c1-29',
        userId: 'priya',
        text: 'I cannot wrap my head around this being his last post. Just a quiet piano cover and then nothing.',
        timestamp: 'May 20, 2121',
        likes: 6411,
      },
      {
        id: 'c1-30',
        userId: 'nina',
        text: 'His music got me through the hardest year of my life. I never even got to thank him properly.',
        timestamp: 'May 20, 2121',
        likes: 4892,
      },
      {
        id: 'c1-31',
        userId: 'ramzy',
        text: 'still keep opening our messages expecting you to roast me about not learning piano yet. i dont know what to do with this man. miss you so much bro',
        timestamp: 'May 21, 2121',
        likes: 11240,
      },
      {
        id: 'c1-32',
        userId: 'crys',
        text: 'no. im not writing a goodbye on an instagram comment. thats not how this goes. you were supposed to send me the messy draft before you posted the next one',
        timestamp: 'May 21, 2121',
        likes: 13895,
      },
      {
        id: 'c1-33',
        userId: 'leo',
        text: 'Rest easy, Jeb. The world really was better with you in it.',
        timestamp: 'May 22, 2121',
        likes: 3910,
      },
      {
        id: 'c1-34',
        userId: 'andy',
        text: 'We still never got that coffee. I have listened to this cover every single morning since they told us, trying to hold onto the sound of your laugh right before the camera cuts. I love you, kid. Always will.',
        timestamp: 'May 23, 2121',
        likes: 12650,
      },
      {
        id: 'c1-35',
        userId: 'omar',
        text: 'Does anyone actually know what happened? Everything about this feels so sudden and unreal.',
        timestamp: 'May 24, 2121',
        likes: 2740,
        replies: [
          {
            id: 'r1-35a',
            userId: 'owen',
            text: 'No one has explained much. I think his friends just want privacy right now.',
            timestamp: 'May 24, 2121',
            likes: 1411,
          },
        ],
      },
      {
        id: 'c1-36',
        userId: 'zoe',
        text: 'I still cannot make it past the first minute without crying. Thank you for everything, Jebby.',
        timestamp: 'May 26, 2121',
        likes: 3102,
      },
      {
        id: 'c1-37',
        userId: 'chloe',
        text: 'His bio still says making the world a better place little by little. You really did.',
        timestamp: 'May 29, 2121',
        likes: 8742,
      },
      {
        id: 'c1-38',
        userId: 'natalie',
        text: 'I keep coming back here just to hear you play one more time. You always hated silence in the house, so I hate how quiet everything feels without you. I miss you more than I know how to say, Jeb.',
        timestamp: 'Jun 2, 2121',
        likes: 9840,
      },
      {
        id: 'c1-39',
        userId: 'gabi',
        text: 'sending so much love to david and everyone who actually knew him. i cant imagine how heavy this must be.',
        timestamp: 'Jun 5, 2121',
        likes: 4520,
      },
      {
        id: 'c1-40',
        userId: 'finn',
        text: 'Still feels like if I refresh the page tomorrow there will be a new song waiting.',
        timestamp: 'Jun 11, 2121',
        likes: 3690,
      },
      {
        id: 'c1-41',
        userId: 'jules',
        text: 'every single time jane comes on shuffle i have to pull over. nobody deserves to be gone this young.',
        timestamp: 'Jun 19, 2121',
        likes: 2814,
      },
      {
        id: 'c1-42',
        userId: 'sana',
        text: 'Reading the old comments from April feels like looking through glass at another world. I miss you so much.',
        timestamp: 'Jun 28, 2121',
        likes: 5112,
      },
      {
        id: 'c1-43',
        userId: 'harper',
        text: 'I keep your songs playing softly whenever I feel lost. Thank you for leaving us something so gentle.',
        timestamp: 'Jul 8, 2121',
        likes: 2941,
      },
      {
        id: 'c1-44',
        userId: 'nate',
        text: 'Still cannot believe it. Gone far too soon.',
        timestamp: 'Jul 17, 2121',
        likes: 1844,
      },
      {
        id: 'c1-45',
        userId: 'iris',
        text: 'Thinking of you today, Jeb. You made strangers feel less alone.',
        timestamp: 'Aug 4, 2121',
        likes: 2305,
      },
      {
        id: 'c1-46',
        userId: 'david',
        text: '❤️',
        timestamp: 'Aug 18, 2121',
        likes: 26390,
      },
    ],
  },
  {
    id: 'jeb-post-002',
    date: '2121-04-15',
    type: 'image',
    mediaUrl: '/assets/aistudio/BdayBoy_7bb19c59.PNG',
    caption: 'Happy birthday!',
    likes: 12480,
    comments: [
      {
        id: 'c2-01',
        userId: 'ramzy',
        text: 'happy birthday david!! look at that face bro is mortified lmao',
        timestamp: 'Apr 15, 2121',
        likes: 312,
      },
      {
        id: 'c2-02',
        userId: 'crys',
        text: 'make a wish birthday boy (and stop pretending you hate the candles we all saw you smile)',
        timestamp: 'Apr 15, 2121',
        likes: 289,
      },
      {
        id: 'c2-03',
        userId: 'andy',
        text: 'Happy birthday David! Hope Jeb finally let you pick the cake this year.',
        timestamp: 'Apr 15, 2121',
        likes: 204,
      },
      {
        id: 'c2-04',
        userId: 'natalie',
        text: 'Happy birthday David! Wishing you the absolute best year ahead.',
        timestamp: 'Apr 15, 2121',
        likes: 178,
      },
      {
        id: 'c2-05',
        userId: 'leo',
        text: 'four candles huh? aging gracefully king',
        timestamp: 'Apr 15, 2121',
        likes: 146,
      },
      {
        id: 'c2-06',
        userId: 'david',
        text: '❤️',
        timestamp: 'Apr 15, 2121',
        likes: 1940,
      },
    ],
  },
  {
    id: 'jeb-post-003',
    date: '2121-02-24',
    type: 'image',
    mediaUrl: '/assets/aistudio/image__1__15ce2aeb.png',
    caption: '',
    likes: 96340,
    comments: [
      {
        id: 'c3-01',
        userId: 'tessa',
        text: 'No caption needed honestly, the wings behind you are SO cool.',
        timestamp: 'Feb 24, 2121',
        likes: 1840,
      },
      {
        id: 'c3-02',
        userId: 'ramzy',
        text: 'bro thinks he’s on an album cover (and unfortunately he is completely right)',
        timestamp: 'Feb 24, 2121',
        likes: 2910,
      },
      {
        id: 'c3-03',
        userId: 'priya',
        text: 'The varsity jacket + treble clef necklace combo?? Unmatched aesthetic.',
        timestamp: 'Feb 24, 2121',
        likes: 1122,
      },
      {
        id: 'c3-04',
        userId: 'kieran',
        text: 'Wait when is the next live performance?? We need a real show this spring!',
        timestamp: 'Feb 24, 2121',
        likes: 940,
      },
      {
        id: 'c3-05',
        userId: 'gabi',
        text: 'okay seriously how are you this handsome without even trying',
        timestamp: 'Feb 24, 2121',
        likes: 2154,
      },
      {
        id: 'c3-06',
        userId: 'crys',
        text: 'who let you stand by graffiti wings looking this dramatic i am crying',
        timestamp: 'Feb 24, 2121',
        likes: 1620,
      },
      {
        id: 'c3-07',
        userId: 'milo',
        text: 'Are we getting an original track soon or just modeling on rooftops now? 😂',
        timestamp: 'Feb 25, 2121',
        likes: 785,
      },
      {
        id: 'c3-08',
        userId: 'jules',
        text: 'the black and white goes so hard omg',
        timestamp: 'Feb 25, 2121',
        likes: 512,
      },
      {
        id: 'c3-09',
        userId: 'andy',
        text: 'Killer shot, Jeb. Always knew the chain would grow on you.',
        timestamp: 'Feb 25, 2121',
        likes: 644,
      },
      {
        id: 'c3-10',
        userId: 'zoe',
        text: 'Wait drop the fit details! Where is that jacket from?',
        timestamp: 'Feb 25, 2121',
        likes: 398,
      },
      {
        id: 'c3-11',
        userId: 'omar',
        text: 'Legit looks like a still from a movie. Looking sharp man.',
        timestamp: 'Feb 26, 2121',
        likes: 421,
      },
      {
        id: 'c3-12',
        userId: 'harper',
        text: 'Seriously one of the coolest photos on my whole feed.',
        timestamp: 'Feb 26, 2121',
        likes: 607,
      },
      {
        id: 'c3-13',
        userId: 'david',
        text: '❤️',
        timestamp: 'Feb 24, 2121',
        likes: 8420,
      },
    ],
  },
  {
    id: 'jeb-post-004',
    date: '2121-01-30',
    type: 'image',
    mediaUrl: '/assets/aistudio/sunny_ba8f6690.PNG',
    caption: 'Sometimes I wish things could just stay this way.',
    likes: 41280,
    comments: [
      {
        id: 'c4-01',
        userId: 'finn',
        text: 'The colors in that sky are unreal. Where was this taken?',
        timestamp: 'Jan 30, 2121',
        likes: 412,
      },
      {
        id: 'c4-02',
        userId: 'andy',
        text: 'You seem pretty thoughtful tonight, man. Some moments really do feel like they ought to freeze in place.',
        timestamp: 'Jan 30, 2121',
        likes: 688,
      },
      {
        id: 'c4-03',
        userId: 'chloe',
        text: 'This looks straight out of a painting. So peaceful.',
        timestamp: 'Jan 30, 2121',
        likes: 294,
      },
      {
        id: 'c4-04',
        userId: 'rue',
        text: 'I think about this exact feeling every time the sun dips past the water.',
        timestamp: 'Jan 31, 2121',
        likes: 519,
      },
      {
        id: 'c4-05',
        userId: 'sana',
        text: 'I hope whatever you were holding onto in that moment stayed warm for a while.',
        timestamp: 'Jan 31, 2121',
        likes: 377,
      },
      {
        id: 'c4-06',
        userId: 'crys',
        text: 'ok poet laureate of sunset beach. seriously though this is gorgeous',
        timestamp: 'Jan 31, 2121',
        likes: 465,
      },
    ],
  },
  {
    id: 'jeb-post-005',
    date: '2121-01-01',
    type: 'image',
    mediaUrl: '/assets/aistudio/candle_7b756868.png',
    caption: 'Some things have to end for others to begin.',
    likes: 34890,
    comments: [
      {
        id: 'c5-01',
        userId: 'tessa',
        text: 'Happy New Year!!',
        timestamp: 'Jan 1, 2121',
        likes: 318,
      },
      {
        id: 'c5-02',
        userId: 'ramzy',
        text: 'HAPPY 2121!! let’s gooo',
        timestamp: 'Jan 1, 2121',
        likes: 410,
      },
      {
        id: 'c5-03',
        userId: 'andy',
        text: 'Wishing you the very best this year, Jeb!',
        timestamp: 'Jan 1, 2121',
        likes: 295,
      },
      {
        id: 'c5-04',
        userId: 'maya',
        text: 'Here’s to new beginnings!',
        timestamp: 'Jan 1, 2121',
        likes: 244,
      },
      {
        id: 'c5-05',
        userId: 'kieran',
        text: 'Hope 2121 treats you so well man!!',
        timestamp: 'Jan 1, 2121',
        likes: 186,
      },
      {
        id: 'c5-06',
        userId: 'crys',
        text: 'Happy New Year Jebby!! 🎉',
        timestamp: 'Jan 1, 2121',
        likes: 302,
      },
      {
        id: 'c5-07',
        userId: 'natalie',
        text: 'Happy New Year! Wishing you peace and good music all year long.',
        timestamp: 'Jan 1, 2121',
        likes: 341,
      },
      {
        id: 'c5-08',
        userId: 'nina',
        text: 'Happy New Year to my favorite musician!!',
        timestamp: 'Jan 1, 2121',
        likes: 217,
      },
      {
        id: 'c5-09',
        userId: 'leo',
        text: 'Happy 2121 everyone!',
        timestamp: 'Jan 1, 2121',
        likes: 159,
      },
    ],
  },
  {
    id: 'jeb-post-006',
    date: '2120-12-27',
    type: 'image',
    mediaUrl: '/assets/aistudio/chocooo_135ddac4.PNG',
    caption: "Wouldn't trade these moments for anything.",
    likes: 27410,
    comments: [
      {
        id: 'c6-01',
        userId: 'crys',
        text: 'okayyy who is the second cup for 👀 spill immediately',
        timestamp: 'Dec 27, 2120',
        likes: 612,
      },
      {
        id: 'c6-02',
        userId: 'ramzy',
        text: 'save me a mug next time bro those marshmallows are calling my name',
        timestamp: 'Dec 27, 2120',
        likes: 388,
      },
      {
        id: 'c6-03',
        userId: 'tessa',
        text: 'This looks so impossibly cozy. You deserve a peaceful evening like this.',
        timestamp: 'Dec 27, 2120',
        likes: 275,
      },
      {
        id: 'c6-04',
        userId: 'natalie',
        text: 'Reminds me of those winter nights when we stayed up way too late talking by the heater. So glad you got a quiet night in.',
        timestamp: 'Dec 28, 2120',
        likes: 492,
      },
      {
        id: 'c6-05',
        userId: 'andy',
        text: 'Hard to beat hot chocolate and good company. Enjoy it, man.',
        timestamp: 'Dec 28, 2120',
        likes: 214,
      },
      {
        id: 'c6-06',
        userId: 'david',
        text: '❤️',
        timestamp: 'Dec 27, 2120',
        likes: 2840,
      },
    ],
  },
];

export const RAMZY_POSTS: InstagramPost[] = [
  // POST 1 — August 10th, 2121 (Diner -> diner fire -> zombie outbreak; NO Natalie!)
  {
    id: 'ramzy-post-001',
    authorId: 'ramzy',
    date: '2121-08-10',
    type: 'image',
    mediaUrl: '/assets/aistudio/Diner_831e7447.webp',
    caption: 'A wonderful evening with my friends',
    likes: 842,
    gridObjectPosition: 'center',
    taggedUserIds: ['kieran'],
    comments: [
      // Older comments: ordinary dinner night
      {
        id: 'rm1-01',
        userId: 'tessa',
        text: 'This honestly looks like such a wonderful evening!! Glad you guys finally got a night out together.',
        timestamp: 'Aug 10, 2121',
        likes: 34,
      },
      {
        id: 'rm1-02',
        userId: 'crys',
        text: 'okay whoever took this photo deserves a raise. neon lighting is actually immaculate',
        timestamp: 'Aug 10, 2121',
        likes: 51,
        replies: [
          {
            id: 'rm1-02a',
            userId: 'ramzy',
            text: 'that would be Kieran leaning half out of the booth 😂',
            timestamp: 'Aug 10, 2121',
            likes: 28,
          },
        ],
      },
      {
        id: 'rm1-03',
        userId: 'priya',
        text: 'Wait which diner is this?? I swear I recognize those green booths!',
        timestamp: 'Aug 10, 2121',
        likes: 19,
        replies: [
          {
            id: 'rm1-03a',
            userId: 'ramzy',
            text: "Al's off 4th! Best fries after midnight, no debate.",
            timestamp: 'Aug 10, 2121',
            likes: 22,
          },
        ],
      },
      {
        id: 'rm1-04',
        userId: 'leo',
        text: 'the mustard and ketchup bottles acting as the centerpiece is sending me. peak fine dining',
        timestamp: 'Aug 11, 2121',
        likes: 43,
      },
      {
        id: 'rm1-05',
        userId: 'kieran',
        text: 'Still cannot believe you convinced us to leave the house past 11 on a Tuesday. Worth it though.',
        timestamp: 'Aug 11, 2121',
        likes: 37,
      },
      {
        id: 'rm1-06',
        userId: 'zoe',
        text: 'We literally used to sit in that exact corner booth freshman year!! Miss nights like this.',
        timestamp: 'Aug 11, 2121',
        likes: 26,
      },
      // More recent comments: the diner fire
      {
        id: 'rm1-07',
        userId: 'andy',
        text: "Wait a second—I just saw the local news about a fire at Al's Diner?! Ramzy please tell me you guys had already left when that happened.",
        timestamp: 'Aug 14, 2121',
        likes: 64,
      },
      {
        id: 'rm1-08',
        userId: 'sana',
        text: 'OMG Ramzy are you okay?? The whole front half of that diner is gone in the pictures people posted.',
        timestamp: 'Aug 14, 2121',
        likes: 49,
      },
      {
        id: 'rm1-09',
        userId: 'milo',
        text: 'Bro check your texts!! Did you and @kieran.mp3 manage to get out safely? Please say something.',
        timestamp: 'Aug 15, 2121',
        likes: 72,
      },
      {
        id: 'rm1-10',
        userId: 'harper',
        text: 'Keeping you all in my thoughts, really hoping none of you were still inside when the fire broke out.',
        timestamp: 'Aug 16, 2121',
        likes: 38,
      },
      // Newest comments: zombie outbreak
      {
        id: 'rm1-11',
        userId: 'crys',
        text: 'Ramzy please pick up your phone. Everything downtown went completely insane tonight. Are you safe?',
        timestamp: 'Aug 19, 2121',
        likes: 91,
      },
      {
        id: 'rm1-12',
        userId: 'kieran',
        text: 'Signal keeps dropping every ten minutes. If you see this, do NOT go back toward 4th Street. Those things are everywhere near the bridge.',
        timestamp: 'Aug 20, 2121',
        likes: 118,
      },
      {
        id: 'rm1-13',
        userId: 'devon',
        text: 'Has anyone actually heard from Ramzy since the outbreak started? Did he find somewhere safe to stay?',
        timestamp: 'Aug 21, 2121',
        likes: 84,
      },
      {
        id: 'rm1-14',
        userId: 'tessa',
        text: 'Nobody from that booth is answering. Have you heard from everyone? Please tell me you got out of the city.',
        timestamp: 'Aug 21, 2121',
        likes: 103,
      },
      {
        id: 'rm1-15',
        userId: 'omar',
        text: 'They shut down the east highway completely. Are you still in the area?',
        timestamp: 'Aug 22, 2121',
        likes: 67,
      },
      {
        id: 'rm1-16',
        userId: 'nina',
        text: 'Ramzy please just leave a comment or anything so we know you’re okay.',
        timestamp: 'Aug 22, 2121',
        likes: 142,
      },
    ],
  },
  // POST 2 — June 17th, 2121 (Graduation)
  {
    id: 'ramzy-post-002',
    authorId: 'ramzy',
    date: '2121-06-17',
    type: 'image',
    mediaUrl: '/assets/aistudio/Graduation_57f7564e.webp',
    caption: 'After all these years, I have finally graduated, thank you all so much for being here with me',
    likes: 1294,
    gridObjectPosition: 'top',
    taggedUserIds: ['kieran'],
    comments: [
      {
        id: 'rm2-01',
        userId: 'crys',
        text: 'SO PROUD OF YOU RAMZY!! I genuinely cried when they called your name even though I promised I wouldn’t 😭🎓',
        timestamp: 'Jun 17, 2121',
        likes: 86,
      },
      {
        id: 'rm2-02',
        userId: 'kieran',
        text: 'Honestly thought you were going to somehow schedule another capstone extension. We actually made it man!!',
        timestamp: 'Jun 17, 2121',
        likes: 71,
        replies: [
          {
            id: 'rm2-02a',
            userId: 'ramzy',
            text: 'Says the guy who turned in his thesis with four minutes left on the portal clock 😂',
            timestamp: 'Jun 17, 2121',
            likes: 54,
          },
        ],
      },
      {
        id: 'rm2-03',
        userId: 'andy',
        text: 'Congratulations Ramzy! Huge accomplishment. The ocean view behind you guys doesn’t hurt either.',
        timestamp: 'Jun 17, 2121',
        likes: 49,
      },
      {
        id: 'rm2-04',
        userId: 'tessa',
        text: 'Best class selfie of the entire ceremony! Congrats to all three of you!!',
        timestamp: 'Jun 17, 2121',
        likes: 38,
      },
      {
        id: 'rm2-05',
        userId: 'natalie',
        text: 'Congratulations, Ramzy! You worked so hard for this day. So proud of you.',
        timestamp: 'Jun 17, 2121',
        likes: 62,
      },
      {
        id: 'rm2-06',
        userId: 'owen',
        text: 'Congrats from the 3rd-floor study lounge crew! Never thought we’d actually see graduation day either lol',
        timestamp: 'Jun 18, 2121',
        likes: 27,
      },
      {
        id: 'rm2-07',
        userId: 'gabi',
        text: 'Class of 2121!! Cheers to finally burning all those econ flashcards 🥂',
        timestamp: 'Jun 18, 2121',
        likes: 44,
      },
    ],
  },
  // POST 3 — May 30th, 2121 (Memorial post for Jeb Whistleflare)
  {
    id: 'ramzy-post-003',
    authorId: 'ramzy',
    date: '2121-05-30',
    type: 'image',
    mediaUrl: '/assets/aistudio/image__1__15ce2aeb.png',
    caption: 'We miss you, fly high Jebby',
    likes: 3482,
    gridObjectPosition: 'top',
    taggedUserIds: ['jeb'],
    comments: [
      {
        id: 'rm3-01',
        userId: 'crys',
        text: 'Still doesn’t feel real that we’re posting memories of @jebby.whistles instead of roasting him in the group chat. He meant everything to us.',
        timestamp: 'May 30, 2121',
        likes: 412,
      },
      {
        id: 'rm3-02',
        userId: 'natalie',
        text: 'Thank you for posting this, Ramzy. I still listen to his piano recordings every night. It’s so unfair that he’s gone.',
        timestamp: 'May 30, 2121',
        likes: 389,
      },
      {
        id: 'rm3-03',
        userId: 'david',
        text: '❤️',
        timestamp: 'May 30, 2121',
        likes: 1124,
      },
      {
        id: 'rm3-04',
        userId: 'andy',
        text: 'He had a way of walking into a room and making everybody instantly feel lighter. Never met anyone quite like him.',
        timestamp: 'May 30, 2121',
        likes: 274,
      },
      {
        id: 'rm3-05',
        userId: 'milo',
        text: 'I still remember him staying after campus closed just to help me figure out a chord progression he didn’t even need to learn. Best heart in the world.',
        timestamp: 'May 31, 2121',
        likes: 198,
      },
      {
        id: 'rm3-06',
        userId: 'tessa',
        text: 'The whole friend group feels quieter without his laugh. Sending all my love to you Ramzy, and to everyone hurting right now.',
        timestamp: 'May 31, 2121',
        likes: 231,
      },
      {
        id: 'rm3-07',
        userId: 'kieran',
        text: 'Rest easy Jeb. We’ll carry the good memories for you, man.',
        timestamp: 'Jun 1, 2121',
        likes: 185,
      },
      {
        id: 'rm3-08',
        userId: 'sana',
        text: 'Fly high @jebby.whistles. Your music still keeps so many of us going.',
        timestamp: 'Jun 1, 2121',
        likes: 163,
      },
      {
        id: 'rm3-09',
        userId: 'priya',
        text: 'Gone way too soon. Never felt fair and never will.',
        timestamp: 'Jun 2, 2121',
        likes: 147,
      },
    ],
  },
  // POST 4 — April 21st, 2121 (Sleepy passenger stuck in traffic)
  {
    id: 'ramzy-post-004',
    authorId: 'ramzy',
    date: '2121-04-21',
    type: 'image',
    mediaUrl: '/assets/aistudio/Sleepy_f2b12327.png',
    caption: 'stuck in traffic',
    likes: 418,
    gridObjectPosition: 'top',
    taggedUserIds: ['kieran'],
    comments: [
      {
        id: 'rm4-01',
        userId: 'nina',
        text: 'wait who is that passed out in the passenger seat?? is he okay or just hibernating lol',
        timestamp: 'Apr 21, 2121',
        likes: 24,
        replies: [
          {
            id: 'rm4-01a',
            userId: 'ramzy',
            text: '@kieran.mp3 pulling an all-nighter and immediately forfeiting shotgun duties',
            timestamp: 'Apr 21, 2121',
            likes: 19,
          },
        ],
      },
      {
        id: 'rm4-02',
        userId: 'leo',
        text: 'Ramzy officially upgraded from student to full-time chauffeur. How much do you charge per mile?',
        timestamp: 'Apr 21, 2121',
        likes: 31,
      },
      {
        id: 'rm4-03',
        userId: 'crys',
        text: 'bro that belt looks like he’s about to eject straight into orbit 😂 heading to campus?',
        timestamp: 'Apr 21, 2121',
        likes: 27,
      },
      {
        id: 'rm4-04',
        userId: 'devon',
        text: '405 at 8am is genuinely a psychological experiment. Godspeed.',
        timestamp: 'Apr 21, 2121',
        likes: 15,
      },
    ],
  },
  // POST 5 — April 2nd, 2121 (Suit / tuxedo fitting)
  {
    id: 'ramzy-post-005',
    authorId: 'ramzy',
    date: '2121-04-02',
    type: 'image',
    mediaUrl: '/assets/aistudio/sexy_4a1cddf0.webp',
    caption: 'You can never have too many',
    likes: 963,
    gridObjectPosition: 'top',
    comments: [
      {
        id: 'rm5-01',
        userId: 'gabi',
        text: 'EXCUSE ME?? Save some style for the rest of us Ramzy, that tailoring is insane.',
        timestamp: 'Apr 2, 2121',
        likes: 74,
      },
      {
        id: 'rm5-02',
        userId: 'crys',
        text: 'sir do you own a single t-shirt or is your entire closet just 14 variations of black tuxedo',
        timestamp: 'Apr 2, 2121',
        likes: 68,
        replies: [
          {
            id: 'rm5-02a',
            userId: 'ramzy',
            text: 'some are charcoal, thank you very much',
            timestamp: 'Apr 2, 2121',
            likes: 52,
          },
        ],
      },
      {
        id: 'rm5-03',
        userId: 'omar',
        text: 'Drop the tailor name immediately. Been needing a sharp fit like that.',
        timestamp: 'Apr 2, 2121',
        likes: 29,
      },
      {
        id: 'rm5-04',
        userId: 'jeb',
        text: 'Man is dressing for a gala just to go buy groceries. Looking sharp as always bro.',
        timestamp: 'Apr 2, 2121',
        likes: 184,
      },
      {
        id: 'rm5-05',
        userId: 'harper',
        text: 'The untied bow tie look goes way too hard honestly.',
        timestamp: 'Apr 3, 2121',
        likes: 41,
      },
    ],
  },
  // POST 6 — March 30th, 2121 (Campus selfie with Kieran + Jeb on bench behind!)
  {
    id: 'ramzy-post-006',
    authorId: 'ramzy',
    date: '2121-03-30',
    type: 'image',
    mediaUrl: '/assets/aistudio/College_9d9b8cef.webp',
    caption: 'my new business partner',
    likes: 731,
    gridObjectPosition: 'top',
    taggedUserIds: ['kieran', 'jeb'],
    comments: [
      {
        id: 'rm6-01',
        userId: 'tessa',
        text: 'Wait what kind of business are you two starting?? Spill right now!',
        timestamp: 'Mar 30, 2121',
        likes: 42,
        replies: [
          {
            id: 'rm6-01a',
            userId: 'ramzy',
            text: 'Early stages still, keeping it quiet until the pitch deck is locked in 😉',
            timestamp: 'Mar 30, 2121',
            likes: 31,
          },
        ],
      },
      {
        id: 'rm6-02',
        userId: 'crys',
        text: 'congrats!! genuinely have to ask though: is Kieran actually doing any work or just providing moral support',
        timestamp: 'Mar 30, 2121',
        likes: 57,
        replies: [
          {
            id: 'rm6-02a',
            userId: 'kieran',
            text: 'I am Chief Vibes Officer AND handling logistics, put some respect on my name',
            timestamp: 'Mar 30, 2121',
            likes: 46,
          },
        ],
      },
      {
        id: 'rm6-03',
        userId: 'andy',
        text: 'You two make a great team. Good luck with whatever you’re building!',
        timestamp: 'Mar 30, 2121',
        likes: 35,
      },
      {
        id: 'rm6-04',
        userId: 'jeb',
        text: 'not you guys casually photobombing my quiet reading bench in the background smh',
        timestamp: 'Mar 30, 2121',
        likes: 158,
      },
      {
        id: 'rm6-05',
        userId: 'finn',
        text: 'Let us know what you’re planning once it’s official! Always rooting for you guys.',
        timestamp: 'Mar 31, 2121',
        likes: 22,
      },
    ],
  },
  // POST 7 — March 27th, 2121 (Boardroom meeting)
  {
    id: 'ramzy-post-007',
    authorId: 'ramzy',
    date: '2121-03-27',
    type: 'image',
    mediaUrl: '/assets/aistudio/peak_b3195792.PNG',
    caption: 'making connections',
    likes: 389,
    gridObjectPosition: 'top',
    comments: [
      {
        id: 'rm7-01',
        userId: 'owen',
        text: 'Look at Ramzy casually sitting at the big kids table. Wishing you the best of luck man!',
        timestamp: 'Mar 27, 2121',
        likes: 28,
      },
      {
        id: 'rm7-02',
        userId: 'kieran',
        text: 'Bro really became a full-time businessman before we even finished finals.',
        timestamp: 'Mar 27, 2121',
        likes: 34,
      },
      {
        id: 'rm7-03',
        userId: 'priya',
        text: 'Wait what was the meeting about? Looks pretty serious!',
        timestamp: 'Mar 27, 2121',
        likes: 19,
        replies: [
          {
            id: 'rm7-03a',
            userId: 'ramzy',
            text: 'Just exploring a few local partnerships for after graduation.',
            timestamp: 'Mar 27, 2121',
            likes: 23,
          },
        ],
      },
      {
        id: 'rm7-04',
        userId: 'maya',
        text: 'Very professional! Hope it went really well.',
        timestamp: 'Mar 28, 2121',
        likes: 16,
      },
    ],
  },
  // POST 8 — February 21st, 2121 (Car selfie / milestone)
  {
    id: 'ramzy-post-008',
    authorId: 'ramzy',
    date: '2121-02-21',
    type: 'image',
    mediaUrl: '/assets/aistudio/CarSelfie_19a24ea7.png',
    caption: 'Hard work pays off',
    likes: 1106,
    gridObjectPosition: 'top',
    comments: [
      {
        id: 'rm8-01',
        userId: 'milo',
        text: 'WHOA congrats man!! What model is that?? It looks insanely clean.',
        timestamp: 'Feb 21, 2121',
        likes: 61,
        replies: [
          {
            id: 'rm8-01a',
            userId: 'ramzy',
            text: 'Appreciate it bro! Got a super clean deal on it after hunting for months.',
            timestamp: 'Feb 21, 2121',
            likes: 39,
          },
        ],
      },
      {
        id: 'rm8-02',
        userId: 'crys',
        text: 'iced coffee, black suit, leaning on the hood… okay mr. billionaire we get it you’re doing great 😂 genuinely congrats though!!',
        timestamp: 'Feb 21, 2121',
        likes: 83,
      },
      {
        id: 'rm8-03',
        userId: 'nate',
        text: 'Seriously how long did you save up for that? Respect the grind.',
        timestamp: 'Feb 21, 2121',
        likes: 47,
      },
      {
        id: 'rm8-04',
        userId: 'jeb',
        text: 'Huge congrats bro!! You earned every bit of this. First drive is on you though.',
        timestamp: 'Feb 21, 2121',
        likes: 215,
      },
      {
        id: 'rm8-05',
        userId: 'andy',
        text: 'Proud of you Ramzy. Definitely earned that one.',
        timestamp: 'Feb 22, 2121',
        likes: 44,
      },
    ],
  },
];

export const INSTAGRAM_PROFILES: Record<string, InstagramProfileData> = {
  [JEB_PROFILE.username]: {
    ...JEB_PROFILE,
    posts: JEB_POSTS,
  },
  [RAMZY_PROFILE.username]: {
    ...RAMZY_PROFILE,
    posts: RAMZY_POSTS,
  },
};

export function findInstagramUserByUsername(username: string): InstagramUser | undefined {
  const clean = username.replace(/^@/, '').toLowerCase();
  return Object.values(INSTAGRAM_USERS).find((u) => u.username.toLowerCase() === clean);
}

export function getInstagramProfile(username: string): InstagramProfileData {
  const clean = username.replace(/^@/, '').toLowerCase();
  const full = Object.entries(INSTAGRAM_PROFILES).find(
    ([key]) => key.toLowerCase() === clean,
  );
  if (full) return full[1];

  const user = findInstagramUserByUsername(clean);
  if (user) {
    return {
      userId: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.bio ?? '',
      verified: Boolean(user.verified),
      stats: user.stats ?? {
        posts: 0,
        followers: '—',
        following: 0,
      },
      posts: [],
      isPlaceholder: true,
    };
  }

  return {
    userId: clean,
    username: clean,
    displayName: clean,
    bio: '',
    verified: false,
    stats: {
      posts: 0,
      followers: '—',
      following: 0,
    },
    posts: [],
    isPlaceholder: true,
  };
}

