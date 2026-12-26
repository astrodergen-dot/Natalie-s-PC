import { useEffect, useRef, useState } from 'react';
import type {
  ChangeEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  SyntheticEvent,
} from 'react';
import type { TerminalSessionState } from '../../utils/commandEngine';

interface CommandPromptAppProps {
  session: TerminalSessionState;
  draft: string;
  isActiveWindow: boolean;
  onDraftChange: (value: string) => void;
  onSubmitCommand: (rawInput: string) => void;
}

export function CommandPromptApp({
  session,
  draft,
  isActiveWindow,
  onDraftChange,
  onSubmitCommand,
}: CommandPromptAppProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isFocused, setIsFocused] = useState(false);
  const [cursorIndex, setCursorIndex] = useState(draft.length);

  // Sync caret position when draft changes externally or after submit
  useEffect(() => {
    setCursorIndex((prev) => Math.min(prev, draft.length));
  }, [draft]);

  // Focus input on mount (opening or restoring from minimized)
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const el = inputRef.current;
      if (el) {
        el.focus({ preventScroll: true });
        const len = el.value.length;
        el.setSelectionRange(len, len);
        setCursorIndex(len);
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Scroll to bottom whenever history grows
  useEffect(() => {
    const scroller = scrollContainerRef.current;
    if (scroller) {
      scroller.scrollTop = scroller.scrollHeight;
    }
  }, [session.history.length]);

  const focusTerminalInput = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      return;
    }
    const el = inputRef.current;
    if (el) {
      el.focus({ preventScroll: true });
      setCursorIndex(el.selectionStart ?? el.value.length);
    }
  };

  const handleContainerClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    focusTerminalInput();
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onDraftChange(e.target.value);
    setCursorIndex(e.target.selectionStart ?? e.target.value.length);
  };

  const handleSelect = (e: SyntheticEvent<HTMLInputElement>) => {
    const target = e.currentTarget;
    setCursorIndex(target.selectionStart ?? target.value.length);
  };

  const handleKeyDown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      onSubmitCommand(draft);
      setCursorIndex(0);
    }
  };

  const clampedCursor = Math.max(0, Math.min(cursorIndex, draft.length));
  const beforeCursor = draft.slice(0, clampedCursor);
  const charAtCursor = draft.slice(clampedCursor, clampedCursor + 1);
  const afterCursor = draft.slice(clampedCursor + 1);

  return (
    <div
      ref={scrollContainerRef}
      onClick={handleContainerClick}
      className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden bg-[#0C0C0C] text-[#CCCCCC] font-mono text-[13px] leading-[1.42] px-2.5 py-2 cursor-text select-text cmd-scroll"
      role="region"
      aria-label="Command Prompt terminal"
    >
      {/* Submitted history & initial Windows banner */}
      {session.history.map((line) => {
        if (line.kind === 'blank') {
          return (
            <div key={line.id} className="h-[1.42em]" aria-hidden="true">
              {' '}
            </div>
          );
        }

        if (line.kind === 'command') {
          return (
            <div key={line.id} className="whitespace-pre-wrap break-all text-[#F2F2F2]">
              <span>{line.prompt}</span>
              <span>{line.text}</span>
            </div>
          );
        }

        return (
          <div key={line.id} className="whitespace-pre-wrap break-all text-[#CCCCCC]">
            {line.text}
          </div>
        );
      })}

      {/* Active prompt row */}
      <div className="relative whitespace-pre-wrap break-all text-[#F2F2F2] min-h-[1.42em]">
        <span>{session.prompt}</span>
        <span>{beforeCursor}</span>
        {isFocused && isActiveWindow ? (
          <span
            className={
              charAtCursor
                ? 'inline-block min-w-[0.6em] bg-[#F2F2F2] text-[#0C0C0C] animate-cmd-cursor-bg'
                : 'inline-block w-[0.6em] h-[1.15em] align-text-bottom border-b-2 border-[#F2F2F2] animate-cmd-blink'
            }
            aria-hidden="true"
          >
            {charAtCursor}
          </span>
        ) : (
          <span
            className={
              charAtCursor
                ? 'inline-block border-b border-[#CCCCCC]/50'
                : 'inline-block w-[0.6em] h-[1.15em] align-text-bottom border-b-2 border-[#CCCCCC]/35'
            }
            aria-hidden="true"
          >
            {charAtCursor}
          </span>
        )}
        <span>{afterCursor}</span>

        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={handleChange}
          onSelect={handleSelect}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="Command Prompt input"
          className="absolute left-0 top-0 w-px h-px opacity-0 pointer-events-none"
        />
      </div>

      {/* Extra breathing room below active line for natural click target */}
      <div className="h-8" aria-hidden="true" />
    </div>
  );
}
