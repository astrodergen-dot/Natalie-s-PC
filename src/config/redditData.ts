export type RedditParagraphBlock =
  | { type: 'text'; content: string }
  | { type: 'list'; items: string[] };

export interface RedditComment {
  id: string;
  author: string;
  isOP?: boolean;
  isDeleted?: boolean;
  /** Exact display string from source thread when specified (e.g. '5.8k') */
  pointsLabel?: string;
  /** Numeric score used for Top sorting and live vote adjustments */
  points: number | null;
  /** Relative display age */
  ageLabel: string;
  /** Monotonic order index (higher = newer) used for New/Old sorting */
  orderIndex: number;
  /** Preserves exact paragraphs, line breaks, bold (**...**), and bullet lists */
  blocks: RedditParagraphBlock[];
  replies?: RedditComment[];
}

export interface RedditPost {
  id: string;
  subreddit: string;
  author: string;
  title: string;
  ageLabel: string;
  flair?: string;
  points: number;
  pointsLabel: string;
  blocks: RedditParagraphBlock[];
}

export interface RedditCommunity {
  name: string;
  members: string;
  description: string;
  iconColor: string;
  online: string;
}

export interface RedditUserSummary {
  username: string;
  karma: string;
  cakeDay: string;
  bio: string;
  avatarColor: string;
}

export const REDDIT_STORAGE_KEY = 'natalie_velez_reddit_v1';
export const REDDIT_URL = 'https://www.reddit.com/r/DoesAnybodyElse/comments/1k8x9m2/dae_remember_the_sky_being_completely_black/';

export const POPULAR_COMMUNITIES: RedditCommunity[] = [
  {
    name: 'r/DoesAnybodyElse',
    members: '1.8m',
    online: '1.4k',
    iconColor: '#FF4500',
    description: 'The purpose of this subreddit is to share unusual private quirks, activities and idiosyncrasies in search of communal affirmation.',
  },
  {
    name: 'r/AskReddit',
    members: '49.2m',
    online: '28.3k',
    iconColor: '#2563EB',
    description: 'r/AskReddit is the place to ask and answer thought-provoking questions.',
  },
  {
    name: 'r/Glitch_in_the_Matrix',
    members: '1.1m',
    online: '842',
    iconColor: '#7C3AED',
    description: 'Eye-witness accounts of real-life glitches and unexplained coincidences.',
  },
  {
    name: 'r/explainlikeimfive',
    members: '23.4m',
    online: '4.9k',
    iconColor: '#0D9488',
    description: 'Explain Like I\'m Five is the best forum and archive on the internet for layperson-friendly explanations.',
  },
  {
    name: 'r/todayilearned',
    members: '38.7m',
    online: '11.2k',
    iconColor: '#D97706',
    description: 'You learn something new every day; what did you learn today?',
  },
  {
    name: 'r/mildlyinteresting',
    members: '24.1m',
    online: '6.8k',
    iconColor: '#059669',
    description: 'Aww, cripes. I didn\'t know I\'d have to write a description. How mildly interesting.',
  },
];

export const REDDIT_USERS: Record<string, RedditUserSummary> = {
  softstatic: {
    username: 'softstatic',
    karma: '14.2k',
    cakeDay: 'Mar 12, 2119',
    bio: 'Mostly lurking, asking weird questions at 2am.',
    avatarColor: '#4F46E5',
  },
  overcaffeinatedrat: {
    username: 'overcaffeinatedrat',
    karma: '31.4k',
    cakeDay: 'Aug 4, 2117',
    bio: 'Running on espresso and skepticism.',
    avatarColor: '#B45309',
  },
  SmallTownGhost: {
    username: 'SmallTownGhost',
    karma: '8.7k',
    cakeDay: 'Nov 19, 2119',
    bio: 'Born and raised nowhere near a highway.',
    avatarColor: '#475569',
  },
  BlueScreenPriest: {
    username: 'BlueScreenPriest',
    karma: '62.9k',
    cakeDay: 'Jan 28, 2116',
    bio: 'Occam\'s razor enthusiast. Please check your sources.',
    avatarColor: '#1D4ED8',
  },
  SundayAstronaut: {
    username: 'SundayAstronaut',
    karma: '19.1k',
    cakeDay: 'May 7, 2118',
    bio: 'Stargazing, amateur radio, and bad coffee.',
    avatarColor: '#0E7490',
  },
  BaileyHadWiFi: {
    username: 'BaileyHadWiFi',
    karma: '11.6k',
    cakeDay: 'Oct 3, 2119',
    bio: 'Yes, even in the basement.',
    avatarColor: '#059669',
  },
  TheologyGrad94: {
    username: 'TheologyGrad94',
    karma: '44.3k',
    cakeDay: 'Feb 14, 2117',
    bio: 'Comparative religion & historical literature.',
    avatarColor: '#7C2D12',
  },
  PaperHalo: {
    username: 'PaperHalo',
    karma: '9.2k',
    cakeDay: 'Jun 22, 2120',
    bio: 'Here for good threads and questionable snacks.',
    avatarColor: '#9333EA',
  },
  MomSaidNoMoreForums: {
    username: 'MomSaidNoMoreForums',
    karma: '27.8k',
    cakeDay: 'Apr 9, 2118',
    bio: 'She meant well.',
    avatarColor: '#BE185D',
  },
  ChronicLurker91: {
    username: 'ChronicLurker91',
    karma: '53.0k',
    cakeDay: 'Sep 30, 2116',
    bio: 'I rarely comment, until I do.',
    avatarColor: '#3F6212',
  },
  ThirdEyeClosed: {
    username: 'ThirdEyeClosed',
    karma: '6.4k',
    cakeDay: 'Dec 11, 2119',
    bio: 'Just trying to keep track of things.',
    avatarColor: '#6D28D9',
  },
  Noir_feather: {
    username: 'Noir_feather',
    karma: '1.2k',
    cakeDay: 'Apr 17, 2121',
    bio: '—',
    avatarColor: '#18181B',
  },
  FormerSeminarian: {
    username: 'FormerSeminarian',
    karma: '22.5k',
    cakeDay: 'Jul 16, 2117',
    bio: 'History, mythology, and too many bookshelves.',
    avatarColor: '#334155',
  },
  CandleInTheRain: {
    username: 'CandleInTheRain',
    karma: '15.9k',
    cakeDay: 'Mar 2, 2119',
    bio: 'Overthinking simple sentences since forever.',
    avatarColor: '#0F766E',
  },
  PleaseTouchGrass: {
    username: 'PleaseTouchGrass',
    karma: '41.2k',
    cakeDay: 'Nov 5, 2117',
    bio: 'Hydrate and close the tab.',
    avatarColor: '#15803D',
  },
  MissingTuesday: {
    username: 'MissingTuesday',
    karma: '7.1k',
    cakeDay: 'Aug 27, 2120',
    bio: 'Swear it was just Monday.',
    avatarColor: '#9F1239',
  },
  'natalie.velez': {
    username: 'natalie.velez',
    karma: '1.8k',
    cakeDay: 'Feb 11, 2120',
    bio: 'Local desktop account.',
    avatarColor: '#7C2D12',
  },
};

export const REDDIT_POST: RedditPost = {
  id: 'post-black-sky',
  subreddit: 'r/DoesAnybodyElse',
  author: 'softstatic',
  title: 'DAE remember the sky being completely black for a few minutes when they were younger?',
  ageLabel: '6 hr. ago',
  points: 18400,
  pointsLabel: '18.4k',
  blocks: [
    {
      type: 'text',
      content:
        "This is going to sound stupid but...I have this....memory from when I was really young. I was standing outside with my dad and suddenly the sky was completely black. Like there was just.. **nothing there.** No stars. No clouds. No moon. NADA. I remember my dad picking me up and running inside, and I remember people screaming but...That's basically it.",
    },
    {
      type: 'text',
      content:
        "Except here's the thing, my dad says this never happened. I've asked him about it multiple times over the years and he has absolutely no idea what I'm talking about, I always assumed it was a nightmare that got mixed up with a real memory. But last week my sister randomly mentioned remembering **the exact same thing** We have never talked about this before. Does anyone else have weird childhood memories like this?",
    },
  ],
};

export const REDDIT_COMMENTS: RedditComment[] = [
  {
    id: 'rc-01',
    author: 'overcaffeinatedrat',
    points: null,
    ageLabel: '5 hr. ago',
    orderIndex: 1,
    blocks: [
      { type: 'text', content: 'Childhood memories are unbelievably unreliable.' },
      {
        type: 'text',
        content:
          'You probably both watched the same movie or news broadcast when you were kids and your brains turned it into a memory.',
      },
    ],
    replies: [
      {
        id: 'rc-01-r1',
        author: 'softstatic',
        isOP: true,
        pointsLabel: '5.8k',
        points: 5800,
        ageLabel: '5 hr. ago',
        orderIndex: 2,
        blocks: [
          { type: 'text', content: "That's what I assumed." },
          { type: 'text', content: "But she's seven years older than me." },
        ],
      },
    ],
  },
  {
    id: 'rc-02',
    author: 'SmallTownGhost',
    pointsLabel: '9.6k',
    points: 9600,
    ageLabel: '5 hr. ago',
    orderIndex: 3,
    blocks: [
      { type: 'text', content: 'Wait.' },
      { type: 'text', content: 'Was there a red light?' },
    ],
    replies: [
      {
        id: 'rc-02-r1',
        author: 'softstatic',
        isOP: true,
        pointsLabel: '6.7k',
        points: 6700,
        ageLabel: '5 hr. ago',
        orderIndex: 4,
        blocks: [{ type: 'text', content: 'What?' }],
        replies: [
          {
            id: 'rc-02-r2',
            author: 'SmallTownGhost',
            pointsLabel: '8.2k',
            points: 8200,
            ageLabel: '5 hr. ago',
            orderIndex: 5,
            blocks: [
              {
                type: 'text',
                content:
                  'Like a red glow in the sky, not like...everywhere, but like....two points, like eyes...',
              },
            ],
            replies: [
              {
                id: 'rc-02-r3',
                author: 'softstatic',
                isOP: true,
                pointsLabel: '4.9k',
                points: 4900,
                ageLabel: '4 hr. ago',
                orderIndex: 6,
                blocks: [
                  {
                    type: 'text',
                    content:
                      "I didn't put that in the post because I thought I was adding details afterward.",
                  },
                  { type: 'text', content: 'But yes.' },
                ],
                replies: [
                  {
                    id: 'rc-02-r4',
                    author: 'SmallTownGhost',
                    pointsLabel: '7.4k',
                    points: 7400,
                    ageLabel: '4 hr. ago',
                    orderIndex: 7,
                    blocks: [
                      { type: 'text', content: 'Well.' },
                      { type: 'text', content: "I don't like that." },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rc-03',
    author: 'BlueScreenPriest',
    pointsLabel: '12.1k',
    points: 12100,
    ageLabel: '4 hr. ago',
    orderIndex: 8,
    blocks: [
      {
        type: 'text',
        content:
          'Alright, everyone calm down before this becomes another "we all remember the same alternate universe" thread.',
      },
      { type: 'text', content: 'Shared false memories exist.' },
      { type: 'text', content: 'People remember:' },
      {
        type: 'list',
        items: [
          'events that never happened',
          'logos that never existed',
          "news broadcasts that weren't real",
          'disasters that occurred differently than they remember',
        ],
      },
      { type: 'text', content: "There doesn't need to be a supernatural explanation." },
    ],
    replies: [
      {
        id: 'rc-03-r1',
        author: 'SundayAstronaut',
        pointsLabel: '4.4k',
        points: 4400,
        ageLabel: '4 hr. ago',
        orderIndex: 9,
        blocks: [
          {
            type: 'text',
            content: 'Sure, but usually there is something causing the false memory.',
          },
          {
            type: 'text',
            content:
              'What exactly would cause thousands of unrelated people to remember the sky going black?',
          },
        ],
        replies: [
          {
            id: 'rc-03-r2',
            author: 'BlueScreenPriest',
            pointsLabel: '5.2k',
            points: 5200,
            ageLabel: '4 hr. ago',
            orderIndex: 10,
            blocks: [
              { type: 'text', content: 'The internet.' },
              {
                type: 'text',
                content: "You're literally reading descriptions from other people right now.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rc-04',
    author: 'SundayAstronaut',
    pointsLabel: '7.8k',
    points: 7800,
    ageLabel: '4 hr. ago',
    orderIndex: 11,
    blocks: [
      {
        type: 'text',
        content: 'Except I remember it too, I never thought about it until this post.',
      },
      {
        type: 'text',
        content:
          'I was sitting in church, people started leaving in the middle of the service.\nThen every light in the building went out. I remember him staring through one of the windows, He looked terrified...',
      },
    ],
    replies: [
      {
        id: 'rc-04-r1',
        author: 'BaileyHadWiFi',
        pointsLabel: '3.6k',
        points: 3600,
        ageLabel: '4 hr. ago',
        orderIndex: 12,
        blocks: [{ type: 'text', content: 'Power outage?' }],
        replies: [
          {
            id: 'rc-04-r2',
            author: 'SundayAstronaut',
            pointsLabel: '5.1k',
            points: 5100,
            ageLabel: '4 hr. ago',
            orderIndex: 13,
            blocks: [
              { type: 'text', content: 'Probably.' },
              {
                type: 'text',
                content: "The part I can't explain is what he said afterward.",
              },
            ],
            replies: [
              {
                id: 'rc-04-r3',
                author: 'softstatic',
                isOP: true,
                pointsLabel: '2.9k',
                points: 2900,
                ageLabel: '3 hr. ago',
                orderIndex: 14,
                blocks: [{ type: 'text', content: 'What did he say?' }],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rc-05',
    author: 'TheologyGrad94',
    pointsLabel: '6.9k',
    points: 6900,
    ageLabel: '3 hr. ago',
    orderIndex: 15,
    blocks: [
      { type: 'text', content: 'Since religion is inevitably going to come up here:' },
      {
        type: 'text',
        content:
          'There are actually a surprising number of religious testimonies from the last century involving what scholars usually classify as **"dark-sky visions."**',
      },
      {
        type: 'text',
        content:
          'They appear in Christian, Islamic, Hindu, and completely nonreligious accounts.',
      },
      { type: 'text', content: "That doesn't mean a supernatural event happened." },
      {
        type: 'text',
        content: 'Humans attach religious interpretations to frightening experiences all the time.',
      },
    ],
    replies: [
      {
        id: 'rc-05-r1',
        author: 'PaperHalo',
        pointsLabel: '2.7k',
        points: 2700,
        ageLabel: '3 hr. ago',
        orderIndex: 16,
        blocks: [
          {
            type: 'text',
            content: 'So every religion independently invented the same apocalypse?',
          },
        ],
        replies: [
          {
            id: 'rc-05-r2',
            author: 'TheologyGrad94',
            pointsLabel: '4.9k',
            points: 4900,
            ageLabel: '3 hr. ago',
            orderIndex: 17,
            blocks: [
              { type: 'text', content: 'Not exactly.' },
              {
                type: 'text',
                content: 'Similar imagery appears across religions constantly.',
              },
              {
                type: 'text',
                content:
                  'Darkness, stars, judgment, beings descending from heaven.... these are incredibly common motifs.',
              },
            ],
            replies: [
              {
                id: 'rc-05-r3',
                author: 'PaperHalo',
                pointsLabel: '2.2k',
                points: 2200,
                ageLabel: '3 hr. ago',
                orderIndex: 18,
                blocks: [
                  { type: 'text', content: 'Fair enough.' },
                  { type: 'text', content: 'Still weird.' },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rc-06',
    author: 'MomSaidNoMoreForums',
    pointsLabel: '8.3k',
    points: 8300,
    ageLabel: '3 hr. ago',
    orderIndex: 19,
    blocks: [
      {
        type: 'text',
        content: 'My grandmother used to lose her mind whenever there was an eclipse.',
      },
      { type: 'text', content: 'She would close every curtain in the house.' },
      { type: 'text', content: 'One time I asked why.' },
      { type: 'text', content: 'She said:' },
      { type: 'text', content: '"To hide our souls from the abyss"' },
      { type: 'text', content: 'We all assumed it was some religious thing.' },
      { type: 'text', content: "She wasn't religious." },
    ],
    replies: [
      {
        id: 'rc-06-r1',
        author: 'ChronicLurker91',
        pointsLabel: '3.5k',
        points: 3500,
        ageLabel: '3 hr. ago',
        orderIndex: 20,
        blocks: [
          {
            type: 'text',
            content:
              "Grandma lore is always either completely harmless or the most horrifying sentence you've ever heard.",
          },
        ],
      },
    ],
  },
  {
    id: 'rc-07',
    author: 'ThirdEyeClosed',
    pointsLabel: '3.7k',
    points: 3700,
    ageLabel: '3 hr. ago',
    orderIndex: 21,
    blocks: [{ type: 'text', content: 'Does anyone remember people disappearing?' }],
    replies: [
      {
        id: 'rc-07-r1',
        author: 'BlueScreenPriest',
        pointsLabel: '6.3k',
        points: 6300,
        ageLabel: '3 hr. ago',
        orderIndex: 22,
        blocks: [{ type: 'text', content: "And we're officially off the rails." }],
        replies: [
          {
            id: 'rc-07-r2',
            author: 'ThirdEyeClosed',
            pointsLabel: '3.1k',
            points: 3100,
            ageLabel: '2 hr. ago',
            orderIndex: 23,
            blocks: [
              { type: 'text', content: "I'm serious." },
              {
                type: 'text',
                content:
                  'I remember having a neighbor named Nick.\nI talked with him often,  Then one morning the apartment was empty.\nPeople told me nobody had ever lived there. But I found an old photo years later.\nHe is standing beside me. Nobody in my family recognizes him.',
              },
            ],
            replies: [
              {
                id: 'rc-07-r3',
                author: 'BlueScreenPriest',
                pointsLabel: '4.4k',
                points: 4400,
                ageLabel: '2 hr. ago',
                orderIndex: 24,
                blocks: [{ type: 'text', content: 'You should probably post the photo then.' }],
                replies: [
                  {
                    id: 'rc-07-r4',
                    author: 'BlueScreenPriest',
                    pointsLabel: '7.5k',
                    points: 7500,
                    ageLabel: '2 hr. ago',
                    orderIndex: 25,
                    blocks: [{ type: 'text', content: 'Of course.' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rc-08',
    author: 'Noir_feather',
    pointsLabel: '824',
    points: 824,
    ageLabel: '2 hr. ago',
    orderIndex: 26,
    blocks: [{ type: 'text', content: "You're all remembering the ending." }],
    replies: [
      {
        id: 'rc-08-r1',
        author: 'softstatic',
        isOP: true,
        pointsLabel: '2.7k',
        points: 2700,
        ageLabel: '2 hr. ago',
        orderIndex: 27,
        blocks: [{ type: 'text', content: 'The ending of what?' }],
      },
    ],
  },
  {
    id: 'rc-09',
    author: 'Noir_feather',
    pointsLabel: '824',
    points: 824,
    ageLabel: '2 hr. ago',
    orderIndex: 28,
    blocks: [{ type: 'text', content: "You wouldn't remember, thats the point" }],
    replies: [
      {
        id: 'rc-09-r1',
        author: 'BlueScreenPriest',
        pointsLabel: '3.9k',
        points: 3900,
        ageLabel: '2 hr. ago',
        orderIndex: 29,
        blocks: [{ type: 'text', content: 'Oh good we got the cryptic ARG guy.' }],
        replies: [
          {
            id: 'rc-09-r2',
            author: 'Noir_feather',
            pointsLabel: '692',
            points: 692,
            ageLabel: '2 hr. ago',
            orderIndex: 30,
            blocks: [{ type: 'text', content: "It isn't an ARG." }],
            replies: [
              {
                id: 'rc-09-r3',
                author: 'softstatic',
                isOP: true,
                pointsLabel: '1.9k',
                points: 1900,
                ageLabel: '2 hr. ago',
                orderIndex: 31,
                blocks: [{ type: 'text', content: 'Okay, then what happened?' }],
                replies: [
                  {
                    id: 'rc-09-r4',
                    author: 'Noir_feather',
                    pointsLabel: '1.1k',
                    points: 1100,
                    ageLabel: '2 hr. ago',
                    orderIndex: 32,
                    blocks: [
                      {
                        type: 'text',
                        content:
                          'He tried to devour us, but it was stopped. Our way of living fueled him.',
                      },
                    ],
                    replies: [
                      {
                        id: 'rc-09-r5',
                        author: 'BlueScreenPriest',
                        pointsLabel: '2.8k',
                        points: 2800,
                        ageLabel: '2 hr. ago',
                        orderIndex: 33,
                        blocks: [{ type: 'text', content: 'Source: revealed to me in a dream.' }],
                        replies: [
                          {
                            id: 'rc-09-r6',
                            author: 'Noir_feather',
                            pointsLabel: '543',
                            points: 543,
                            ageLabel: '1 hr. ago',
                            orderIndex: 34,
                            blocks: [{ type: 'text', content: 'Essentially.' }],
                          },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rc-10',
    author: 'FormerSeminarian',
    pointsLabel: '4.1k',
    points: 4100,
    ageLabel: '1 hr. ago',
    orderIndex: 35,
    blocks: [
      {
        type: 'text',
        content: 'This is actually where the religious angle gets interesting.',
      },
      {
        type: 'text',
        content:
          "Let's say for the sake of argument that thousands of people really did witness something extraordinary. If almost nobody can accurately remember it afterward, then religion would inevitably form around the fragments.",
      },
      {
        type: 'text',
        content:
          'One group says it was God....Another says demons...Another says alien and another says mass hysteria.',
      },
      {
        type: 'text',
        content:
          'Eventually everyone is arguing about interpretations of an event none of them actually remembers.',
      },
    ],
    replies: [
      {
        id: 'rc-10-r1',
        author: 'CandleInTheRain',
        pointsLabel: '2.9k',
        points: 2900,
        ageLabel: '1 hr. ago',
        orderIndex: 36,
        blocks: [{ type: 'text', content: 'Which is basically religion with extra steps.' }],
        replies: [
          {
            id: 'rc-10-r2',
            author: 'FormerSeminarian',
            pointsLabel: '3.4k',
            points: 3400,
            ageLabel: '1 hr. ago',
            orderIndex: 37,
            blocks: [{ type: 'text', content: 'Or history.' }],
            replies: [
              {
                id: 'rc-10-r3',
                author: '[deleted]',
                isDeleted: true,
                points: null,
                ageLabel: '1 hr. ago',
                orderIndex: 38,
                blocks: [{ type: 'text', content: 'His name was Hakai.' }],
                replies: [
                  {
                    id: 'rc-10-r4',
                    author: 'PleaseTouchGrass',
                    pointsLabel: '4.2k',
                    points: 4200,
                    ageLabel: '54 min. ago',
                    orderIndex: 39,
                    blocks: [
                      { type: 'text', content: "Aaaaaand there's our monster name." },
                      { type: 'text', content: 'Thread complete.' },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rc-11',
    author: 'MissingTuesday',
    pointsLabel: '3.8k',
    points: 3800,
    ageLabel: '42 min. ago',
    orderIndex: 40,
    blocks: [
      { type: 'text', content: 'Okay. I hate this.' },
      {
        type: 'text',
        content: "I have never seen that word before.\nI don't know what it means.",
      },
      { type: 'text', content: 'But when I read **Hakai**, my first thought was:' },
      {
        type: 'text',
        content: '**"He\'s dead."**\nLike immediately. Not "who is that?" Not "weird name."',
      },
      { type: 'text', content: "Just: **He's dead.**" },
      { type: 'text', content: 'Why the hell would my brain do that?' },
    ],
    replies: [
      {
        id: 'rc-11-r1',
        author: 'PleaseTouchGrass',
        pointsLabel: '5.1k',
        points: 5100,
        ageLabel: '36 min. ago',
        orderIndex: 41,
        blocks: [
          { type: 'text', content: 'Suggestion.' },
          {
            type: 'text',
            content:
              'You read a spooky thread for twenty minutes and your brain filled in the blanks.',
          },
          { type: 'text', content: 'Close Reddit and go eat something.' },
        ],
        replies: [
          {
            id: 'rc-11-r2',
            author: 'MissingTuesday',
            pointsLabel: '2.6k',
            points: 2600,
            ageLabel: '29 min. ago',
            orderIndex: 42,
            blocks: [{ type: 'text', content: 'Honestly probably.' }],
            replies: [
              {
                id: 'rc-11-r3',
                author: 'softstatic',
                isOP: true,
                pointsLabel: '2.2k',
                points: 2200,
                ageLabel: '21 min. ago',
                orderIndex: 43,
                blocks: [
                  { type: 'text', content: '...' },
                  { type: 'text', content: 'That was my first thought too.' },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'rc-12',
    author: 'Noir_feather',
    pointsLabel: '391',
    points: 391,
    ageLabel: '12 min. ago',
    orderIndex: 44,
    blocks: [
      {
        type: 'text',
        content:
          "He is real. He came cuz of your inability to change as a society, but you all were saved. Next time, you won't be so lucky.",
      },
    ],
    replies: [
      {
        id: 'rc-12-r1',
        author: 'softstatic',
        isOP: true,
        pointsLabel: '1.5k',
        points: 1500,
        ageLabel: '4 min. ago',
        orderIndex: 45,
        blocks: [
          { type: 'text', content: 'You again.' },
          { type: 'text', content: 'Who are you?' },
        ],
      },
    ],
  },
];

export function countRedditComments(comments: RedditComment[]): number {
  return comments.reduce(
    (sum, c) => sum + 1 + (c.replies ? countRedditComments(c.replies) : 0),
    0,
  );
}

export function formatRedditScore(
  points: number | null,
  pointsLabel: string | undefined,
  delta: number,
): string {
  if (points === null) {
    if (delta === 0) return '';
    return String(delta);
  }
  if (delta === 0 && pointsLabel) return pointsLabel;
  const total = points + delta;
  if (Math.abs(total) >= 1000) {
    return `${(total / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return total.toLocaleString('en-US');
}
