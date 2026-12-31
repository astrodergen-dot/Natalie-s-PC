import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APP_DEFINITIONS,
  BROWSER_ENABLED,
  DEFAULT_SETTINGS,
  ROOT_FOLDER_ID,
  STATE_VERSION,
  STORAGE_KEY,
  USB_DRIVE_ID,
  USB_SESSION_KEY,
  buildUsbFSNodes,
  createInitialFSNodes,
  createInitialNotes,
} from '../data/defaults';
import { cloudflareVideos, findCloudVideoById } from '../config/cloudflareVideos';
import type {
  AppId,
  FSNode,
  HiddenQuestionState,
  NoteItem,
  OSSettings,
  PersistedOSData,
  ToastMessage,
  TrashEntry,
  WindowPayload,
  WindowState,
} from '../types/os';

import { playUsbConnectSound, playUsbDisconnectSound } from '../utils/sounds';

export const DEFAULT_HIDDEN_QUESTION_STATE: HiddenQuestionState = {
  answered: false,
  jebStarted: false,
  jebCompleted: false,
  responseText: null,
  responseTone: null,
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadUsbConnected(): boolean {
  try {
    return window.sessionStorage.getItem(USB_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadPersistedState(): PersistedOSData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        version: STATE_VERSION,
        fsNodes: createInitialFSNodes(),
        trash: [],
        notes: createInitialNotes(),
        settings: { ...DEFAULT_SETTINGS },
        unlockedEarpieceTrackIds: [],
        hiddenQuestionState: { ...DEFAULT_HIDDEN_QUESTION_STATE },
        jebUnlockedUsbVideoIds: [],
        whatYouWantUsed: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedOSData>;
    const fsNodes =
      Array.isArray(parsed.fsNodes) && parsed.fsNodes.some((n) => n.id === ROOT_FOLDER_ID)
        ? parsed.fsNodes
        : createInitialFSNodes();
    const rawHq = parsed.hiddenQuestionState;
    const hiddenQuestionState: HiddenQuestionState = rawHq && typeof rawHq === 'object'
      ? {
          answered: Boolean(rawHq.answered),
          jebStarted: Boolean(rawHq.jebStarted),
          jebCompleted: Boolean(rawHq.jebCompleted),
          responseText: typeof rawHq.responseText === 'string' ? rawHq.responseText : null,
          responseTone:
            rawHq.responseTone === 'white' ||
            rawHq.responseTone === 'purple' ||
            rawHq.responseTone === 'video'
              ? rawHq.responseTone
              : null,
        }
      : { ...DEFAULT_HIDDEN_QUESTION_STATE };

    return {
      version: STATE_VERSION,
      fsNodes,
      trash: Array.isArray(parsed.trash) ? parsed.trash : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : createInitialNotes(),
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
      },
      unlockedEarpieceTrackIds: Array.isArray(parsed.unlockedEarpieceTrackIds)
        ? parsed.unlockedEarpieceTrackIds.filter((id): id is string => typeof id === 'string')
        : [],
      hiddenQuestionState,
      jebUnlockedUsbVideoIds: Array.isArray(parsed.jebUnlockedUsbVideoIds)
        ? parsed.jebUnlockedUsbVideoIds.filter((id): id is string => typeof id === 'string')
        : [],
      whatYouWantUsed: Boolean(parsed.whatYouWantUsed),
    };
  } catch {
    return {
      version: STATE_VERSION,
      fsNodes: createInitialFSNodes(),
      trash: [],
      notes: createInitialNotes(),
      settings: { ...DEFAULT_SETTINGS },
      unlockedEarpieceTrackIds: [],
      hiddenQuestionState: { ...DEFAULT_HIDDEN_QUESTION_STATE },
      jebUnlockedUsbVideoIds: [],
      whatYouWantUsed: false,
    };
  }
}

export function getNodePath(nodes: FSNode[], nodeId: string): string {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const parts: string[] = [];
  let cursor: FSNode | undefined = byId.get(nodeId);
  let rootLabel = 'This PC';
  const guard = new Set<string>();

  while (cursor && !guard.has(cursor.id)) {
    guard.add(cursor.id);
    if (cursor.isDevice) {
      rootLabel = cursor.name;
    } else if (cursor.id !== ROOT_FOLDER_ID) {
      parts.unshift(cursor.name);
    }
    cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
  }

  return parts.length === 0 ? rootLabel : `${rootLabel} > ${parts.join(' > ')}`;
}

function collectSubtreeIds(nodes: FSNode[], rootId: string): Set<string> {
  const collected = new Set<string>([rootId]);
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const node of nodes) {
      if (node.parentId && collected.has(node.parentId) && !collected.has(node.id)) {
        collected.add(node.id);
        expanded = true;
      }
    }
  }
  return collected;
}

function ensureUniqueName(nodes: FSNode[], parentId: string, desiredName: string, excludeId?: string): string {
  const existingNames = new Set(
    nodes
      .filter((n) => n.parentId === parentId && n.id !== excludeId)
      .map((n) => n.name.toLowerCase()),
  );

  if (!existingNames.has(desiredName.toLowerCase())) {
    return desiredName;
  }

  let index = 2;
  while (existingNames.has(`${desiredName} (${index})`.toLowerCase())) {
    index += 1;
  }
  return `${desiredName} (${index})`;
}

export function validateNodeName(
  nodes: FSNode[],
  parentId: string,
  rawName: string,
  excludeId?: string,
): { ok: true; name: string } | { ok: false; error: string } {
  const name = rawName.trim();
  if (!name) {
    return { ok: false, error: 'Name cannot be empty.' };
  }
  if (/[\\/:*?"<>|]/.test(name)) {
    return { ok: false, error: 'Name cannot contain \\ / : * ? " < > |' };
  }
  if (name.length > 64) {
    return { ok: false, error: 'Name must be 64 characters or fewer.' };
  }
  const conflict = nodes.some(
    (n) => n.parentId === parentId && n.id !== excludeId && n.name.toLowerCase() === name.toLowerCase(),
  );
  if (conflict) {
    return { ok: false, error: `A folder named "${name}" already exists here.` };
  }
  return { ok: true, name };
}

export function useOSState() {
  const initialRef = useRef<PersistedOSData | null>(null);
  if (initialRef.current === null) {
    initialRef.current = loadPersistedState();
  }

  const [fsNodes, setFsNodes] = useState<FSNode[]>(initialRef.current.fsNodes);
  const [trash, setTrash] = useState<TrashEntry[]>(initialRef.current.trash);
  const [notes, setNotes] = useState<NoteItem[]>(initialRef.current.notes);
  const [settings, setSettings] = useState<OSSettings>(initialRef.current.settings);
  const [unlockedEarpieceTrackIds, setUnlockedEarpieceTrackIds] = useState<string[]>(
    initialRef.current.unlockedEarpieceTrackIds ?? [],
  );
  const [hiddenQuestionState, setHiddenQuestionState] = useState<HiddenQuestionState>(
    initialRef.current.hiddenQuestionState ?? { ...DEFAULT_HIDDEN_QUESTION_STATE },
  );
  const [jebUnlockedUsbVideoIds, setJebUnlockedUsbVideoIds] = useState<string[]>(
    initialRef.current.jebUnlockedUsbVideoIds ?? [],
  );
  const [whatYouWantUsed, setWhatYouWantUsed] = useState<boolean>(
    Boolean(initialRef.current.whatYouWantUsed),
  );

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isUsbConnected, setIsUsbConnected] = useState<boolean>(() => loadUsbConnected());
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const zCounterRef = useRef(20);
  const usbNodes = useMemo(
    () => buildUsbFSNodes(jebUnlockedUsbVideoIds),
    [jebUnlockedUsbVideoIds],
  );
  const allFsNodes = useMemo(
    () => (isUsbConnected ? [...fsNodes, ...usbNodes] : fsNodes),
    [fsNodes, isUsbConnected, usbNodes],
  );

  // Persist OS data to localStorage
  useEffect(() => {
    try {
      const payload: PersistedOSData = {
        version: STATE_VERSION,
        fsNodes,
        trash,
        notes,
        settings,
        unlockedEarpieceTrackIds,
        hiddenQuestionState,
        jebUnlockedUsbVideoIds,
        whatYouWantUsed,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [
    fsNodes,
    trash,
    notes,
    settings,
    unlockedEarpieceTrackIds,
    hiddenQuestionState,
    jebUnlockedUsbVideoIds,
    whatYouWantUsed,
  ]);

  // Persist USB connection state in sessionStorage
  useEffect(() => {
    try {
      window.sessionStorage.setItem(USB_SESSION_KEY, isUsbConnected ? 'true' : 'false');
    } catch {
      // Ignore sessionStorage errors
    }
  }, [isUsbConnected]);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const notify = useCallback(
    (
      text: string,
      tone: ToastMessage['tone'] = 'neutral',
      options?: { title?: string; icon?: ToastMessage['icon']; durationMs?: number },
    ) => {
      const id = makeId('toast');
      setToasts((prev) => [
        ...prev.slice(-2),
        { id, text, tone, title: options?.title, icon: options?.icon },
      ]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, options?.durationMs ?? 3200);
    },
    [],
  );

  const nextZ = useCallback(() => {
    zCounterRef.current += 1;
    return zCounterRef.current;
  }, []);

  // --- Window Management ---
  const focusWindow = useCallback(
    (windowId: string) => {
      const z = nextZ();
      setWindows((prev) =>
        prev.map((w) => (w.id === windowId ? { ...w, isMinimized: false, zIndex: z } : w)),
      );
      setActiveWindowId(windowId);
    },
    [nextZ],
  );

  const openApp = useCallback(
    (appId: AppId, payload?: WindowPayload) => {
      if (appId === 'browser' && !BROWSER_ENABLED) {
        notify('Internet Browser is currently unavailable.', 'neutral', {
          title: 'Internet Browser',
        });
        return;
      }
      const def = APP_DEFINITIONS[appId];
      setWindows((prev) => {
        if (def.singleton) {
          const existing = prev.find((w) => w.appId === appId);
          if (existing) {
            const z = nextZ();
            setActiveWindowId(existing.id);
            return prev.map((w) =>
              w.id === existing.id ? { ...w, isMinimized: false, zIndex: z, payload: payload ?? w.payload } : w,
            );
          }
        }

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const taskbarHeight = 48;
        const width = Math.min(def.defaultWidth, Math.max(360, vw - 48));
        const height = Math.min(def.defaultHeight, Math.max(320, vh - taskbarHeight - 36));
        const cascadeOffset = (prev.length % 6) * 28;
        const x = Math.max(20, Math.min(vw - width - 20, Math.round((vw - width) / 2) - 40 + cascadeOffset));
        const y = Math.max(16, Math.min(vh - taskbarHeight - height - 16, Math.round((vh - taskbarHeight - height) / 2) - 18 + cascadeOffset));

        const id = makeId(`win-${appId}`);
        const z = nextZ();
        const win: WindowState = {
          id,
          appId,
          title: appId === 'files' ? 'File Explorer' : def.label,
          x,
          y,
          width,
          height,
          minWidth: Math.min(def.minWidth, width),
          minHeight: Math.min(def.minHeight, height),
          isMinimized: false,
          isMaximized: vw < 760,
          zIndex: z,
          payload,
        };
        setActiveWindowId(id);
        return [...prev, win];
      });
    },
    [nextZ, notify],
  );

  const closeWindow = useCallback((windowId: string) => {
    setWindows((prev) => {
      const remaining = prev.filter((w) => w.id !== windowId);
      setActiveWindowId((curr) => {
        if (curr !== windowId) return curr;
        const visible = remaining.filter((w) => !w.isMinimized);
        if (visible.length === 0) return null;
        visible.sort((a, b) => b.zIndex - a.zIndex);
        return visible[0].id;
      });
      return remaining;
    });
  }, []);

  const minimizeWindow = useCallback((windowId: string) => {
    setWindows((prev) => {
      const next = prev.map((w) => (w.id === windowId ? { ...w, isMinimized: true } : w));
      setActiveWindowId((curr) => {
        if (curr !== windowId) return curr;
        const visible = next.filter((w) => !w.isMinimized);
        if (visible.length === 0) return null;
        visible.sort((a, b) => b.zIndex - a.zIndex);
        return visible[0].id;
      });
      return next;
    });
  }, []);

  const toggleMaximizeWindow = useCallback(
    (windowId: string) => {
      const z = nextZ();
      setWindows((prev) =>
        prev.map((w) =>
          w.id === windowId ? { ...w, isMaximized: !w.isMaximized, isMinimized: false, zIndex: z } : w,
        ),
      );
      setActiveWindowId(windowId);
    },
    [nextZ],
  );

  const moveWindow = useCallback((windowId: string, x: number, y: number) => {
    setWindows((prev) => prev.map((w) => (w.id === windowId ? { ...w, x, y } : w)));
  }, []);

  const resizeWindow = useCallback((windowId: string, width: number, height: number, x?: number, y?: number) => {
    setWindows((prev) =>
      prev.map((w) =>
        w.id === windowId
          ? {
              ...w,
              width,
              height,
              x: x ?? w.x,
              y: y ?? w.y,
            }
          : w,
      ),
    );
  }, []);

  const toggleTaskbarWindow = useCallback(
    (windowId: string) => {
      const target = windows.find((w) => w.id === windowId);
      if (!target) return;
      if (target.isMinimized) {
        focusWindow(windowId);
      } else if (activeWindowId === windowId) {
        minimizeWindow(windowId);
      } else {
        focusWindow(windowId);
      }
    },
    [windows, activeWindowId, focusWindow, minimizeWindow],
  );

  const updateWindowTitle = useCallback((windowId: string, title: string) => {
    setWindows((prev) => prev.map((w) => (w.id === windowId && w.title !== title ? { ...w, title } : w)));
  }, []);

  const fsNodesRef = useRef(fsNodes);
  fsNodesRef.current = fsNodes;

  const isReadOnlyNode = useCallback(
    (nodeId: string) => {
      return allFsNodes.some((n) => n.id === nodeId && n.readOnly);
    },
    [allFsNodes],
  );

  // --- USB Drive Simulation ---
  const connectUsb = useCallback(() => {
    if (isUsbConnected) return;
    setIsUsbConnected(true);
    playUsbConnectSound(settings.volume);
    notify('A removable storage device has been connected.', 'neutral', {
      title: 'USB Drive Connected',
      icon: 'usb',
      durationMs: 4200,
    });

    const navPayload: WindowPayload = {
      folderId: USB_DRIVE_ID,
      navNonce: Date.now(),
    };

    setWindows((prev) => {
      const existingFiles = prev.find((w) => w.appId === 'files');
      if (existingFiles) {
        const z = nextZ();
        setActiveWindowId(existingFiles.id);
        return prev.map((w) =>
          w.id === existingFiles.id
            ? { ...w, isMinimized: false, zIndex: z, payload: navPayload }
            : w,
        );
      }

      const def = APP_DEFINITIONS.files;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const taskbarHeight = 48;
      const width = Math.min(def.defaultWidth, Math.max(360, vw - 48));
      const height = Math.min(def.defaultHeight, Math.max(320, vh - taskbarHeight - 36));
      const cascadeOffset = (prev.length % 6) * 28;
      const x = Math.max(20, Math.min(vw - width - 20, Math.round((vw - width) / 2) - 40 + cascadeOffset));
      const y = Math.max(16, Math.min(vh - taskbarHeight - height - 16, Math.round((vh - taskbarHeight - height) / 2) - 18 + cascadeOffset));
      const id = makeId('win-files');
      const z = nextZ();
      setActiveWindowId(id);
      return [
        ...prev,
        {
          id,
          appId: 'files',
          title: 'USB Drive (E:) — File Explorer',
          x,
          y,
          width,
          height,
          minWidth: Math.min(def.minWidth, width),
          minHeight: Math.min(def.minHeight, height),
          isMinimized: false,
          isMaximized: vw < 760,
          zIndex: z,
          payload: navPayload,
        },
      ];
    });
  }, [isUsbConnected, nextZ, notify, settings.volume]);

  const ejectUsb = useCallback(() => {
    if (!isUsbConnected) return;
    setIsUsbConnected(false);
    playUsbDisconnectSound(settings.volume);
    notify('USB Drive (E:) can now be safely removed.', 'neutral', {
      title: 'USB Drive Safely Removed',
      icon: 'usb-eject',
      durationMs: 3800,
    });
  }, [isUsbConnected, notify, settings.volume]);

  const openVideo = useCallback(
    (videoId: string) => {
      const video = findCloudVideoById(videoId);
      const title = video ? `${video.name} — Video Player` : 'Video Player';
      openApp('video-player', { videoId, navNonce: Date.now() });
      setWindows((prev) =>
        prev.map((w) => (w.appId === 'video-player' ? { ...w, title } : w)),
      );
    },
    [openApp],
  );

  // --- Filesystem CRUD ---
  const createFolder = useCallback(
    (parentId: string, desiredName = 'New Folder'): FSNode | null => {
      if (isReadOnlyNode(parentId)) {
        notify('This removable drive folder is read-only.', 'error');
        return null;
      }
      const now = new Date().toISOString();
      const current = fsNodesRef.current;
      const safeParent = current.some((n) => n.id === parentId) ? parentId : ROOT_FOLDER_ID;
      const finalName = ensureUniqueName(current, safeParent, desiredName);
      const node: FSNode = {
        id: makeId('folder'),
        parentId: safeParent,
        name: finalName,
        type: 'folder',
        folderKind: 'default',
        createdAt: now,
        updatedAt: now,
      };
      fsNodesRef.current = [...current, node];
      setFsNodes((prev) => (prev.some((n) => n.id === node.id) ? prev : [...prev, node]));
      return node;
    },
    [isReadOnlyNode, notify],
  );

  const renameNode = useCallback(
    (nodeId: string, rawName: string): { ok: true; name: string } | { ok: false; error: string } => {
      if (nodeId === ROOT_FOLDER_ID) {
        return { ok: false, error: 'Root directory cannot be renamed.' };
      }
      if (isReadOnlyNode(nodeId)) {
        return { ok: false, error: 'Items on USB Drive (E:) cannot be renamed.' };
      }
      const target = fsNodes.find((n) => n.id === nodeId);
      if (!target || !target.parentId) {
        return { ok: false, error: 'Item not found.' };
      }
      const trimmed = rawName.trim();
      if (trimmed === target.name) {
        return { ok: true, name: target.name };
      }
      const validation = validateNodeName(fsNodes, target.parentId, rawName, nodeId);
      if (!validation.ok) {
        return validation;
      }
      const now = new Date().toISOString();
      setFsNodes((prev) =>
        prev.map((n) => (n.id === nodeId ? { ...n, name: validation.name, updatedAt: now } : n)),
      );
      return validation;
    },
    [fsNodes, isReadOnlyNode],
  );

  const deleteNodeToTrash = useCallback(
    (nodeId: string) => {
      if (nodeId === ROOT_FOLDER_ID) return;
      if (isReadOnlyNode(nodeId)) {
        notify('Items on USB Drive (E:) are read-only.', 'error');
        return;
      }
      const target = fsNodes.find((n) => n.id === nodeId);
      if (!target) return;

      const subtreeIds = collectSubtreeIds(fsNodes, nodeId);
      const capturedNodes = fsNodes.filter((n) => subtreeIds.has(n.id));
      const originalPath = getNodePath(fsNodes, target.parentId ?? ROOT_FOLDER_ID);

      const entry: TrashEntry = {
        id: makeId('trash'),
        rootNodeId: target.id,
        name: target.name,
        type: target.type,
        folderKind: target.folderKind,
        nodes: capturedNodes,
        originalParentId: target.parentId,
        originalPath,
        deletedAt: new Date().toISOString(),
      };

      setFsNodes((prev) => prev.filter((n) => !subtreeIds.has(n.id)));
      setTrash((prev) => [entry, ...prev]);
      notify(`Moved "${target.name}" to Recycle Bin`);
    },
    [fsNodes, isReadOnlyNode, notify],
  );

  const restoreTrashEntry = useCallback(
    (trashId: string) => {
      const entry = trash.find((t) => t.id === trashId);
      if (!entry) return;

      setFsNodes((prev) => {
        const existingIds = new Set(prev.map((n) => n.id));
        const restoredNodes = entry.nodes.filter((n) => !existingIds.has(n.id));
        const targetParent =
          entry.originalParentId && prev.some((n) => n.id === entry.originalParentId)
            ? entry.originalParentId
            : ROOT_FOLDER_ID;

        const now = new Date().toISOString();
        const patched = restoredNodes.map((n) => {
          if (n.id === entry.rootNodeId) {
            const uniqueName = ensureUniqueName(prev, targetParent, n.name);
            return { ...n, parentId: targetParent, name: uniqueName, updatedAt: now };
          }
          return n;
        });

        return [...prev, ...patched];
      });

      setTrash((prev) => prev.filter((t) => t.id !== trashId));
      notify(`Restored "${entry.name}"`, 'success');
    },
    [trash, notify],
  );

  const permanentlyDeleteTrashEntry = useCallback(
    (trashId: string) => {
      const entry = trash.find((t) => t.id === trashId);
      setTrash((prev) => prev.filter((t) => t.id !== trashId));
      if (entry) {
        notify(`Permanently deleted "${entry.name}"`);
      }
    },
    [trash, notify],
  );

  const emptyRecycleBin = useCallback(() => {
    setTrash([]);
    notify('Recycle Bin emptied');
  }, [notify]);

  // --- Notes CRUD ---
  const createNote = useCallback((): NoteItem => {
    const now = new Date().toISOString();
    const note: NoteItem = {
      id: makeId('note'),
      title: 'Untitled Note',
      content: '',
      createdAt: now,
      updatedAt: now,
    };
    setNotes((prev) => [note, ...prev]);
    return note;
  }, []);

  const updateNote = useCallback((noteId: string, patch: Partial<Pick<NoteItem, 'title' | 'content'>>) => {
    const now = new Date().toISOString();
    setNotes((prev) => prev.map((n) => (n.id === noteId ? { ...n, ...patch, updatedAt: now } : n)));
  }, []);

  const deleteNote = useCallback(
    (noteId: string) => {
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      notify('Note deleted');
    },
    [notify],
  );

  // --- Settings ---
  const updateSettings = useCallback((patch: Partial<OSSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const unlockedEarpieceTrackIdsRef = useRef(unlockedEarpieceTrackIds);
  unlockedEarpieceTrackIdsRef.current = unlockedEarpieceTrackIds;

  const unlockEarpieceTrack = useCallback(
    (trackId: string) => {
      if (unlockedEarpieceTrackIdsRef.current.includes(trackId)) {
        return;
      }
      const next = [...unlockedEarpieceTrackIdsRef.current, trackId];
      unlockedEarpieceTrackIdsRef.current = next;
      setUnlockedEarpieceTrackIds(next);
      notify('Something has been unlocked in the Earpiece app.', 'success', {
        title: 'Earpiece',
        icon: 'earpiece',
        durationMs: 5200,
      });
    },
    [notify],
  );

  const updateHiddenQuestionState = useCallback((next: HiddenQuestionState) => {
    setHiddenQuestionState(next);
  }, []);

  const unlockAllJebUsbVideos = useCallback(() => {
    // Track only videos that were originally unavailable so relocking restores original state
    const originallyUnavailableIds = cloudflareVideos
      .filter((v) => Boolean(v.corrupted))
      .map((v) => v.id);
    setJebUnlockedUsbVideoIds(originallyUnavailableIds);
  }, []);

  const markWhatYouWantUsed = useCallback(() => {
    setWhatYouWantUsed(true);
  }, []);

  const resetHiddenQuestion = useCallback(() => {
    setHiddenQuestionState({ ...DEFAULT_HIDDEN_QUESTION_STATE });
    setWhatYouWantUsed(false);
  }, []);

  const relockJebUsbVideos = useCallback(() => {
    setJebUnlockedUsbVideoIds([]);
  }, []);

  const resetOSData = useCallback(() => {
    const freshNodes = createInitialFSNodes();
    const freshNotes = createInitialNotes();
    const freshSettings = { ...DEFAULT_SETTINGS };
    setFsNodes(freshNodes);
    setTrash([]);
    setNotes(freshNotes);
    setSettings(freshSettings);
    unlockedEarpieceTrackIdsRef.current = [];
    setUnlockedEarpieceTrackIds([]);
    setHiddenQuestionState({ ...DEFAULT_HIDDEN_QUESTION_STATE });
    setJebUnlockedUsbVideoIds([]);
    setWhatYouWantUsed(false);
    window.localStorage.removeItem(STORAGE_KEY);
    notify('Computer reset to default state', 'success');
  }, [notify]);

  const lockSession = useCallback(() => {
    setIsUnlocked(false);
  }, []);

  const unlockSession = useCallback(() => {
    setIsUnlocked(true);
  }, []);

  return {
    isUnlocked,
    lockSession,
    unlockSession,
    isUsbConnected,
    connectUsb,
    ejectUsb,
    openVideo,
    fsNodes: allFsNodes,
    localFsNodes: fsNodes,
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
    notify,
    openApp,
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    moveWindow,
    resizeWindow,
    toggleTaskbarWindow,
    updateWindowTitle,
    createFolder,
    renameNode,
    deleteNodeToTrash,
    restoreTrashEntry,
    permanentlyDeleteTrashEntry,
    emptyRecycleBin,
    createNote,
    updateNote,
    deleteNote,
    updateSettings,
    unlockEarpieceTrack,
    updateHiddenQuestionState,
    unlockAllJebUsbVideos,
    markWhatYouWantUsed,
    resetHiddenQuestion,
    relockJebUsbVideos,
    resetOSData,
  };
}
