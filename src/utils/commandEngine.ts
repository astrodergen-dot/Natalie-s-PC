import { ONLY_HIM_VIDEO_ID } from '../config/cloudflareVideos';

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
  closeTab?: boolean;
}

export interface ProcessCommandOutcome {
  nextSession: TerminalSessionState;
  redirectUrl?: string;
  videoId?: string;
  triggerGlitch?: 'odin';
  triggerMemorial?: 'jeb';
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

const ONLY_HIM_PHRASES = new Set(['david', 'ashwood', 'wolf', 'david ashwood']);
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
  if (ONLY_HIM_PHRASES.has(normalizedPhrase)) {
    return {
      nextSession: {
        ...session,
        history: nextHistory,
        commandHistory: nextCommandHistory,
      },
      videoId: ONLY_HIM_VIDEO_ID,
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
