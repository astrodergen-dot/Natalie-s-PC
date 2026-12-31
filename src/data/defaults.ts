import {
  cloudflareVideos,
  getVideoExtension,
} from '../config/cloudflareVideos';
import { assetUrl } from '../utils/assetUrl';
import type { AppDefinition, FSNode, NoteItem, OSSettings, WallpaperPreset } from '../types/os';

export const NATALIE_AVATAR_RAW_PATH = '/assets/aistudio/Natalie_dd0a6b26.png';
export const NATALIE_AVATAR_IMG_CLASS =
  'w-full h-full object-cover object-top scale-[2.6] origin-[52%_21.5%]';
export const NATALIE_AVATAR_BG_CLASS = 'bg-[#f4efe9]';

export const USER_PROFILE = {
  fullName: 'Natalie Velez',
  firstName: 'Natalie',
  deviceName: 'Natalie-PC',
  avatarUrl: assetUrl(NATALIE_AVATAR_RAW_PATH),
  accountType: 'Local Account',
  passwordExact: 'Lumalee',
};

export const ROOT_FOLDER_ID = 'root';
export const USB_DRIVE_ID = 'usb-drive-e';
export const USB_DRIVE_LABEL = 'USB Drive (E:)';
export const USB_VIDEOS_FOLDER_ID = 'usb-videos';
export const STORAGE_KEY = 'natalie_velez_os_v1';
export const USB_SESSION_KEY = 'natalie_velez_usb_connected_v1';
export const STATE_VERSION = 1;
export const BROWSER_ENABLED = true;

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: 'alpine-dusk',
    name: 'Alpine Dusk',
    subtitle: 'Mountain lake at twilight',
    src: assetUrl('/src/assets/images/wallpaper_alpine_dusk_1797969473626.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #334155 48%, #475569 72%, #94a3b8 100%)',
    iconLabelTone: 'dark',
  },
  {
    id: 'abstract-silk',
    name: 'Slate Ribbon',
    subtitle: 'Sculptural glass waves',
    src: assetUrl('/src/assets/images/wallpaper_abstract_silk_1797969475092.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #172554 0%, #1e3a5f 42%, #64748b 82%, #cbd5e1 100%)',
    iconLabelTone: 'dark',
  },
  {
    id: 'coastal-morning',
    name: 'Coastal Mist',
    subtitle: 'Quiet Pacific shoreline',
    src: assetUrl('/src/assets/images/wallpaper_coastal_morning_1797969474668.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #94a3b8 0%, #cbd5e1 52%, #e2e8f0 100%)',
    iconLabelTone: 'light',
  },
  {
    id: 'botanical-shadow',
    name: 'Morning Plaster',
    subtitle: 'Sunlight & leaf shadows',
    src: assetUrl('/src/assets/images/wallpaper_botanical_shadow_1797969475730.jpg'),
    fallbackGradient: 'linear-gradient(135deg, #d6d3d1 0%, #e7e5e4 55%, #f5f5f4 100%)',
    iconLabelTone: 'light',
  },
];

export const MARIE_WALLPAPER_ID = 'hidden-marie-leroux';

/**
 * Wallpapers triggered via Command Prompt that intentionally do not appear
 * in the Settings wallpaper picker.
 */
export const HIDDEN_WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: MARIE_WALLPAPER_ID,
    name: 'Marie Leroux',
    subtitle: 'Hidden wallpaper',
    src: assetUrl('/assets/aistudio/44j2ohuc4j6g1_c92b04a3.png'),
    fallbackGradient: '#cdb8ff',
    iconLabelTone: 'light',
    fit: 'contain',
  },
];

export function findWallpaperById(id: string): WallpaperPreset {
  return (
    WALLPAPER_PRESETS.find((w) => w.id === id) ??
    HIDDEN_WALLPAPER_PRESETS.find((w) => w.id === id) ??
    WALLPAPER_PRESETS[0]
  );
}

export const APP_DEFINITIONS: Record<AppDefinition['id'], AppDefinition> = {
  files: {
    id: 'files',
    label: 'My Files',
    defaultWidth: 940,
    defaultHeight: 590,
    minWidth: 620,
    minHeight: 400,
    singleton: false,
  },
  'recycle-bin': {
    id: 'recycle-bin',
    label: 'Recycle Bin',
    defaultWidth: 740,
    defaultHeight: 480,
    minWidth: 500,
    minHeight: 340,
    singleton: true,
  },
  browser: {
    id: 'browser',
    label: 'Internet Browser',
    defaultWidth: 960,
    defaultHeight: 620,
    minWidth: 600,
    minHeight: 420,
    singleton: true,
  },
  notes: {
    id: 'notes',
    label: 'Notes',
    defaultWidth: 780,
    defaultHeight: 520,
    minWidth: 520,
    minHeight: 360,
    singleton: true,
  },
  settings: {
    id: 'settings',
    label: 'Settings',
    defaultWidth: 820,
    defaultHeight: 540,
    minWidth: 580,
    minHeight: 400,
    singleton: true,
  },
  'video-player': {
    id: 'video-player',
    label: 'Video Player',
    defaultWidth: 860,
    defaultHeight: 560,
    minWidth: 480,
    minHeight: 340,
    singleton: true,
  },
  cmd: {
    id: 'cmd',
    label: 'Command Prompt',
    defaultWidth: 680,
    defaultHeight: 420,
    minWidth: 380,
    minHeight: 240,
    singleton: true,
  },
  earpiece: {
    id: 'earpiece',
    label: 'Earpiece',
    defaultWidth: 1080,
    defaultHeight: 680,
    minWidth: 700,
    minHeight: 460,
    singleton: true,
  },
};

export const DESKTOP_SHORTCUTS: AppDefinition['id'][] = [
  'files',
  'recycle-bin',
  'browser',
  'notes',
  'settings',
  'cmd',
  'earpiece',
];

export function buildUsbFSNodes(unlockedVideoIds: string[] = []): FSNode[] {
  const unlockedSet = new Set(unlockedVideoIds);
  const mountDate = '2026-12-22T12:00:00.000Z';
  const nodes: FSNode[] = [
    {
      id: USB_DRIVE_ID,
      parentId: null,
      name: USB_DRIVE_LABEL,
      type: 'folder',
      folderKind: 'usb',
      isDevice: true,
      readOnly: true,
      createdAt: mountDate,
      updatedAt: mountDate,
    },
    {
      id: USB_VIDEOS_FOLDER_ID,
      parentId: USB_DRIVE_ID,
      name: 'Videos',
      type: 'folder',
      folderKind: 'videos',
      readOnly: true,
      createdAt: mountDate,
      updatedAt: mountDate,
    },
  ];

  const createdSubfolders = new Map<string, string>();

  for (const video of cloudflareVideos) {
    let parentId = USB_VIDEOS_FOLDER_ID;
    if (video.subfolder && video.subfolder.trim()) {
      const segments = video.subfolder
        .split('/')
        .map((s) => s.trim())
        .filter(Boolean);
      let pathKey = '';
      for (const segment of segments) {
        pathKey = pathKey ? `${pathKey}/${segment}` : segment;
        let subId = createdSubfolders.get(pathKey.toLowerCase());
        if (!subId) {
          subId = `usb-subfolder-${pathKey.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
          createdSubfolders.set(pathKey.toLowerCase(), subId);
          nodes.push({
            id: subId,
            parentId,
            name: segment,
            type: 'folder',
            folderKind: 'videos',
            readOnly: true,
            createdAt: mountDate,
            updatedAt: mountDate,
          });
        }
        parentId = subId;
      }
    }

    const ext = getVideoExtension(video);
    nodes.push({
      id: `usb-video-${video.id}`,
      parentId,
      name: video.name,
      type: 'file',
      mimeType: `video/${ext === 'm3u8' ? 'hls' : ext}`,
      hidden: Boolean(video.hidden),
      readOnly: true,
      videoId: video.id,
      createdAt: video.updatedAt ?? mountDate,
      updatedAt: video.updatedAt ?? mountDate,
      metadata: {
        extension: ext,
        duration: video.duration ?? '',
        thumbnail: video.thumbnail ?? '',
        description: video.description ?? '',
        url: video.url,
        corrupted: Boolean(video.corrupted) && !unlockedSet.has(video.id),
      },
    });
  }

  return nodes;
}

export function createInitialFSNodes(): FSNode[] {
  const baseDate = '2026-12-18T14:20:00.000Z';
  return [
    {
      id: ROOT_FOLDER_ID,
      parentId: null,
      name: 'Home',
      type: 'folder',
      createdAt: baseDate,
      updatedAt: baseDate,
    },
    {
      id: 'folder-documents',
      parentId: ROOT_FOLDER_ID,
      name: 'Documents',
      type: 'folder',
      folderKind: 'documents',
      createdAt: '2026-12-14T09:12:00.000Z',
      updatedAt: '2026-12-19T16:40:00.000Z',
    },
    {
      id: 'folder-pictures',
      parentId: ROOT_FOLDER_ID,
      name: 'Pictures',
      type: 'folder',
      folderKind: 'pictures',
      createdAt: '2026-12-14T09:12:00.000Z',
      updatedAt: '2026-12-18T11:25:00.000Z',
    },
    {
      id: 'folder-videos',
      parentId: ROOT_FOLDER_ID,
      name: 'Videos',
      type: 'folder',
      folderKind: 'videos',
      createdAt: '2026-12-14T09:12:00.000Z',
      updatedAt: '2026-12-15T20:05:00.000Z',
    },
    {
      id: 'folder-music',
      parentId: ROOT_FOLDER_ID,
      name: 'Music',
      type: 'folder',
      folderKind: 'music',
      createdAt: '2026-12-14T09:12:00.000Z',
      updatedAt: '2026-12-17T18:50:00.000Z',
    },
    {
      id: 'folder-downloads',
      parentId: ROOT_FOLDER_ID,
      name: 'Downloads',
      type: 'folder',
      folderKind: 'downloads',
      createdAt: '2026-12-14T09:12:00.000Z',
      updatedAt: '2026-12-21T13:15:00.000Z',
    },
    {
      id: 'folder-desktop',
      parentId: ROOT_FOLDER_ID,
      name: 'Desktop',
      type: 'folder',
      folderKind: 'desktop',
      createdAt: '2026-12-14T09:12:00.000Z',
      updatedAt: '2026-12-20T08:30:00.000Z',
    },
  ];
}

export function createInitialNotes(): NoteItem[] {
  return [
    {
      id: 'note-welcome',
      title: 'Weekend Checklist',
      content:
        'Pick up oat milk and espresso beans from the corner market.\nSort through the camera roll before Sunday evening.\nReturn the library books by Tuesday.\n\nCall Maya about dinner next week.',
      createdAt: '2026-12-20T18:10:00.000Z',
      updatedAt: '2026-12-21T09:42:00.000Z',
    },
    {
      id: 'note-ideas',
      title: 'Reading List',
      content:
        '1. Piranesi — Susanna Clarke\n2. Invisible Cities — Italo Calvino\n3. The Left Hand of Darkness — Ursula K. Le Guin\n4. Pachinko — Min Jin Lee',
      createdAt: '2026-12-16T21:05:00.000Z',
      updatedAt: '2026-12-19T22:18:00.000Z',
    },
  ];
}

export const DEFAULT_SETTINGS: OSSettings = {
  wallpaperId: 'alpine-dusk',
  theme: 'light',
  showHiddenFiles: false,
  volume: 68,
};
