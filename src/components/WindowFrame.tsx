import { useRef } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import { Copy, Minus, Square, X } from 'lucide-react';
import type { WindowState } from '../types/os';
import { AppIcon } from './OSIcons';

interface WindowFrameProps {
  windowState: WindowState;
  isActive: boolean;
  recycleBinHasItems?: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (width: number, height: number) => void;
  keepMounted?: boolean;
  children: ReactNode;
}

export function WindowFrame({
  windowState,
  isActive,
  recycleBinHasItems = false,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  onResize,
  keepMounted = false,
  children,
}: WindowFrameProps) {
  const dragRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const resizeRef = useRef<{
    startX: number;
    startY: number;
    originW: number;
    originH: number;
  } | null>(null);

  if (windowState.isMinimized && !keepMounted) {
    return null;
  }

  const handleTitlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.button !== 0) return;
    onFocus();
    if (windowState.isMaximized) return;

    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: windowState.x,
      originY: windowState.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTitlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const maxX = Math.max(0, window.innerWidth - 120);
    const maxY = Math.max(0, window.innerHeight - 86);
    const nextX = Math.max(-windowState.width + 120, Math.min(maxX, dragRef.current.originX + dx));
    const nextY = Math.max(0, Math.min(maxY, dragRef.current.originY + dy));
    onMove(nextX, nextY);
  };

  const handleTitlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (dragRef.current) {
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleResizePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (windowState.isMaximized || e.button !== 0) return;
    e.stopPropagation();
    onFocus();
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originW: windowState.width,
      originH: windowState.height,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!resizeRef.current) return;
    const dx = e.clientX - resizeRef.current.startX;
    const dy = e.clientY - resizeRef.current.startY;
    const maxW = window.innerWidth - windowState.x;
    const maxH = window.innerHeight - 48 - windowState.y;
    const nextW = Math.max(windowState.minWidth, Math.min(maxW, resizeRef.current.originW + dx));
    const nextH = Math.max(windowState.minHeight, Math.min(maxH, resizeRef.current.originH + dy));
    onResize(nextW, nextH);
  };

  const handleResizePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (resizeRef.current) {
      resizeRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const frameStyle = windowState.isMinimized
    ? {
        left: -12000,
        top: 0,
        width: windowState.width,
        height: windowState.height,
        zIndex: -1,
        opacity: 0,
        pointerEvents: 'none' as const,
      }
    : windowState.isMaximized
      ? {
          left: 0,
          top: 0,
          width: '100vw',
          height: 'calc(100vh - 48px)',
          zIndex: windowState.zIndex,
        }
      : {
          left: windowState.x,
          top: windowState.y,
          width: windowState.width,
          height: windowState.height,
          zIndex: windowState.zIndex,
        };

  return (
    <div
      style={frameStyle}
      aria-hidden={windowState.isMinimized || undefined}
      onPointerDown={() => {
        if (!isActive && !windowState.isMinimized) onFocus();
      }}
      className={`fixed flex flex-col overflow-hidden bg-slate-50 dark:bg-[#141923] text-slate-900 dark:text-slate-100 transition-shadow duration-150 ${
        windowState.isMinimized ? '' : 'animate-window-open'
      } ${
        windowState.isMaximized ? 'rounded-none' : 'rounded-xl'
      } ${isActive ? 'os-window-shadow-active' : 'os-window-shadow-inactive'}`}
    >
      {/* Title Bar */}
      <div
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onDoubleClick={(e) => {
          if (!(e.target as HTMLElement).closest('button')) {
            onToggleMaximize();
          }
        }}
        className={`h-10 shrink-0 flex items-center justify-between pl-3.5 pr-1 select-none border-b transition-colors ${
          isActive
            ? 'bg-white/95 dark:bg-[#1a212e] border-slate-200/90 dark:border-white/10'
            : 'bg-slate-100/95 dark:bg-[#151b26] border-slate-200/70 dark:border-white/7 text-slate-500 dark:text-slate-400'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <AppIcon
            appId={windowState.appId}
            recycleBinHasItems={recycleBinHasItems}
            className="w-4 h-4 shrink-0"
          />
          <span className="text-[12.5px] font-semibold truncate">{windowState.title}</span>
        </div>

        <div className="flex items-center h-full shrink-0">
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimize"
            className="w-11 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/75 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            aria-label={windowState.isMaximized ? 'Restore' : 'Maximize'}
            className="w-11 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200/75 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {windowState.isMaximized ? (
              <Copy className="w-3 h-3 -scale-x-100" />
            ) : (
              <Square className="w-3 h-3" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-red-500 hover:text-white transition-colors cursor-pointer rounded-tr-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* App Content */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-white dark:bg-[#141923]">
        {children}
      </div>

      {/* Bottom-right resize grip */}
      {!windowState.isMaximized && (
        <div
          onPointerDown={handleResizePointerDown}
          onPointerMove={handleResizePointerMove}
          onPointerUp={handleResizePointerUp}
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-4 h-4 cursor-nwse-resize z-20"
        />
      )}
    </div>
  );
}
