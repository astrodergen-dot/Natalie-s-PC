export type AppId = 'files' | 'recycle-bin' | 'browser' | 'notes' | 'settings' | 'video-player' | 'cmd' | 'earpiece';

export type FolderKind =
  | 'default'
  | 'documents'
  | 'pictures'
  | 'videos'
  | 'music'
  | 'downloads'
  | 'desktop'
  | 'usb';

export interface FSNode {
  id: string;
  parentId: string | null;
  name: string;
  type: 'folder' | 'file';
  folderKind?: FolderKind;
  hidden?: boolean;
  readOnly?: boolean;
  isDevice?: boolean;
  videoId?: string;
  mimeType?: string;
  content?: string;
  size?: number;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, unknown>;
}

export interface TrashEntry {
  id: string;
  rootNodeId: string;
  name: string;
  type: 'folder' | 'file';
  folderKind?: FolderKind;
  nodes: FSNode[];
  originalParentId: string | null;
  originalPath: string;
  deletedAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export type ThemeMode = 'light' | 'dark';

export interface WallpaperPreset {
  id: string;
  name: string;
  subtitle: string;
  src: string;
  fallbackGradient: string;
  iconLabelTone: 'light' | 'dark';
  fit?: 'cover' | 'contain';
}

export interface OSSettings {
  wallpaperId: string;
  theme: ThemeMode;
  showHiddenFiles: boolean;
  volume: number;
}

export interface WindowPayload {
  folderId?: string;
  navNonce?: number;
  videoId?: string;
}

export interface WindowState {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  payload?: WindowPayload;
}

export interface HiddenQuestionState {
  answered: boolean;
  jebStarted: boolean;
  jebCompleted: boolean;
  responseText: string | null;
  responseTone: 'white' | 'purple' | 'video' | null;
}

export interface PersistedOSData {
  version: number;
  fsNodes: FSNode[];
  trash: TrashEntry[];
  notes: NoteItem[];
  settings: OSSettings;
  unlockedEarpieceTrackIds?: string[];
  hiddenQuestionState?: HiddenQuestionState;
  jebUnlockedUsbVideoIds?: string[];
  whatYouWantUsed?: boolean;
}

export interface AppDefinition {
  id: AppId;
  label: string;
  defaultWidth: number;
  defaultHeight: number;
  minWidth: number;
  minHeight: number;
  singleton?: boolean;
}

export interface ToastMessage {
  id: string;
  title?: string;
  text: string;
  tone?: 'neutral' | 'error' | 'success';
  icon?: 'usb' | 'usb-eject' | 'earpiece';
}
