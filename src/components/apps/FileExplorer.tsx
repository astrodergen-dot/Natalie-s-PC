import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  FolderOpen,
  FolderPlus,
  HardDrive,
  Home,
  Info,
  LayoutGrid,
  List,
  Pencil,
  Play,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ROOT_FOLDER_ID, USB_DRIVE_ID } from '../../data/defaults';
import { getNodePath } from '../../hooks/useOSState';
import type { FSNode } from '../../types/os';
import { ContextMenu } from '../ContextMenu';
import type { ContextMenuEntry } from '../ContextMenu';
import { AppRecycleBinIcon, AppUsbDriveIcon, FolderIcon, VideoFileIcon } from '../OSIcons';

interface FileExplorerProps {
  fsNodes: FSNode[];
  isUsbConnected: boolean;
  showHiddenFiles: boolean;
  recycleBinCount: number;
  initialFolderId?: string;
  navNonce?: number;
  onUpdateTitle: (title: string) => void;
  onCreateFolder: (parentId: string, desiredName?: string) => FSNode | null;
  onRenameNode: (nodeId: string, rawName: string) => { ok: true; name: string } | { ok: false; error: string };
  onDeleteNode: (nodeId: string) => void;
  onOpenRecycleBin: () => void;
  onOpenVideo: (videoId: string) => void;
  onEjectUsb: () => void;
  onNotify: (text: string, tone?: 'neutral' | 'error' | 'success') => void;
}

type ViewMode = 'grid' | 'list';
type SortMode = 'name' | 'date';

function EjectIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 5L5.5 13.5H18.5L12 5Z" />
      <line x1="5.5" y1="18.5" x2="18.5" y2="18.5" />
    </svg>
  );
}

function VideoThumbnail({
  src,
  alt,
  extension,
  duration,
  corrupted = false,
}: {
  src?: string;
  alt: string;
  extension: string;
  duration?: string;
  corrupted?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative w-full aspect-[16/10] rounded-lg overflow-hidden bg-slate-900 border flex items-center justify-center ${
        corrupted
          ? 'border-amber-500/35'
          : 'border-slate-200/80 dark:border-white/10'
      }`}
    >
      {corrupted ? (
        <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#1a1814] to-slate-950 flex flex-col items-center justify-center gap-1.5 px-2 text-center">
          <AlertTriangle className="w-5 h-5 text-amber-400/90" />
          <span className="text-[10.5px] font-medium text-amber-300/90 tracking-wide">
            Corrupted
          </span>
        </div>
      ) : src && !failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950 flex items-center justify-center">
          <div className="w-9 h-9 rounded-full bg-white/14 backdrop-blur-sm border border-white/25 flex items-center justify-center">
            <Play className="w-4 h-4 text-white ml-0.5" />
          </div>
        </div>
      )}

      <span className="absolute top-1.5 left-1.5 flex items-center gap-1 rounded bg-slate-950/75 px-1.5 py-0.5 text-[10px] font-mono text-white uppercase tracking-wide">
        {extension}
      </span>

      {duration && !corrupted && (
        <span className="absolute bottom-1.5 right-1.5 rounded bg-slate-950/80 px-1.5 py-0.5 text-[10.5px] font-mono tabular-nums text-white">
          {duration}
        </span>
      )}
    </div>
  );
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function FileExplorer({
  fsNodes,
  isUsbConnected,
  showHiddenFiles,
  recycleBinCount,
  initialFolderId,
  navNonce,
  onUpdateTitle,
  onCreateFolder,
  onRenameNode,
  onDeleteNode,
  onOpenRecycleBin,
  onOpenVideo,
  onEjectUsb,
  onNotify,
}: FileExplorerProps) {
  const safeInitial =
    initialFolderId && fsNodes.some((n) => n.id === initialFolderId && n.type === 'folder')
      ? initialFolderId
      : ROOT_FOLDER_ID;

  const [history, setHistory] = useState<string[]>([safeInitial]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortMode, setSortMode] = useState<SortMode>('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [propertiesNodeId, setPropertiesNodeId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    targetNodeId: string | null;
    isUsbSidebar?: boolean;
  } | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const editInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastNavNonceRef = useRef<number | undefined>(navNonce);

  const currentFolderId = history[historyIndex] ?? ROOT_FOLDER_ID;
  const byId = useMemo(() => new Map(fsNodes.map((n) => [n.id, n])), [fsNodes]);
  const currentFolder = byId.get(currentFolderId);
  const isInsideUsb = Boolean(
    currentFolder &&
      (currentFolder.id === USB_DRIVE_ID || currentFolder.readOnly),
  );
  const usbDriveNode = byId.get(USB_DRIVE_ID);

  // Navigate when an external action (e.g., pressing Q to connect USB) targets this window
  useEffect(() => {
    if (navNonce !== undefined && navNonce !== lastNavNonceRef.current) {
      lastNavNonceRef.current = navNonce;
      if (initialFolderId && fsNodes.some((n) => n.id === initialFolderId)) {
        setHistory((prev) => [...prev.slice(0, historyIndex + 1), initialFolderId]);
        setHistoryIndex((idx) => idx + 1);
        setSelectedId(null);
        setEditingId(null);
        setSearchQuery('');
        setContextMenu(null);
      }
    }
  }, [navNonce, initialFolderId, fsNodes, historyIndex]);

  // If current folder was deleted or USB was ejected, step back to root cleanly
  useEffect(() => {
    if (!byId.has(currentFolderId)) {
      setHistory([ROOT_FOLDER_ID]);
      setHistoryIndex(0);
      setSelectedId(null);
    }
  }, [byId, currentFolderId]);

  const onUpdateTitleRef = useRef(onUpdateTitle);
  onUpdateTitleRef.current = onUpdateTitle;

  useEffect(() => {
    const title =
      currentFolderId === ROOT_FOLDER_ID
        ? 'File Explorer'
        : `${currentFolder?.name ?? 'Home'} — File Explorer`;
    onUpdateTitleRef.current(title);
  }, [currentFolderId, currentFolder?.name]);

  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  const navigateTo = useCallback(
    (folderId: string) => {
      if (!byId.has(folderId)) return;
      if (folderId === currentFolderId && !searchQuery) return;
      setHistory((prev) => [...prev.slice(0, historyIndex + 1), folderId]);
      setHistoryIndex((idx) => idx + 1);
      setSelectedId(null);
      setEditingId(null);
      setSearchQuery('');
      setContextMenu(null);
    },
    [byId, currentFolderId, historyIndex, searchQuery],
  );

  const goBack = useCallback(() => {
    if (historyIndex <= 0) return;
    setHistoryIndex((idx) => idx - 1);
    setSelectedId(null);
    setEditingId(null);
    setSearchQuery('');
  }, [historyIndex]);

  const goForward = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    setHistoryIndex((idx) => idx + 1);
    setSelectedId(null);
    setEditingId(null);
    setSearchQuery('');
  }, [historyIndex, history.length]);

  const goUp = useCallback(() => {
    if (!currentFolder || !currentFolder.parentId) return;
    navigateTo(currentFolder.parentId);
  }, [currentFolder, navigateTo]);

  // Breadcrumb trail
  const breadcrumbs = useMemo(() => {
    const trail: FSNode[] = [];
    let cursor: FSNode | undefined = byId.get(currentFolderId);
    const guard = new Set<string>();
    while (cursor && !guard.has(cursor.id)) {
      guard.add(cursor.id);
      trail.unshift(cursor);
      cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
    }
    return trail;
  }, [byId, currentFolderId]);

  // Sidebar quick-access folders (direct children of Home)
  const sidebarFolders = useMemo(() => {
    return fsNodes
      .filter((n) => n.parentId === ROOT_FOLDER_ID && n.type === 'folder' && (showHiddenFiles || !n.hidden))
      .sort((a, b) => {
        const order = ['documents', 'pictures', 'videos', 'music', 'downloads', 'desktop'];
        const ia = a.folderKind ? order.indexOf(a.folderKind) : -1;
        const ib = b.folderKind ? order.indexOf(b.folderKind) : -1;
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return a.name.localeCompare(b.name);
      });
  }, [fsNodes, showHiddenFiles]);

  // Child items or search results
  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list: FSNode[];

    if (q) {
      // Search recursively from current folder
      const allowed = new Set<string>();
      const queue = [currentFolderId];
      while (queue.length > 0) {
        const curr = queue.shift()!;
        for (const n of fsNodes) {
          if (n.parentId === curr && (showHiddenFiles || !n.hidden)) {
            allowed.add(n.id);
            if (n.type === 'folder') queue.push(n.id);
          }
        }
      }
      list = fsNodes.filter((n) => allowed.has(n.id) && n.name.toLowerCase().includes(q));
    } else {
      list = fsNodes.filter((n) => n.parentId === currentFolderId && (showHiddenFiles || !n.hidden));
    }

    return [...list].sort((a, b) => {
      if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
      if (sortMode === 'date') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    });
  }, [fsNodes, currentFolderId, searchQuery, showHiddenFiles, sortMode, refreshTick]);

  const startRename = useCallback(
    (nodeId: string) => {
      const target = byId.get(nodeId);
      if (!target || target.id === ROOT_FOLDER_ID || target.readOnly) return;
      setSelectedId(nodeId);
      setEditingId(nodeId);
      setEditingValue(target.name);
    },
    [byId],
  );

  const commitRename = useCallback(() => {
    if (!editingId) return;
    const nodeId = editingId;
    const res = onRenameNode(nodeId, editingValue);
    if (!res.ok) {
      onNotify(res.error, 'error');
    }
    setEditingId(null);
  }, [editingId, editingValue, onRenameNode, onNotify]);

  const cancelRename = useCallback(() => {
    setEditingId(null);
  }, []);

  const handleNewFolder = useCallback(() => {
    const created = onCreateFolder(currentFolderId, 'New Folder');
    if (!created) return;
    setSearchQuery('');
    setSelectedId(created.id);
    setEditingId(created.id);
    setEditingValue(created.name);
  }, [onCreateFolder, currentFolderId]);

  const handleDelete = useCallback(
    (nodeId: string) => {
      const target = byId.get(nodeId);
      if (!target || target.readOnly) return;
      onDeleteNode(nodeId);
      if (selectedId === nodeId) setSelectedId(null);
      if (editingId === nodeId) setEditingId(null);
    },
    [byId, onDeleteNode, selectedId, editingId],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (editingId) return;
    if ((e.target as HTMLElement).tagName === 'INPUT') return;

    if (e.key === 'F2' && selectedId) {
      e.preventDefault();
      startRename(selectedId);
    } else if (e.key === 'Delete' && selectedId) {
      e.preventDefault();
      handleDelete(selectedId);
    } else if (e.key === 'Enter' && selectedId) {
      const node = byId.get(selectedId);
      if (node && node.type === 'folder') {
        e.preventDefault();
        navigateTo(node.id);
      } else if (node && node.videoId) {
        e.preventDefault();
        onOpenVideo(node.videoId);
      }
    } else if (e.key === 'Backspace' && currentFolder?.parentId) {
      e.preventDefault();
      goUp();
    }
  };

  const countDirectChildren = useCallback(
    (folderId: string) => fsNodes.filter((n) => n.parentId === folderId && (showHiddenFiles || !n.hidden)).length,
    [fsNodes, showHiddenFiles],
  );

  const contextMenuItems: ContextMenuEntry[] = useMemo(() => {
    if (!contextMenu) return [];

    if (contextMenu.isUsbSidebar) {
      return [
        {
          id: 'open-usb',
          label: 'Open',
          icon: <FolderOpen className="w-4 h-4" />,
          onSelect: () => navigateTo(USB_DRIVE_ID),
        },
        { type: 'separator', id: 'sep-usb' },
        {
          id: 'eject-usb',
          label: 'Eject',
          icon: <EjectIcon className="w-4 h-4" />,
          onSelect: onEjectUsb,
        },
      ];
    }

    const target = contextMenu.targetNodeId ? byId.get(contextMenu.targetNodeId) : null;

    if (target) {
      if (target.videoId) {
        return [
          {
            id: 'play-video',
            label: 'Play',
            icon: <Play className="w-4 h-4" />,
            onSelect: () => onOpenVideo(target.videoId!),
          },
          { type: 'separator', id: 'sep-vid' },
          {
            id: 'properties',
            label: 'Properties',
            icon: <Info className="w-4 h-4" />,
            onSelect: () => setPropertiesNodeId(target.id),
          },
        ];
      }

      if (target.readOnly) {
        return [
          {
            id: 'open',
            label: 'Open',
            icon: <FolderOpen className="w-4 h-4" />,
            onSelect: () => {
              if (target.type === 'folder') navigateTo(target.id);
            },
          },
          ...(target.id === USB_DRIVE_ID
            ? [
                { type: 'separator' as const, id: 'sep-eject' },
                {
                  id: 'eject-usb-item',
                  label: 'Eject',
                  icon: <EjectIcon className="w-4 h-4" />,
                  onSelect: onEjectUsb,
                },
              ]
            : []),
          { type: 'separator', id: 'sep-ro' },
          {
            id: 'properties',
            label: 'Properties',
            icon: <Info className="w-4 h-4" />,
            onSelect: () => setPropertiesNodeId(target.id),
          },
        ];
      }

      return [
        {
          id: 'open',
          label: 'Open',
          icon: <FolderOpen className="w-4 h-4" />,
          onSelect: () => {
            if (target.type === 'folder') navigateTo(target.id);
          },
        },
        {
          id: 'rename',
          label: 'Rename',
          icon: <Pencil className="w-4 h-4" />,
          shortcut: 'F2',
          onSelect: () => startRename(target.id),
        },
        {
          id: 'delete',
          label: 'Delete',
          icon: <Trash2 className="w-4 h-4" />,
          shortcut: 'Del',
          danger: true,
          onSelect: () => handleDelete(target.id),
        },
        { type: 'separator', id: 'sep-1' },
        {
          id: 'new-folder',
          label: 'New Folder',
          icon: <FolderPlus className="w-4 h-4" />,
          onSelect: handleNewFolder,
        },
        {
          id: 'properties',
          label: 'Properties',
          icon: <Info className="w-4 h-4" />,
          onSelect: () => setPropertiesNodeId(target.id),
        },
      ];
    }

    return [
      ...(!isInsideUsb
        ? [
            {
              id: 'new-folder-bg',
              label: 'New Folder',
              icon: <FolderPlus className="w-4 h-4" />,
              onSelect: handleNewFolder,
            },
          ]
        : []),
      {
        id: 'refresh',
        label: 'Refresh',
        icon: <RefreshCw className="w-4 h-4" />,
        onSelect: () => setRefreshTick((t) => t + 1),
      },
      { type: 'separator', id: 'sep-view' },
      {
        id: 'view-grid',
        label: viewMode === 'grid' ? 'Grid view (Active)' : 'Grid view',
        icon: <LayoutGrid className="w-4 h-4" />,
        onSelect: () => setViewMode('grid'),
      },
      {
        id: 'view-list',
        label: viewMode === 'list' ? 'List view (Active)' : 'List view',
        icon: <List className="w-4 h-4" />,
        onSelect: () => setViewMode('list'),
      },
    ];
  }, [
    contextMenu,
    byId,
    navigateTo,
    startRename,
    handleDelete,
    handleNewFolder,
    viewMode,
    onOpenVideo,
    onEjectUsb,
    isInsideUsb,
  ]);

  const propertiesNode = propertiesNodeId ? byId.get(propertiesNodeId) : null;
  const selectedNode = selectedId ? byId.get(selectedId) : null;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onContextMenu={(e) => e.preventDefault()}
      className="flex flex-col h-full w-full outline-none bg-white dark:bg-[#141923] text-slate-900 dark:text-slate-100"
    >
      {/* Top Navigation & Address Toolbar */}
      <div className="shrink-0 flex flex-wrap sm:flex-nowrap items-center gap-2 px-3 py-2 border-b border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-[#181f2c]">
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={goBack}
            disabled={historyIndex <= 0}
            aria-label="Back"
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-slate-200/80 dark:hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goForward}
            disabled={historyIndex >= history.length - 1}
            aria-label="Forward"
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-slate-200/80 dark:hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={goUp}
            disabled={!currentFolder?.parentId}
            aria-label="Up one folder"
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-slate-200/80 dark:hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>

        {/* Breadcrumb address bar */}
        <div className="flex-1 min-w-[160px] h-8 px-2.5 rounded-md bg-white dark:bg-[#0f141e] border border-slate-200 dark:border-white/12 flex items-center gap-1 overflow-x-auto no-scrollbar text-[12.5px]">
          {isInsideUsb ? (
            <button
              type="button"
              onClick={() => navigateTo(USB_DRIVE_ID)}
              className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <AppUsbDriveIcon className="w-3.5 h-3.5 shrink-0" />
              <span className={breadcrumbs.length === 1 ? 'font-semibold' : ''}>
                {usbDriveNode?.name ?? 'USB Drive (E:)'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigateTo(ROOT_FOLDER_ID)}
              className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HardDrive className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>This PC</span>
            </button>
          )}

          {breadcrumbs
            .filter((node) => node.id !== ROOT_FOLDER_ID && node.id !== USB_DRIVE_ID)
            .map((node, idx, arr) => {
              const isLast = idx === arr.length - 1;
              return (
                <div key={node.id} className="flex items-center gap-1 shrink-0">
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <button
                    type="button"
                    onClick={() => navigateTo(node.id)}
                    className={`px-1.5 py-0.5 rounded transition-colors whitespace-nowrap cursor-pointer ${
                      isLast
                        ? 'font-semibold text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                  >
                    {node.name}
                  </button>
                </div>
              );
            })}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-[210px] shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${currentFolderId === ROOT_FOLDER_ID ? 'This PC' : currentFolder?.name ?? ''}`}
            aria-label="Search files and folders"
            className="w-full h-8 rounded-md bg-white dark:bg-[#0f141e] border border-slate-200 dark:border-white/12 pl-8 pr-7 text-[12.5px] placeholder:text-slate-400 outline-none focus:border-blue-500/70"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Action Command Bar */}
      <div className="shrink-0 flex items-center justify-between gap-2 px-3 py-1.5 border-b border-slate-200/80 dark:border-white/8 bg-white dark:bg-[#141923]">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {!isInsideUsb ? (
            <>
              <button
                type="button"
                onClick={handleNewFolder}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-medium hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FolderPlus className="w-4 h-4 text-amber-500" />
                <span>New Folder</span>
              </button>

              <div className="w-px h-4 bg-slate-200 dark:bg-white/12 mx-1 shrink-0" aria-hidden="true" />

              <button
                type="button"
                onClick={() => selectedId && startRename(selectedId)}
                disabled={!selectedId || Boolean(selectedNode?.readOnly)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-medium hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Rename</span>
              </button>

              <button
                type="button"
                onClick={() => selectedId && handleDelete(selectedId)}
                disabled={!selectedId || Boolean(selectedNode?.readOnly)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/12 disabled:opacity-35 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </>
          ) : (
            <>
              {selectedNode?.videoId && (
                <button
                  type="button"
                  onClick={() => onOpenVideo(selectedNode.videoId!)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-medium bg-blue-600 text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Play</span>
                </button>
              )}
              <button
                type="button"
                onClick={onEjectUsb}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <EjectIcon className="w-3.5 h-3.5" />
                <span>Eject Drive</span>
              </button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSortMode((m) => (m === 'name' ? 'date' : 'name'))}
            className="hidden sm:inline-flex items-center px-2 py-1 rounded-md text-[12px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            Sort: {sortMode === 'name' ? 'Name' : 'Date'}
          </button>

          <div className="flex items-center p-0.5 rounded-md bg-slate-100 dark:bg-white/8">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              title="Grid view"
              className={`p-1 rounded transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-[#242e40] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              title="List view"
              className={`p-1 rounded transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-[#242e40] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Sidebar + Directory View */}
      <div className="flex-1 min-h-0 flex">
        {/* Left Navigation Sidebar */}
        <aside className="hidden sm:flex flex-col w-[206px] shrink-0 border-r border-slate-200 dark:border-white/10 bg-slate-50/85 dark:bg-[#10151e] p-2 overflow-y-auto os-scroll">
          <div className="text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 px-2.5 pt-1 pb-1.5">
            Quick Access
          </div>

          <button
            type="button"
            onClick={() => navigateTo(ROOT_FOLDER_ID)}
            className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
              currentFolderId === ROOT_FOLDER_ID && !searchQuery
                ? 'bg-blue-500/12 text-blue-700 dark:text-blue-300 font-semibold'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/8'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span className="truncate">Home</span>
          </button>

          <div className="mt-3 text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 px-2.5 pb-1.5">
            Folders
          </div>

          <div className="flex flex-col gap-0.5">
            {sidebarFolders.map((folder) => {
              const active = currentFolderId === folder.id && !searchQuery;
              return (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => navigateTo(folder.id)}
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-500/12 text-blue-700 dark:text-blue-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/8'
                  }`}
                >
                  <FolderIcon kind={folder.folderKind} className="w-4 h-4 shrink-0" />
                  <span className="truncate">{folder.name}</span>
                </button>
              );
            })}
          </div>

          {isUsbConnected && usbDriveNode && (
            <>
              <div className="mt-4 text-[11.5px] font-semibold text-slate-500 dark:text-slate-400 px-2.5 pb-1.5">
                Devices and Drives
              </div>
              <button
                type="button"
                onClick={() => navigateTo(USB_DRIVE_ID)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setContextMenu({
                    x: e.clientX,
                    y: e.clientY,
                    targetNodeId: USB_DRIVE_ID,
                    isUsbSidebar: true,
                  });
                }}
                className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer ${
                  currentFolderId === USB_DRIVE_ID && !searchQuery
                    ? 'bg-blue-500/12 text-blue-700 dark:text-blue-300 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/8'
                }`}
              >
                <AppUsbDriveIcon className="w-4 h-4 shrink-0" />
                <span className="truncate">{usbDriveNode.name}</span>
              </button>
            </>
          )}

          <div className="mt-auto pt-3 border-t border-slate-200/80 dark:border-white/8">
            <button
              type="button"
              onClick={onOpenRecycleBin}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[13px] text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/8 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <AppRecycleBinIcon hasItems={recycleBinCount > 0} className="w-4 h-4 shrink-0" />
                <span className="truncate">Recycle Bin</span>
              </span>
              {recycleBinCount > 0 && (
                <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {recycleBinCount}
                </span>
              )}
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div
          onClick={() => {
            setSelectedId(null);
            setContextMenu(null);
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setContextMenu({ x: e.clientX, y: e.clientY, targetNodeId: null });
          }}
          className="flex-1 min-w-0 overflow-y-auto os-scroll p-4"
        >
          {searchQuery.trim() && (
            <div className="mb-3 text-[12.5px] text-slate-500 dark:text-slate-400">
              Search results for <span className="font-semibold text-slate-800 dark:text-slate-200">&ldquo;{searchQuery}&rdquo;</span>
            </div>
          )}

          {visibleItems.length === 0 ? (
            <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-6 py-12">
              <p className="text-[14.5px] font-medium text-slate-600 dark:text-slate-300">
                {searchQuery.trim() ? 'No items match your search.' : 'This folder is empty.'}
              </p>
              {!searchQuery.trim() && !isInsideUsb && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNewFolder();
                  }}
                  className="mt-3.5 px-3.5 py-1.5 rounded-lg text-[12.5px] font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/15 hover:bg-slate-100 dark:hover:bg-white/8 transition-colors cursor-pointer"
                >
                  Create a folder
                </button>
              )}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(148px,1fr))] gap-3">
              {visibleItems.map((node) => {
                const isSelected = selectedId === node.id;
                const isEditing = editingId === node.id;
                const isVideo = Boolean(node.videoId);
                const ext = String(node.metadata?.extension ?? 'mp4');
                const duration = String(node.metadata?.duration ?? '');
                const thumbnail = String(node.metadata?.thumbnail ?? '');
                const isCorrupted = Boolean(node.metadata?.corrupted);

                if (isVideo) {
                  return (
                    <div
                      key={node.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(node.id);
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        onOpenVideo(node.videoId!);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setSelectedId(node.id);
                        setContextMenu({ x: e.clientX, y: e.clientY, targetNodeId: node.id });
                      }}
                      className={`flex flex-col p-2 rounded-xl border transition-colors cursor-default ${
                        isSelected
                          ? 'bg-blue-500/12 dark:bg-blue-500/18 border-blue-500/45'
                          : 'border-transparent hover:bg-slate-100/90 dark:hover:bg-white/7'
                      } ${isCorrupted ? 'opacity-80' : ''}`}
                    >
                      <VideoThumbnail
                        src={thumbnail}
                        alt={node.name}
                        extension={ext}
                        duration={duration || undefined}
                        corrupted={isCorrupted}
                      />
                      <div className="mt-2 flex items-start gap-2 min-w-0 px-0.5">
                        {isCorrupted ? (
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                        ) : (
                          <VideoFileIcon className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-medium leading-snug line-clamp-2 break-words">
                            {node.name}
                          </div>
                          <div
                            className={`text-[11px] font-mono ${
                              isCorrupted
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            .{ext}
                            {isCorrupted ? ' · Repairing' : duration ? ` · ${duration}` : ''}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={node.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(node.id);
                    }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      if (isEditing) return;
                      if (node.type === 'folder') navigateTo(node.id);
                    }}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedId(node.id);
                      setContextMenu({ x: e.clientX, y: e.clientY, targetNodeId: node.id });
                    }}
                    className={`flex flex-col items-center p-2.5 rounded-xl border transition-colors cursor-default ${
                      isSelected
                        ? 'bg-blue-500/12 dark:bg-blue-500/18 border-blue-500/45'
                        : 'border-transparent hover:bg-slate-100/90 dark:hover:bg-white/7'
                    }`}
                  >
                    <FolderIcon kind={node.folderKind} className="w-14 h-14 pointer-events-none" />

                    {isEditing ? (
                      <input
                        ref={editInputRef}
                        type="text"
                        value={editingValue}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setEditingValue(e.target.value)}
                        onBlur={commitRename}
                        onKeyDown={(e) => {
                          e.stopPropagation();
                          if (e.key === 'Enter') commitRename();
                          if (e.key === 'Escape') cancelRename();
                        }}
                        className="mt-1.5 w-full text-center text-[12px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-blue-500 outline-none text-slate-900 dark:text-white"
                      />
                    ) : (
                      <span className="mt-1.5 text-[12.5px] font-medium text-center leading-snug line-clamp-2 break-words w-full">
                        {node.name}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/10 text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-3">Name</th>
                    <th className="py-2 px-3 hidden md:table-cell">Date modified</th>
                    <th className="py-2 px-3">Type</th>
                    <th className="py-2 px-3 text-right">{isInsideUsb ? 'Duration' : 'Items'}</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleItems.map((node) => {
                    const isSelected = selectedId === node.id;
                    const isEditing = editingId === node.id;
                    const isVideo = Boolean(node.videoId);
                    const ext = String(node.metadata?.extension ?? 'mp4');
                    const duration = String(node.metadata?.duration ?? '');
                    const isCorrupted = Boolean(node.metadata?.corrupted);
                    const childCount = countDirectChildren(node.id);

                    return (
                      <tr
                        key={node.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(node.id);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          if (isEditing) return;
                          if (node.type === 'folder') {
                            navigateTo(node.id);
                          } else if (node.videoId) {
                            onOpenVideo(node.videoId);
                          }
                        }}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setSelectedId(node.id);
                          setContextMenu({ x: e.clientX, y: e.clientY, targetNodeId: node.id });
                        }}
                        className={`border-b border-slate-100 dark:border-white/5 transition-colors cursor-default ${
                          isSelected
                            ? 'bg-blue-500/12 dark:bg-blue-500/18'
                            : 'hover:bg-slate-100/80 dark:hover:bg-white/6'
                        } ${isCorrupted ? 'opacity-80' : ''}`}
                      >
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {isVideo ? (
                              isCorrupted ? (
                                <AlertTriangle className="w-5 h-5 shrink-0 text-amber-500" />
                              ) : (
                                <VideoFileIcon className="w-5 h-5 shrink-0" />
                              )
                            ) : (
                              <FolderIcon kind={node.folderKind} className="w-5 h-5 shrink-0" />
                            )}
                            {isEditing ? (
                              <input
                                ref={editInputRef}
                                type="text"
                                value={editingValue}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => setEditingValue(e.target.value)}
                                onBlur={commitRename}
                                onKeyDown={(e) => {
                                  e.stopPropagation();
                                  if (e.key === 'Enter') commitRename();
                                  if (e.key === 'Escape') cancelRename();
                                }}
                                className="flex-1 max-w-[240px] text-[12.5px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-blue-500 outline-none"
                              />
                            ) : (
                              <span className="font-medium truncate">
                                {isVideo ? `${node.name}.${ext}` : node.name}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2 px-3 text-slate-500 dark:text-slate-400 tabular-nums hidden md:table-cell whitespace-nowrap">
                          {formatDate(node.updatedAt)}
                        </td>
                        <td
                          className={`py-2 px-3 whitespace-nowrap ${
                            isCorrupted
                              ? 'text-amber-600 dark:text-amber-400 font-medium'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {isVideo
                            ? isCorrupted
                              ? 'Corrupted · Repairing'
                              : `${ext.toUpperCase()} Video`
                            : node.type === 'folder'
                              ? 'File folder'
                              : 'File'}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {isVideo ? (isCorrupted ? '—' : duration || '—') : node.type === 'folder' ? childCount : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="shrink-0 h-7 px-3.5 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#10151e] flex items-center justify-between text-[11.5px] text-slate-600 dark:text-slate-400 tabular-nums">
        <div className="flex items-center gap-2">
          <span>
            {visibleItems.length} {visibleItems.length === 1 ? 'item' : 'items'}
          </span>
          {selectedNode && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate max-w-[220px]">1 item selected ({selectedNode.name})</span>
            </>
          )}
        </div>
        <span className="hidden sm:inline truncate max-w-[300px]">
          {getNodePath(fsNodes, currentFolderId)}
        </span>
      </div>

      {/* Context Menu */}
      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={contextMenuItems}
          onClose={() => setContextMenu(null)}
        />
      )}

      {/* Properties Modal */}
      {propertiesNode && (
        <div
          onClick={() => setPropertiesNodeId(null)}
          className="fixed inset-0 z-[9500] bg-slate-950/35 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[340px] rounded-xl bg-white dark:bg-[#1b2230] border border-slate-200 dark:border-white/12 shadow-2xl p-5 text-slate-900 dark:text-slate-100"
          >
            <div className="flex items-center gap-3 pb-3.5 border-b border-slate-200 dark:border-white/10">
              {propertiesNode.videoId ? (
                <VideoFileIcon className="w-9 h-9 shrink-0" />
              ) : propertiesNode.id === USB_DRIVE_ID ? (
                <AppUsbDriveIcon className="w-10 h-10 shrink-0" />
              ) : (
                <FolderIcon kind={propertiesNode.folderKind} className="w-10 h-10 shrink-0" />
              )}
              <div className="min-w-0">
                <h3 className="text-[14.5px] font-semibold truncate">
                  {propertiesNode.videoId
                    ? `${propertiesNode.name}.${String(propertiesNode.metadata?.extension ?? 'mp4')}`
                    : propertiesNode.name}
                </h3>
                <p className="text-[12px] text-slate-500 dark:text-slate-400">
                  {propertiesNode.videoId
                    ? `${String(propertiesNode.metadata?.extension ?? 'mp4').toUpperCase()} Video`
                    : propertiesNode.id === USB_DRIVE_ID
                      ? 'Removable storage device'
                      : propertiesNode.type === 'folder'
                        ? 'File folder'
                        : 'File'}
                </p>
              </div>
            </div>

            <dl className="mt-3.5 space-y-2 text-[12.5px]">
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Location</dt>
                <dd className="text-right font-medium truncate">
                  {propertiesNode.id === USB_DRIVE_ID
                    ? 'External USB'
                    : getNodePath(fsNodes, propertiesNode.parentId ?? ROOT_FOLDER_ID)}
                </dd>
              </div>
              {propertiesNode.videoId ? (
                <>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                    <dd
                      className={`text-right font-medium ${
                        propertiesNode.metadata?.corrupted
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {propertiesNode.metadata?.corrupted
                        ? 'Corrupted (repairing)'
                        : 'Ready to play'}
                    </dd>
                  </div>
                  {Boolean(propertiesNode.metadata?.duration) && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-slate-500 dark:text-slate-400">Duration</dt>
                      <dd className="text-right font-mono tabular-nums">
                        {String(propertiesNode.metadata?.duration)}
                      </dd>
                    </div>
                  )}
                  {Boolean(propertiesNode.metadata?.description) && (
                    <div>
                      <dt className="text-slate-500 dark:text-slate-400 mb-0.5">Description</dt>
                      <dd className="text-slate-700 dark:text-slate-200 leading-relaxed">
                        {String(propertiesNode.metadata?.description)}
                      </dd>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">Contains</dt>
                  <dd className="text-right tabular-nums font-medium">
                    {countDirectChildren(propertiesNode.id)} items
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-slate-500 dark:text-slate-400">Modified</dt>
                <dd className="text-right tabular-nums">{formatDate(propertiesNode.updatedAt)}</dd>
              </div>
            </dl>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setPropertiesNodeId(null)}
                className="px-4 py-1.5 rounded-lg text-[12.5px] font-medium bg-slate-900 text-white dark:bg-blue-600 hover:opacity-90 transition-opacity cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
