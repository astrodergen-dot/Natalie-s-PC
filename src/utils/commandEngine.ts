import {
  CONDUIT_VIDEO_ID,
  CRIMINAL_VIDEO_ID,
  FREEBIRD_YRAM_VIDEO_ID,
  JOSUAN_VIDEO_ID,
  LOVE_VIDEO_ID,
  ONLY_HIM_VIDEO_ID,
  TORN_VIDEO_ID,
} from '../config/cloudflareVideos';
import { MARIE_WALLPAPER_ID } from '../data/defaults';
import { YOUR_WORLD_WILL_FAIL_TRACK_ID } from '../config/earpieceData';

export const CMD_DEFAULT_CWD = 'C:\\Users\\Natalie';
export const CMD_DEFAULT_PROMPT = `${CMD_DEFAULT_CWD}>`;

export const CMD_BANNER_LINES = [
  'Microsoft Windows [Version 10.0.2121]',
  '(c) Microsoft Corporation. All rights reserved.',
] as const;

export type TerminalLineKind = 'banner' | 'command' | 'output' | 'blank';

export interface TerminalLine {
  id: string;
  kind: TerminalLineKind;
  prompt?: string;
  text: string;
}

export interface TerminalSessionState {
  cwd: string;
  prompt: string;
  history: TerminalLine[];
  commandHistory: string[];
}

export interface CommandExecutionContext {
  session: TerminalSessionState;
  rawInput: string;
  command: string;
  args: string[];
}

export interface CommandResult {
  output?: string[];
  clear?: boolean;
  nextCwd?: string;
  nextPrompt?: string;
  redirectUrl?: string;
  videoId?: string;
  triggerGlitch?: 'odin';
  triggerMemorial?: 'jeb';
  triggerTimeLoop?: 'timeloop';
  triggerWhatYouWant?: boolean;
  triggerHakaiShatter?: boolean;
  setWallpaperId?: string;
  closeTab?: boolean;
  unlockTrackId?: string;
  debugAction?: 'reset-hidden-question' | 'relock-jeb-usb-videos';
}

export interface ProcessCommandOutcome {
  nextSession: TerminalSessionState;
  redirectUrl?: string;
  videoId?: string;
  triggerGlitch?: 'odin';
  triggerMemorial?: 'jeb';
  triggerTimeLoop?: 'timeloop';
  triggerWhatYouWant?: boolean;
  triggerHakaiShatter?: boolean;
  setWallpaperId?: string;
  closeTab?: boolean;
  unlockTrackId?: string;
  debugAction?: 'reset-hidden-question' | 'relock-jeb-usb-videos';
}

export type CommandHandler = (context: CommandExecutionContext) => CommandResult | void;
export type CommandRegistry = Record<string, CommandHandler>;

let lineCounter = 0;
function nextLineId(prefix: string): string {
  lineCounter += 1;
  return `${prefix}-${Date.now()}-${lineCounter}`;
}

export function createInitialTerminalSession(): TerminalSessionState {
  return {
    cwd: CMD_DEFAULT_CWD,
    prompt: CMD_DEFAULT_PROMPT,
    history: [
      { id: nextLineId('banner'), kind: 'banner', text: CMD_BANNER_LINES[0] },
      { id: nextLineId('banner'), kind: 'banner', text: CMD_BANNER_LINES[1] },
      { id: nextLineId('blank'), kind: 'blank', text: '' },
    ],
    commandHistory: [],
  };
}

const JANE_REDIRECT_URL = 'https://www.letras.com/the-long-faces/jane/significado.html';
const RICKROLL_REDIRECT_URL = 'https://youtu.be/QDia3e12czc?si=C3ztYCMRy9F_wmGe';

const VIDEO_TRIGGER_MAP: Record<string, string> = {
  // OnlyHim.mp4
  david: ONLY_HIM_VIDEO_ID,
  ashwood: ONLY_HIM_VIDEO_ID,
  wolf: ONLY_HIM_VIDEO_ID,
  'david ashwood': ONLY_HIM_VIDEO_ID,
  // Josuan.mp4
  josuan: JOSUAN_VIDEO_ID,
  abuse: JOSUAN_VIDEO_ID,
  // Torn.mp4
  tornado: TORN_VIDEO_ID,
  tornadoes: TORN_VIDEO_ID,
  indio: TORN_VIDEO_ID,
  seba: TORN_VIDEO_ID,
  sebastian: TORN_VIDEO_ID,
  // Freebird_Yram.mp4
  daiki: FREEBIRD_YRAM_VIDEO_ID,
  car: FREEBIRD_YRAM_VIDEO_ID,
  freebird: FREEBIRD_YRAM_VIDEO_ID,
  yram: FREEBIRD_YRAM_VIDEO_ID,
  // Criminal.mp4
  alfredo: CRIMINAL_VIDEO_ID,
  pasta: CRIMINAL_VIDEO_ID,
  criminal: CRIMINAL_VIDEO_ID,
  // Love.mp4
  love: LOVE_VIDEO_ID,
  // Conduit.mp4
  conduit: CONDUIT_VIDEO_ID,
};
const ODIN_GLITCH_PHRASES = new Set(['odin', 'daschund', 'dog', 'sausage', 'salchicha']);
const RICKROLL_PHRASES = new Set([
  'lore',
  'answers',
  'truth',
  'explained',
  'backstory',
  'canon',
  'revelation',
  'rick',
  'roll',
  'rickroll',
  'troll',
  'lol',
  'lmao',
  'analysis',
]);
const CLOSE_TAB_PHRASES = new Set(['monty', 'montrovi', 'ferali', 'alpha']);
const JEB_MEMORIAL_PHRASES = new Set([
  'jeb',
  'jebby',
  'jeb whistleflare',
  'whistleflare',
  'lover',
  'music',
  'death',
  'funeral',
  'raven',
  'feather',
  'black',
  'bird',
  'black bird',
]);
const MARIE_WALLPAPER_PHRASES = new Set([
  'marie',
  'marie leroux',
  'leroux',
  'wife',
  'warframe',
]);
const RAMZY_REPLY_PHRASES = new Set(['ramzy', 'rey', 'ramzy rey', 'ram']);
const RAMZY_REPLY_TEXT =
  'He is lucky to be alive, he should have died. He SHOULD die.';
const KIERAN_REPLY_PHRASES = new Set([
  'kieran',
  'kieran krane',
  'mantis',
  'krane',
  'k',
]);
const KIERAN_REPLY_TEXT =
  'He must be warned! He is liberation. He will pave a path to the new world';
const PROJECT_K_REPLY_PHRASES = new Set(['project k']);
const PROJECT_K_REPLY_TEXT = 'Its you, Kieran!';
const PROF_K_REPLY_PHRASES = new Set([
  'mr k',
  'professor k',
  'prof k',
  'dr. k',
]);
const PROF_K_REPLY_TEXT =
  'He was the smartest man of our generation, Professor Krane.';
const TIME_LOOP_PHRASES = new Set([
  'rex',
  'xanders',
  'rex xanders',
  'jose calderon',
  'calderon',
  'timeline',
  'timeloop',
  'remix',
  'kron',
  'gamma',
  'lord gamma',
  'noah',
  'ramirez',
  'noah ramirez',
]);
const PERFECT_WORLD_PHRASES = new Set(['perfect world']);
const HAKAI_SHATTER_PHRASES = new Set([
  'oye sabias que a los hijos de hakai les encanta la morcilla',
  'oye, sabias que a los hijos de hakai les encanta la morcilla?',
  'oye, sabias que a los hijos de hakai les encanta la morcilla',
  'oye sabias que a los hijos de hakai les encanta la morcilla?',
  "hey did you know that hakai's kids love blood sausage",
  "hey did you know that hakai's children love blood sausage",
  "hey did you know that hakai's children love black pudding",
  "hey, did you know that hakai's kids love black pudding",
]);
const CHARACTER_TEXT_REPLY_MAP: Record<string, string> = {
  // Draxel
  draxel: "I don't wanna face him when I tell him what I've uncovered...I'm sorry",
  // Violette
  violette: 'Her and Xavier are related I just know it...',
  violet: 'Her and Xavier are related I just know it...',
  // Xavier Montes
  xavier: "I don't like that guy",
  montes: "I don't like that guy",
  'xavier montes': "I don't like that guy",
  // Crys Jones
  crys: 'Everybody was kung fu fighting!',
  jones: 'Everybody was kung fu fighting!',
  'crys jones': 'Everybody was kung fu fighting!',
  deer: 'Everybody was kung fu fighting!',
  // Heather Masters
  heather: "Nat's BFF!",
  'heather masters': "Nat's BFF!",
  masters: "Nat's BFF!",
  // Tyson Quill
  tyson: 'hmm....bnnuy',
  quill: 'hmm....bnnuy',
  'tyson quill': 'hmm....bnnuy',
  // Andy Rivers
  andy: 'I owe everything to you, thank you so much for everything (from Fab)',
  'andy rivers': 'I owe everything to you, thank you so much for everything (from Fab)',
  rivers: 'I owe everything to you, thank you so much for everything (from Fab)',
  andrew: 'I owe everything to you, thank you so much for everything (from Fab)',
  // April 22
  'april 22': 'he loves to read',
  'april 22 2121': 'he loves to read',
};

/**
 * Registered Command Prompt commands.
 * Kept separate from the terminal UI component so new commands can be added cleanly.
 */
const DEFAULT_COMMAND_REGISTRY: CommandRegistry = {
  jane: ({ args }) => {
    if (args.length > 0) return;
    return {
      redirectUrl: JANE_REDIRECT_URL,
    };
  },
};

export interface ProcessCommandOptions {
  registry?: CommandRegistry;
}

export function processCommand(
  rawInput: string,
  session: TerminalSessionState,
  options: ProcessCommandOptions = {},
): ProcessCommandOutcome {
  const trimmed = rawInput.trim();
  const nextHistory: TerminalLine[] = [
    ...session.history,
    {
      id: nextLineId('cmd'),
      kind: 'command',
      prompt: session.prompt,
      text: rawInput,
    },
  ];

  const nextCommandHistory =
    trimmed.length > 0 ? [...session.commandHistory, rawInput] : session.commandHistory;

  if (trimmed.length === 0) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
    };
  }

  const normalizedPhrase = trimmed.toLowerCase().replace(/\s+/g, ' ');
  const matchedVideoId = Object.prototype.hasOwnProperty.call(VIDEO_TRIGGER_MAP, normalizedPhrase)
    ? VIDEO_TRIGGER_MAP[normalizedPhrase]
    : undefined;
  if (matchedVideoId) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      videoId: matchedVideoId,
    };
  }

  if (ODIN_GLITCH_PHRASES.has(normalizedPhrase)) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      triggerGlitch: 'odin',
    };
  }

  if (RICKROLL_PHRASES.has(normalizedPhrase)) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      redirectUrl: RICKROLL_REDIRECT_URL,
    };
  }

  if (CLOSE_TAB_PHRASES.has(normalizedPhrase)) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      closeTab: true,
    };
  }

  if (JEB_MEMORIAL_PHRASES.has(normalizedPhrase)) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      triggerMemorial: 'jeb',
    };
  }

  if (MARIE_WALLPAPER_PHRASES.has(normalizedPhrase)) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      setWallpaperId: MARIE_WALLPAPER_ID,
    };
  }

  if (RAMZY_REPLY_PHRASES.has(normalizedPhrase)) {
    return {
      nextSession: {
        ...session,
        history: [
          ...nextHistory,
          {
            id: nextLineId('out'),
            kind: 'output',
            text: RAMZY_REPLY_TEXT,
          },
        ],
        commandHistory: nextCommandHistory,
      },
    };
  }

  if (TIME_LOOP_PHRASES.has(normalizedPhrase)) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      triggerTimeLoop: 'timeloop',
    };
  }

  if (PERFECT_WORLD_PHRASES.has(normalizedPhrase)) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      unlockTrackId: YOUR_WORLD_WILL_FAIL_TRACK_ID,
    };
  }

  if (normalizedPhrase === 'what you want') {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      triggerWhatYouWant: true,
    };
  }

  const normalizedQuotePhrase = normalizedPhrase.replace(/[\u2018\u2019]/g, "'");
  if (HAKAI_SHATTER_PHRASES.has(normalizedQuotePhrase)) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      triggerHakaiShatter: true,
    };
  }

  if (normalizedPhrase === 'cd+') {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      debugAction: 'reset-hidden-question',
    };
  }

  if (normalizedPhrase === 'bnm+') {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      debugAction: 'relock-jeb-usb-videos',
    };
  }

  const matchedCharacterReply = Object.prototype.hasOwnProperty.call(
    CHARACTER_TEXT_REPLY_MAP,
    normalizedPhrase,
  )
    ? CHARACTER_TEXT_REPLY_MAP[normalizedPhrase]
    : undefined;
  const matchedTextReply =
    matchedCharacterReply ??
    (KIERAN_REPLY_PHRASES.has(normalizedPhrase)
      ? KIERAN_REPLY_TEXT
      : PROJECT_K_REPLY_PHRASES.has(normalizedPhrase)
        ? PROJECT_K_REPLY_TEXT
        : PROF_K_REPLY_PHRASES.has(normalizedPhrase)
          ? PROF_K_REPLY_TEXT
          : undefined);
  if (matchedTextReply) {
    return {
      nextSession: {
        ...session,
        history: [
          ...nextHistory,
          {
            id: nextLineId('out'),
            kind: 'output',
            text: matchedTextReply,
          },
        ],
        commandHistory: nextCommandHistory,
      },
    };
  }

  const registry = options.registry ?? DEFAULT_COMMAND_REGISTRY;
  const parts = trimmed.split(/\s+/);
  const command = parts[0].toLowerCase();
  const args = parts.slice(1);
  const handler = Object.prototype.hasOwnProperty.call(registry, command)
    ? registry[command]
    : undefined;

  if (!handler) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
    };
  }

  const result = handler({ session, rawInput, command, args });
  if (!result) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
    };
  }

  const nextCwd = result.nextCwd ?? session.cwd;
  const nextPrompt = result.nextPrompt ?? (result.nextCwd ? `${result.nextCwd}>` : session.prompt);

  if (result.clear) {
    return {
      nextSession: {
        cwd: nextCwd,
        prompt: nextPrompt,
        history: [],
        commandHistory: nextCommandHistory,
      },
      redirectUrl: result.redirectUrl,
      videoId: result.videoId,
    };
  }

  const appendedOutput: TerminalLine[] = (result.output ?? []).map((line) => ({
    id: nextLineId('out'),
    kind: 'output',
    text: line,
  }));

  return {
    nextSession: {
      cwd: nextCwd,
      prompt: nextPrompt,
      history: [...nextHistory, ...appendedOutput],
      commandHistory: nextCommandHistory,
    },
    redirectUrl: result.redirectUrl,
    videoId: result.videoId,
  };
}
