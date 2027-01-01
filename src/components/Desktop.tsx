import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FolderOpen, FolderPlus, Lock, Moon, Palette, Sun } from 'lucide-react';
import {
  APP_DEFINITIONS,
  BROWSER_ENABLED,
  DESKTOP_SHORTCUTS,
  ROOT_FOLDER_ID,
  USB_DRIVE_ID,
  USB_DRIVE_LABEL,
} from '../data/defaults';
import type {
  AppId,
  FSNode,
  HiddenQuestionState,
  NoteItem,
  OSSettings,
  ToastMessage,
  TrashEntry,
  WallpaperPreset,
  WindowPayload,
  WindowState,
} from '../types/os';
import { BrowserApp } from './apps/BrowserApp';
import { CommandPromptApp } from './apps/CommandPromptApp';
import { EarpieceApp } from './apps/EarpieceApp';
import { FileExplorer } from './apps/FileExplorer';
import { NotesApp } from './apps/NotesApp';
import { RecycleBinApp } from './apps/RecycleBinApp';
import { SettingsApp } from './apps/SettingsApp';
import { VideoPlayerApp } from './apps/VideoPlayerApp';
import {
  createInitialTerminalSession,
  processCommand,
} from '../utils/commandEngine';
import type { TerminalSessionState } from '../utils/commandEngine';
import {
  JEB_MEMORIAL_DURATION_MS,
  SCARY_GLITCH_DURATION_MS,
  TIME_LOOP_DURATION_MS,
  startScaryAudioSequence,
  startTimeLoopAudioOnce,
  startWeirdAudioOnce,
} from '../utils/scaryAudio';
import { createGlassAudioController } from '../utils/glassAudio';
import type { GlassAudioController } from '../utils/glassAudio';
import { ContextMenu } from './ContextMenu';
import type { ContextMenuEntry } from './ContextMenu';
import { HakaiShatterOverlay } from './HakaiShatterOverlay';
import { JebMemorialOverlay } from './JebMemorialOverlay';
import { AppEarpieceIcon, AppIcon, AppUsbDriveIcon } from './OSIcons';
import { ScaryGlitchOverlay } from './ScaryGlitchOverlay';
import { StartMenu } from './StartMenu';
import { Taskbar } from './Taskbar';
import { TimeLoopOverlay } from './TimeLoopOverlay';
import { WhatYouWantOverlay } from './WhatYouWantOverlay';
import { WindowFrame } from './WindowFrame';

const WHAT_YOU_WANT_DURATION_MS = 5000;

function EjectIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 5L5.5 13.5H18.5L12 5Z" />
      <line x1="5.5" y1="18.5" x2="18.5" y2="18.5" />
    </svg>
  );
}

interface DesktopProps {
  wallpaper: WallpaperPreset;
  fsNodes: FSNode[];
  isUsbConnected: boolean;
  trash: TrashEntry[];
  notes: NoteItem[];
  settings: OSSettings;
  unlockedEarpieceTrackIds: string[];
  hiddenQuestionState: HiddenQuestionState;
  jebUnlockedUsbVideoIds: string[];
  whatYouWantUsed: boolean;
  windows: WindowState[];
  activeWindowId: string | null;
  toasts: ToastMessage[];
  onLock: () => void;
  onConnectUsb: () => void;
  onEjectUsb: () => void;
  onOpenVideo: (videoId: string) => void;
  onNotify: (text: string, tone?: 'neutral' | 'error' | 'success') => void;
  onOpenApp: (appId: AppId, payload?: WindowPayload) => void;
  onFocusWindow: (windowId: string) => void;
  onCloseWindow: (windowId: string) => void;
  onMinimizeWindow: (windowId: string) => void;
  onToggleMaximizeWindow: (windowId: string) => void;
  onMoveWindow: (windowId: string, x: number, y: number) => void;
  onResizeWindow: (windowId: string, width: number, height: number) => void;
  onToggleTaskbarWindow: (windowId: string) => void;
  onUpdateWindowTitle: (windowId: string, title: string) => void;
  onCreateFolder: (parentId: string, desiredName?: string) => FSNode | null;
  onRenameNode: (nodeId: string, rawName: string) => { ok: true; name: string } | { ok: false; error: string };
  onDeleteNode: (nodeId: string) => void;
  onRestoreTrash: (trashId: string) => void;
  onPermanentDeleteTrash: (trashId: string) => void;
  onEmptyRecycleBin: () => void;
  onCreateNote: () => NoteItem;
  onUpdateNote: (id: string, patch: Partial<Pick<NoteItem, 'title' | 'content'>>) => void;
  onDeleteNote: (id: string) => void;
  onUpdateSettings: (patch: Partial<OSSettings>) => void;
  onUnlockEarpieceTrack: (trackId: string) => void;
  onUpdateHiddenQuestionState: (next: HiddenQuestionState) => void;
  onUnlockAllJebUsbVideos: () => void;
  onMarkWhatYouWantUsed: () => void;
  onResetHiddenQuestion: () => void;
  onRelockJebUsbVideos: () => void;
  onResetOSData: () => void;
}

export function Desktop({
  wallpaper,
  fsNodes,
  isUsbConnected,
  trash,
  notes,
  settings,
  unlockedEarpieceTrackIds,
  hiddenQuestionState,
  jebUnlockedUsbVideoIds,
  whatYouWantUsed,
  windows,
  activeWindowId,
  toasts,
  onLock,
  onConnectUsb,
  onEjectUsb,
  onOpenVideo,
  onNotify,
  onOpenApp,
  onFocusWindow,
  onCloseWindow,
  onMinimizeWindow,
  onToggleMaximizeWindow,
  onMoveWindow,
  onResizeWindow,
  onToggleTaskbarWindow,
  onUpdateWindowTitle,
  onCreateFolder,
  onRenameNode,
  onDeleteNode,
  onRestoreTrash,
  onPermanentDeleteTrash,
  onEmptyRecycleBin,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onUpdateSettings,
  onUnlockEarpieceTrack,
  onUpdateHiddenQuestionState,
  onUnlockAllJebUsbVideos,
  onMarkWhatYouWantUsed,
  onResetHiddenQuestion,
  onRelockJebUsbVideos,
  onResetOSData,
}: DesktopProps) {
  const [selectedShortcut, setSelectedShortcut] = useState<string | null>(null);
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [cmdSession, setCmdSession] = useState<TerminalSessionState>(() =>
    createInitialTerminalSession(),
  );
  const [cmdDraft, setCmdDraft] = useState('');
  const [activeOverlay, setActiveOverlay] = useState<
    'none' | 'odin' | 'jeb' | 'timeloop' | 'what-you-want' | 'hakai-shatter'
  >('none');
  const overlayTimerRef = useRef<number | null>(null);
  const stopOverlayAudioRef = useRef<(() => void) | null>(null);
  const glassAudioRef = useRef<GlassAudioController | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    shortcutAppId: AppId | null;
    isUsbShortcut?: boolean;
  } | null>(null);

  const stopActiveOverlay = useCallback(() => {
    if (overlayTimerRef.current !== null) {
      window.clearTimeout(overlayTimerRef.current);
      overlayTimerRef.current = null;
    }
    if (stopOverlayAudioRef.current) {
      stopOverlayAudioRef.current();
      stopOverlayAudioRef.current = null;
    }
    if (glassAudioRef.current) {
      glassAudioRef.current.dispose();
      glassAudioRef.current = null;
    }
    setActiveOverlay('none');
  }, []);

  const closeCurrentTab = useCallback(() => {
    try {
      window.close();
    } catch {
      // Ignore close rejection from browser security policy
    }
    window.setTimeout(() => {
      if (!window.closed) {
        window.location.replace('about:blank');
      }
    }, 100);
  }, []);

  const triggerGlitchSequence = useCallback(() => {
    stopActiveOverlay();
    setIsStartOpen(false);
    setContextMenu(null);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    stopOverlayAudioRef.current = startScaryAudioSequence(
      SCARY_GLITCH_DURATION_MS,
      settings.volume,
    );
    setActiveOverlay('odin');
    overlayTimerRef.current = window.setTimeout(() => {
      stopActiveOverlay();
    }, SCARY_GLITCH_DURATION_MS);
  }, [settings.volume, stopActiveOverlay]);

  const triggerJebMemorialSequence = useCallback(() => {
    stopActiveOverlay();
    setIsStartOpen(false);
    setContextMenu(null);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    stopOverlayAudioRef.current = startWeirdAudioOnce(settings.volume);
    setActiveOverlay('jeb');
    overlayTimerRef.current = window.setTimeout(() => {
      stopActiveOverlay();
    }, JEB_MEMORIAL_DURATION_MS);
  }, [settings.volume, stopActiveOverlay]);

  const triggerTimeLoopSequence = useCallback(() => {
    stopActiveOverlay();
    setIsStartOpen(false);
    setContextMenu(null);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    stopOverlayAudioRef.current = startTimeLoopAudioOnce(settings.volume);
    setActiveOverlay('timeloop');
    overlayTimerRef.current = window.setTimeout(() => {
      stopActiveOverlay();
    }, TIME_LOOP_DURATION_MS);
  }, [settings.volume, stopActiveOverlay]);

  const triggerWhatYouWantSequence = useCallback(() => {
    if (whatYouWantUsed) return;
    onMarkWhatYouWantUsed();
    stopActiveOverlay();
    setIsStartOpen(false);
    setContextMenu(null);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setActiveOverlay('what-you-want');
    overlayTimerRef.current = window.setTimeout(() => {
      stopActiveOverlay();
    }, WHAT_YOU_WANT_DURATION_MS);
  }, [whatYouWantUsed, onMarkWhatYouWantUsed, stopActiveOverlay]);

  const triggerHakaiShatterSequence = useCallback(
    (cmdWindowId: string) => {
      stopActiveOverlay();
      setIsStartOpen(false);
      setContextMenu(null);
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      // Close Command Prompt immediately
      onCloseWindow(cmdWindowId);
      // Create AudioContext synchronously inside user gesture so delayed cracks/explosion work reliably
      const controller = createGlassAudioController(settings.volume);
      glassAudioRef.current = controller;
      controller.playCrack(1);
      setActiveOverlay('hakai-shatter');
    },
    [onCloseWindow, settings.volume, stopActiveOverlay],
  );

  useEffect(() => {
    return () => {
      stopActiveOverlay();
    };
  }, [stopActiveOverlay]);

  useEffect(() => {
    setBgFailed(false);
  }, [wallpaper.src]);

  useEffect(() => {
    if (!isUsbConnected && selectedShortcut === USB_DRIVE_ID) {
      setSelectedShortcut(null);
    }
  }, [isUsbConnected, selectedShortcut]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (activeOverlay !== 'none') {
        return;
      }

      if (e.key === 'Escape') {
        setIsStartOpen(false);
        setContextMenu(null);
        return;
      }

      // Check if user is typing in an editable control
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toUpperCase();
      const isEditable =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(target?.isContentEditable) ||
        Boolean(target?.closest?.('[contenteditable="true"]'));

      if (
        !isEditable &&
        !e.repeat &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'q'
      ) {
        e.preventDefault();
        onConnectUsb();
        return;
      }

      if (e.key === 'Enter' && selectedShortcut && !activeWindowId && !isStartOpen) {
        if (selectedShortcut === USB_DRIVE_ID) {
          onOpenApp('files', { folderId: USB_DRIVE_ID, navNonce: Date.now() });
        } else {
          onOpenApp(selectedShortcut as AppId);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeOverlay, selectedShortcut, activeWindowId, isStartOpen, onOpenApp, onConnectUsb]);

  const folderCount = useMemo(
    () =>
      fsNodes.filter(
        (n) => n.type === 'folder' && n.id !== ROOT_FOLDER_ID && !n.readOnly,
      ).length,
    [fsNodes],
  );

  const isLightWallpaper = wallpaper.iconLabelTone === 'light';
  const recycleBinHasItems = trash.length > 0;

  const contextMenuItems: ContextMenuEntry[] = useMemo(() => {
    if (!contextMenu) return [];
    if (contextMenu.isUsbShortcut) {
      return [
        {
          id: 'open-usb-desktop',
          label: 'Open',
          icon: <FolderOpen className="w-4 h-4" />,
          onSelect: () => onOpenApp('files', { folderId: USB_DRIVE_ID, navNonce: Date.now() }),
        },
        { type: 'separator', id: 'sep-usb-d' },
        {
          id: 'eject-usb-desktop',
          label: 'Eject',
          icon: <EjectIcon className="w-4 h-4" />,
          onSelect: onEjectUsb,
        },
      ];
    }

    if (contextMenu.shortcutAppId) {
      const targetId = contextMenu.shortcutAppId;
      return [
        {
          id: 'open-shortcut',
          label: `Open ${APP_DEFINITIONS[targetId].label}`,
          icon: <FolderOpen className="w-4 h-4" />,
          onSelect: () => onOpenApp(targetId),
        },
      ];
    }

    const desktopFolder = fsNodes.find((n) => n.id === 'folder-desktop');
    const targetParent = desktopFolder ? desktopFolder.id : ROOT_FOLDER_ID;

    return [
      {
        id: 'open-files',
        label: 'Open File Explorer',
        icon: <FolderOpen className="w-4 h-4" />,
        onSelect: () => onOpenApp('files'),
      },
      {
        id: 'new-folder-desktop',
        label: 'New Folder',
        icon: <FolderPlus className="w-4 h-4" />,
        onSelect: () => {
          onCreateFolder(targetParent, 'New Folder');
          onOpenApp('files', { folderId: targetParent, navNonce: Date.now() });
        },
      },
      { type: 'separator', id: 'sep-d1' },
      {
        id: 'personalize',
        label: 'Personalize',
        icon: <Palette className="w-4 h-4" />,
        onSelect: () => onOpenApp('settings'),
      },
      {
        id: 'toggle-theme',
        label: settings.theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode',
        icon: settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
        onSelect: () => onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' }),
      },
      { type: 'separator', id: 'sep-d2' },
      {
        id: 'lock',
        label: 'Lock',
        icon: <Lock className="w-4 h-4" />,
        onSelect: onLock,
      },
    ];
  }, [
    contextMenu,
    fsNodes,
    onCreateFolder,
    onOpenApp,
    onEjectUsb,
    settings.theme,
    onUpdateSettings,
    onLock,
  ]);

  return (
    <div
      className="fixed inset-0 overflow-hidden animate-desktop-enter select-none"
      style={{ background: wallpaper.fallbackGradient }}
      onPointerDown={() => {
        setSelectedShortcut(null);
        setIsStartOpen(false);
        setContextMenu(null);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        setIsStartOpen(false);
        setContextMenu({ x: e.clientX, y: e.clientY, shortcutAppId: null });
      }}
    >
      {/* Desktop Wallpaper */}
      {!bgFailed && (
        <img
          src={wallpaper.src}
          alt={wallpaper.name}
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-500 ${
            wallpaper.fit === 'contain' ? 'object-contain object-bottom' : 'object-cover'
          }`}
        />
      )}

      {/* Subtle left-edge scrim for icon readability */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none ${
          isLightWallpaper
            ? 'bg-gradient-to-r from-white/20 via-transparent to-transparent'
            : 'bg-gradient-to-r from-slate-950/32 via-transparent to-transparent'
        }`}
      />

      {/* Desktop Shortcuts arranged vertically on the left */}
      <div className="relative z-10 p-3.5 pb-16 h-full w-fit flex flex-col flex-wrap content-start gap-1.5">
        {DESKTOP_SHORTCUTS.map((appId) => {
          const def = APP_DEFINITIONS[appId];
          const isSelected = selectedShortcut === appId;
          const isUnavailable = appId === 'browser' && !BROWSER_ENABLED;
          return (
            <button
              key={appId}
              type="button"
              title={isUnavailable ? 'Currently unavailable' : undefined}
              aria-disabled={isUnavailable || undefined}
              onPointerDown={(e) => {
                e.stopPropagation();
                setSelectedShortcut(appId);
                setIsStartOpen(false);
                setContextMenu(null);
              }}
              onDoubleClick={(e) => {
                e.stopPropagation();
                onOpenApp(appId);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setSelectedShortcut(appId);
                setIsStartOpen(false);
                setContextMenu({ x: e.clientX, y: e.clientY, shortcutAppId: appId });
              }}
              className={`w-[86px] px-1.5 py-2.5 rounded-lg flex flex-col items-center gap-1.5 border transition-colors cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                isUnavailable ? 'opacity-60' : ''
              } ${
                isSelected
                  ? isLightWallpaper
                    ? 'bg-slate-900/14 border-slate-900/22 backdrop-blur-[4px]'
                    : 'bg-white/20 border-white/32 backdrop-blur-[4px]'
                  : isLightWallpaper
                    ? 'border-transparent hover:bg-slate-900/8'
                    : 'border-transparent hover:bg-white/12'
              }`}
            >
              <AppIcon
                appId={appId}
                recycleBinHasItems={recycleBinHasItems}
                className="w-11 h-11 drop-shadow-[0_3px_8px_rgba(0,0,0,0.28)] pointer-events-none"
              />
              <span
                className={`text-[12px] font-medium text-center leading-tight line-clamp-2 ${
                  isLightWallpaper ? 'os-icon-label-light' : 'os-icon-label-dark'
                }`}
              >
                {def.label}
              </span>
            </button>
          );
        })}

        {isUsbConnected && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              setSelectedShortcut(USB_DRIVE_ID);
              setIsStartOpen(false);
              setContextMenu(null);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              onOpenApp('files', { folderId: USB_DRIVE_ID, navNonce: Date.now() });
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setSelectedShortcut(USB_DRIVE_ID);
              setIsStartOpen(false);
              setContextMenu({
                x: e.clientX,
                y: e.clientY,
                shortcutAppId: null,
                isUsbShortcut: true,
              });
            }}
            className={`w-[86px] px-1.5 py-2.5 rounded-lg flex flex-col items-center gap-1.5 border transition-colors cursor-default animate-window-open focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
              selectedShortcut === USB_DRIVE_ID
                ? isLightWallpaper
                  ? 'bg-slate-900/14 border-slate-900/22 backdrop-blur-[4px]'
                  : 'bg-white/20 border-white/32 backdrop-blur-[4px]'
                : isLightWallpaper
                  ? 'border-transparent hover:bg-slate-900/8'
                  : 'border-transparent hover:bg-white/12'
            }`}
          >
            <AppUsbDriveIcon className="w-11 h-11 drop-shadow-[0_3px_8px_rgba(0,0,0,0.28)] pointer-events-none" />
            <span
              className={`text-[12px] font-medium text-center leading-tight line-clamp-2 ${
                isLightWallpaper ? 'os-icon-label-light' : 'os-icon-label-dark'
              }`}
            >
              {USB_DRIVE_LABEL}
            </span>
          </button>
        )}
      </div>

      {/* Windows Layer */}
      {windows.map((win) => (
        <WindowFrame
          key={win.id}
          windowState={win}
          isActive={activeWindowId === win.id}
          recycleBinHasItems={recycleBinHasItems}
          onFocus={() => onFocusWindow(win.id)}
          onClose={() => onCloseWindow(win.id)}
          onMinimize={() => onMinimizeWindow(win.id)}
          onToggleMaximize={() => onToggleMaximizeWindow(win.id)}
          onMove={(x, y) => onMoveWindow(win.id, x, y)}
          onResize={(w, h) => onResizeWindow(win.id, w, h)}
          keepMounted={win.appId === 'earpiece'}
        >
          {win.appId === 'files' && (
            <FileExplorer
              fsNodes={fsNodes}
              isUsbConnected={isUsbConnected}
              showHiddenFiles={settings.showHiddenFiles}
              recycleBinCount={trash.length}
              initialFolderId={win.payload?.folderId}
              navNonce={win.payload?.navNonce}
              onUpdateTitle={(title) => onUpdateWindowTitle(win.id, title)}
              onCreateFolder={onCreateFolder}
              onRenameNode={onRenameNode}
              onDeleteNode={onDeleteNode}
              onOpenRecycleBin={() => onOpenApp('recycle-bin')}
              onOpenVideo={onOpenVideo}
              onEjectUsb={onEjectUsb}
              onNotify={onNotify}
            />
          )}

          {win.appId === 'video-player' && (
            <VideoPlayerApp
              videoId={win.payload?.videoId}
              replayNonce={win.payload?.navNonce}
              initialVolume={settings.volume}
              unlockedVideoIds={jebUnlockedUsbVideoIds}
              onClose={() => onCloseWindow(win.id)}
              onUpdateTitle={(title) => onUpdateWindowTitle(win.id, title)}
            />
          )}

          {win.appId === 'recycle-bin' && (
            <RecycleBinApp
              items={trash}
              onRestore={onRestoreTrash}
              onPermanentDelete={onPermanentDeleteTrash}
              onEmptyBin={onEmptyRecycleBin}
            />
          )}

          {win.appId === 'browser' && BROWSER_ENABLED && (
            <BrowserApp
              systemVolume={settings.volume}
              hiddenQuestionState={hiddenQuestionState}
              onUpdateHiddenQuestionState={onUpdateHiddenQuestionState}
              onUnlockAllJebUsbVideos={onUnlockAllJebUsbVideos}
            />
          )}

          {win.appId === 'earpiece' && (
            <EarpieceApp
              systemVolume={settings.volume}
              unlockedTrackIds={unlockedEarpieceTrackIds}
            />
          )}

          {win.appId === 'notes' && (
            <NotesApp
              notes={notes}
              onCreateNote={onCreateNote}
              onUpdateNote={onUpdateNote}
              onDeleteNote={onDeleteNote}
            />
          )}

          {win.appId === 'settings' && (
            <SettingsApp
              settings={settings}
              folderCount={folderCount}
              noteCount={notes.length}
              trashCount={trash.length}
              onUpdateSettings={onUpdateSettings}
              onResetOSData={onResetOSData}
            />
          )}

          {win.appId === 'cmd' && (
            <CommandPromptApp
              session={cmdSession}
              draft={cmdDraft}
              isActiveWindow={activeWindowId === win.id}
              onDraftChange={setCmdDraft}
              onSubmitCommand={(rawInput) => {
                const {
                  nextSession,
                  redirectUrl,
                  videoId,
                  triggerGlitch,
                  triggerMemorial,
                  triggerTimeLoop,
                  triggerWhatYouWant,
                  triggerHakaiShatter,
                  setWallpaperId,
                  closeTab,
                  unlockTrackId,
                  debugAction,
                } = processCommand(rawInput, cmdSession);
                setCmdSession(nextSession);
                setCmdDraft('');
                if (debugAction === 'reset-hidden-question') {
                  onResetHiddenQuestion();
                  return;
                }
                if (debugAction === 'relock-jeb-usb-videos') {
                  onRelockJebUsbVideos();
                  return;
                }
                if (closeTab) {
                  closeCurrentTab();
                  return;
                }
                if (setWallpaperId) {
                  onUpdateSettings({ wallpaperId: setWallpaperId });
                  return;
                }
                if (triggerGlitch === 'odin') {
                  triggerGlitchSequence();
                  return;
                }
                if (triggerMemorial === 'jeb') {
                  triggerJebMemorialSequence();
                  return;
                }
                if (triggerTimeLoop === 'timeloop') {
                  triggerTimeLoopSequence();
                  return;
                }
                if (triggerWhatYouWant) {
                  triggerWhatYouWantSequence();
                  return;
                }
                if (triggerHakaiShatter) {
                  triggerHakaiShatterSequence(win.id);
                  return;
                }
                if (unlockTrackId) {
                  onUnlockEarpieceTrack(unlockTrackId);
                  return;
                }
                if (videoId) {
                  onOpenVideo(videoId);
                  return;
                }
                if (redirectUrl) {
                  try {
                    if (window.top && window.top !== window.self) {
                      window.top.location.href = redirectUrl;
                      return;
                    }
                  } catch {
                    // Fall back to navigating the current window if top-frame access is restricted
                  }
                  window.location.href = redirectUrl;
                }
              }}
            />
          )}
        </WindowFrame>
      ))}

      {/* Windows-style Notifications */}
      {toasts.length > 0 && (
        <div className="fixed bottom-[60px] right-3.5 z-[9600] flex flex-col gap-2 items-end pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              role="status"
              className={`min-w-[260px] max-w-[330px] rounded-xl shadow-2xl os-glass border animate-menu-pop ${
                toast.tone === 'error'
                  ? 'border-red-400/50 text-red-700 dark:text-red-300 px-3.5 py-2.5'
                  : 'border-white/55 dark:border-white/14 text-slate-900 dark:text-slate-100 px-3.5 py-3'
              }`}
            >
              {toast.title ? (
                <div className="flex items-start gap-3">
                  {(toast.icon === 'usb' || toast.icon === 'usb-eject') && (
                    <AppUsbDriveIcon className="w-8 h-8 shrink-0 mt-0.5" />
                  )}
                  {toast.icon === 'earpiece' && (
                    <AppEarpieceIcon className="w-8 h-8 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold leading-snug">{toast.title}</div>
                    <div className="mt-0.5 text-[12px] text-slate-600 dark:text-slate-300 leading-snug">
                      {toast.text}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-[12.5px] font-medium">{toast.text}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Start Menu */}
      {isStartOpen && (
        <StartMenu
          fsNodes={fsNodes}
          recycleBinHasItems={recycleBinHasItems}
          onOpenApp={(appId, folderId) => onOpenApp(appId, folderId ? { folderId } : undefined)}
          onLock={onLock}
          onClose={() => setIsStartOpen(false)}
        />
      )}

      {/* Desktop Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenuItems}
          onClose={() => setContextMenu(null)}
        />
      )}

      {/* Taskbar */}
      <Taskbar
        windows={windows}
        activeWindowId={activeWindowId}
        isStartOpen={isStartOpen}
        recycleBinHasItems={recycleBinHasItems}
        volume={settings.volume}
        theme={settings.theme}
        onToggleStart={() => setIsStartOpen((prev) => !prev)}
        onToggleWindow={onToggleTaskbarWindow}
        onVolumeChange={(volume) => onUpdateSettings({ volume })}
        onToggleTheme={() =>
          onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
        }
      />

      {activeOverlay === 'odin' && <ScaryGlitchOverlay />}
      {activeOverlay === 'jeb' && <JebMemorialOverlay />}
      {activeOverlay === 'timeloop' && <TimeLoopOverlay />}
      {activeOverlay === 'what-you-want' && <WhatYouWantOverlay />}
      {activeOverlay === 'hakai-shatter' && (
        <HakaiShatterOverlay
          audioController={glassAudioRef.current}
          systemVolume={settings.volume}
          onCloseTab={closeCurrentTab}
        />
      )}
    </div>
  );
}
