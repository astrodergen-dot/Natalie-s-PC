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

/**
 * Intentionally empty command registry for the initial Command Prompt version.
 * Future commands (e.g., help, dir, cd, type, cls) can be registered here
 * without modifying the terminal UI component.
 */
const DEFAULT_COMMAND_REGISTRY: CommandRegistry = {};

export interface ProcessCommandOptions {
  registry?: CommandRegistry;
}

export function processCommand(
  rawInput: string,
  session: TerminalSessionState,
  options: ProcessCommandOptions = {},
): TerminalSessionState {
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
      ...session,
      history: nextHistory,
      commandHistory: nextCommandHistory,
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
      ...session,
      history: nextHistory,
      commandHistory: nextCommandHistory,
    };
  }

  const result = handler({ session, rawInput, command, args });
  if (!result) {
    return {
      ...session,
      history: nextHistory,
      commandHistory: nextCommandHistory,
    };
  }

  const nextCwd = result.nextCwd ?? session.cwd;
  const nextPrompt = result.nextPrompt ?? (result.nextCwd ? `${result.nextCwd}>` : session.prompt);

  if (result.clear) {
    return {
      cwd: nextCwd,
      prompt: nextPrompt,
      history: [],
      commandHistory: nextCommandHistory,
    };
  }

  const appendedOutput: TerminalLine[] = (result.output ?? []).map((line) => ({
    id: nextLineId('out'),
    kind: 'output',
    text: line,
  }));

  return {
    cwd: nextCwd,
    prompt: nextPrompt,
    history: [...nextHistory, ...appendedOutput],
    commandHistory: nextCommandHistory,
  };
}
