import { useEffect, useState } from 'react';
import { BatteryCharging, Moon, Sun, Volume2, VolumeX, Wifi } from 'lucide-react';
import type { ThemeMode, WindowState } from '../types/os';
import { AppIcon, StartLogoIcon } from './OSIcons';

interface TaskbarProps {
  windows: WindowState[];
  activeWindowId: string | null;
  isStartOpen: boolean;
  recycleBinHasItems: boolean;
  volume: number;
  theme: ThemeMode;
  onToggleStart: () => void;
  onToggleWindow: (windowId: string) => void;
  onVolumeChange: (volume: number) => void;
  onToggleTheme: () => void;
}

export function Taskbar({
  windows,
  activeWindowId,
  isStartOpen,
  recycleBinHasItems,
  volume,
  theme,
  onToggleStart,
  onToggleWindow,
  onVolumeChange,
  onToggleTheme,
}: TaskbarProps) {
  const [now, setNow] = useState(() => new Date());
  const [trayOpen, setTrayOpen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!trayOpen) return;
    const handlePointer = () => setTrayOpen(false);
    window.addEventListener('pointerdown', handlePointer);
    return () => window.removeEventListener('pointerdown', handlePointer);
  }, [trayOpen]);

  const timeLabel = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
  const dateLabel = now.toLocaleDateString([], {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <>
      {trayOpen && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="fixed bottom-[58px] right-3 z-[9000] w-[268px] rounded-2xl os-glass border border-white/55 dark:border-white/12 shadow-2xl p-4 animate-menu-pop text-slate-900 dark:text-slate-100"
        >
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="rounded-xl bg-blue-600 text-white px-3 py-2.5 flex items-center gap-2">
              <Wifi className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <div className="text-[12px] font-semibold leading-tight">Wi-Fi</div>
                <div className="text-[10.5px] opacity-85 truncate">HomeNet</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="rounded-xl bg-slate-900/6 dark:bg-white/10 hover:bg-slate-900/12 dark:hover:bg-white/16 px-3 py-2.5 flex items-center gap-2 text-left transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 shrink-0" />
              ) : (
                <Sun className="w-4 h-4 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-[12px] font-semibold leading-tight">Theme</div>
                <div className="text-[10.5px] text-slate-600 dark:text-slate-300 capitalize">
                  {theme}
                </div>
              </div>
            </button>
          </div>

          {/* Volume control */}
          <div className="flex items-center gap-2.5 px-1">
            <button
              type="button"
              onClick={() => onVolumeChange(volume === 0 ? 68 : 0)}
              aria-label={volume === 0 ? 'Unmute' : 'Mute'}
              className="p-1 rounded-md hover:bg-slate-900/8 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Volume"
              className="flex-1 accent-blue-600 cursor-pointer h-1.5"
            />
            <span className="text-[11.5px] font-mono tabular-nums w-7 text-right text-slate-600 dark:text-slate-300">
              {volume}
            </span>
          </div>

          <div className="mt-3.5 pt-3 border-t border-slate-900/10 dark:border-white/10 flex items-center justify-between text-[12px] text-slate-600 dark:text-slate-300 px-1">
            <div className="flex items-center gap-1.5">
              <BatteryCharging className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="tabular-nums font-medium">86%</span>
            </div>
            <span className="text-[11.5px] text-slate-500 dark:text-slate-400">Plugged in</span>
          </div>
        </div>
      )}

      <footer
        onPointerDown={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
        className="fixed bottom-0 left-0 right-0 h-12 z-[8500] os-glass border-t border-slate-900/10 dark:border-white/10 flex items-center justify-between px-2.5 text-slate-900 dark:text-slate-100"
      >
        {/* Left spacer for balanced desktop taskbar */}
        <div className="hidden md:block w-[160px]" aria-hidden="true" />

        {/* Center Start & open windows */}
        <div className="flex items-center gap-1 min-w-0 max-w-[calc(100vw-165px)] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={onToggleStart}
            aria-label="Start Menu"
            aria-expanded={isStartOpen}
            className={`w-10 h-9 shrink-0 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              isStartOpen
                ? 'bg-slate-900/12 dark:bg-white/16'
                : 'hover:bg-slate-900/8 dark:hover:bg-white/10'
            }`}
          >
            <StartLogoIcon className="w-5 h-5" />
          </button>

          {windows.length > 0 && (
            <div className="w-px h-5 bg-slate-900/12 dark:bg-white/14 mx-1 shrink-0" aria-hidden="true" />
          )}

          {windows.map((win) => {
            const isCurrent = activeWindowId === win.id && !win.isMinimized;
            return (
              <button
                key={win.id}
                type="button"
                onClick={() => onToggleWindow(win.id)}
                title={win.title}
                className={`relative h-9 px-2.5 rounded-lg flex items-center gap-2 transition-colors max-w-[168px] shrink-0 cursor-pointer ${
                  isCurrent
                    ? 'bg-white/80 dark:bg-white/14 shadow-sm'
                    : 'hover:bg-slate-900/7 dark:hover:bg-white/9'
                }`}
              >
                <AppIcon
                  appId={win.appId}
                  recycleBinHasItems={recycleBinHasItems}
                  className="w-4 h-4 shrink-0"
                />
                <span className="hidden sm:inline text-[12px] font-medium truncate">{win.title}</span>
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 h-[3px] rounded-full transition-all ${
                    isCurrent
                      ? 'w-4 bg-blue-600 dark:bg-blue-400'
                      : win.isMinimized
                        ? 'w-1.5 bg-slate-400 dark:bg-slate-500'
                        : 'w-2.5 bg-slate-500/70 dark:bg-slate-400/70'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Right System Tray & Clock */}
        <div className="flex items-center gap-0.5 shrink-0 md:min-w-[160px] justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setTrayOpen((prev) => !prev);
            }}
            aria-label="System tray"
            className={`h-9 px-2.5 rounded-lg flex items-center gap-2 transition-colors cursor-pointer ${
              trayOpen
                ? 'bg-slate-900/12 dark:bg-white/16'
                : 'hover:bg-slate-900/8 dark:hover:bg-white/10'
            }`}
          >
            <Wifi className="w-3.5 h-3.5" />
            {volume === 0 ? (
              <VolumeX className="w-3.5 h-3.5 opacity-75" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
            <BatteryCharging className="w-4 h-4" />
          </button>

          <div className="h-9 px-2.5 flex flex-col items-end justify-center leading-tight tabular-nums select-none">
            <span className="text-[11.5px] font-medium whitespace-nowrap">{timeLabel}</span>
            <span className="text-[10.5px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
              {dateLabel}
            </span>
          </div>
        </div>
      </footer>
    </>
  );
}
