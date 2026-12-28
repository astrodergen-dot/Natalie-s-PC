import {
  CRIMINAL_VIDEO_ID,
  FREEBIRD_YRAM_VIDEO_ID,
  JOSUAN_VIDEO_ID,
  LOVE_VIDEO_ID,
  ONLY_HIM_VIDEO_ID,
  TORN_VIDEO_ID,
} from '../config/cloudflareVideos';
import { MARIE_WALLPAPER_ID } from '../data/defaults';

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
  setWallpaperId?: string;
  closeTab?: boolean;
}

export interface ProcessCommandOutcome {
  nextSession: TerminalSessionState;
  redirectUrl?: string;
  videoId?: string;
  triggerGlitch?: 'odin';
  triggerMemorial?: 'jeb';
  setWallpaperId?: string;
  closeTab?: boolean;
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
