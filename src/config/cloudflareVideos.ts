/**
 * Centralized Cloudflare R2 & Cloudflare Stream video manifest
 * for USB Drive (E:) > Videos.
 *
 * To add a new video hosted in your Cloudflare R2 bucket, append an entry to
 * `cloudflareVideos` using either:
 *   - `buildR2Url("your-file.mp4")` (resolves against CLOUDFLARE_R2_BASE_URL)
 *   - A full direct video URL (https://... .mp4 / .webm / .mov)
 *   - A Cloudflare Stream HLS manifest URL (https://customer-xxx.cloudflarestream.com/<id>/manifest/video.m3u8)
 *   - A Cloudflare Stream iframe/watch URL (https://watch.cloudflarestream.com/<id> or iframe.videodelivery.net/<id>)
 */

export const CLOUDFLARE_R2_BASE_URL = 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev';

export type VideoPlaybackKind = 'direct' | 'hls' | 'stream-iframe' | 'unconfigured';

export interface CloudflareVideoEntry {
  id: string;
  name: string;
  description?: string;
  /** Full URL, R2 object path (resolved via CLOUDFLARE_R2_BASE_URL), or empty placeholder */
  url: string;
  /** Optional file extension override (e.g. "mp4", "webm", "m3u8") */
  extension?: string;
  /** Optional thumbnail image URL */
  thumbnail?: string;
  /** Optional display duration (e.g. "03:42") */
  duration?: string;
  /** Optional nested subfolder path inside USB Drive > Videos (for future expansion) */
  subfolder?: string;
  /** Optional flag to hide the file unless hidden files are enabled */
  hidden?: boolean;
  /** Optional flag marking the video as corrupted and currently auto-repairing */
  corrupted?: boolean;
  /** Optional modified date ISO string */
  updatedAt?: string;
}

export function buildR2Url(objectPath: string): string {
  const cleanBase = CLOUDFLARE_R2_BASE_URL.replace(/\/+$/, '');
  const cleanPath = objectPath.replace(/^\/+/, '');
  return `${cleanBase}/${cleanPath}`;
}

export function resolveVideoUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed === 'PASTE_CLOUDFLARE_VIDEO_URL_HERE') {
    return '';
  }
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return buildR2Url(trimmed);
}

export function detectVideoPlaybackKind(rawUrl: string): VideoPlaybackKind {
  const resolved = resolveVideoUrl(rawUrl);
  if (!resolved) {
    return 'unconfigured';
  }
  const lower = resolved.toLowerCase();
  if (lower.includes('.m3u8') || lower.includes('/manifest/video.m3u8')) {
    return 'hls';
  }
  if (
    lower.includes('iframe.videodelivery.net/') ||
    lower.includes('watch.cloudflarestream.com/') ||
    (lower.includes('cloudflarestream.com/') && lower.includes('/iframe'))
  ) {
    return 'stream-iframe';
  }
  return 'direct';
}

export function toCloudflareStreamIframeUrl(rawUrl: string): string {
  const resolved = resolveVideoUrl(rawUrl);
  if (!resolved) return '';
  if (resolved.includes('iframe.videodelivery.net/') || resolved.includes('/iframe')) {
    return resolved;
  }
  const watchMatch = resolved.match(/watch\.cloudflarestream\.com\/([a-zA-Z0-9_-]+)/);
  if (watchMatch) {
    return `https://iframe.videodelivery.net/${watchMatch[1]}`;
  }
  return resolved;
}

export function getVideoExtension(entry: CloudflareVideoEntry): string {
  if (entry.extension) {
    return entry.extension.replace(/^\./, '').toLowerCase();
  }
  const resolved = resolveVideoUrl(entry.url);
  if (!resolved) return 'mp4';
  const cleanPath = resolved.split(/[?#]/)[0];
  const extMatch = cleanPath.match(/\.([a-zA-Z0-9]{2,5})$/);
  if (extMatch) {
    return extMatch[1].toLowerCase();
  }
  const kind = detectVideoPlaybackKind(entry.url);
  if (kind === 'hls') return 'm3u8';
  if (kind === 'stream-iframe') return 'stream';
  return 'mp4';
}

/**
 * Explicit video manifest for USB Drive (E:) > Videos.
 * Add new objects here to have them appear automatically in the Videos folder.
 */
export const cloudflareVideos: CloudflareVideoEntry[] = [
  {
    id: 'video-001',
    name: '07 17 2121',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/07%2017%202121.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-002',
    name: 'A-467-01132121',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/A-467-01132121.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-003',
    name: 'A-467-04222121',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/A-467-04222121.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-004',
    name: 'A-467-06232121',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/A-467-06232121.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-005',
    name: 'A-467-07172121',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/A-467-07172121.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-006',
    name: 'A-467-0772121',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/A-467-0772121.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-007',
    name: 'A-467-08182120',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/A-467-08182120.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
  {
    id: 'video-008',
    name: 'A-467-12042120',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/A-467-12042120.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-009',
    name: 'A-467-9172120',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/A-467-9172120.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
  {
    id: 'video-010',
    name: 'Found Footage',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/Found%20Footage.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-011',
    name: 'W - 735 - 08132120',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/W%20-%20735%20-%2008132120.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
  {
    id: 'video-012',
    name: 'W-735-01192121',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/W-735-01192121.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-013',
    name: 'W-735-01222121',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/W-735-01222121.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-014',
    name: 'W-735-09112120',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/W-735-09112120.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-015',
    name: 'W-735-10012120',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/W-735-10012120.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: true,
  },
  {
    id: 'video-016',
    name: 'W-735_08302120',
    url: 'https://pub-7a9eaecc6b9e49658069303bfbcccd15.r2.dev/W-735_08302120.mp4',
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
];

export const ONLY_HIM_VIDEO_ID = 'cmd-only-him';
export const JOSUAN_VIDEO_ID = 'cmd-josuan';
export const TORN_VIDEO_ID = 'cmd-torn';
export const FREEBIRD_YRAM_VIDEO_ID = 'cmd-freebird-yram';
export const CRIMINAL_VIDEO_ID = 'cmd-criminal';
export const LOVE_VIDEO_ID = 'cmd-love';
export const CONDUIT_VIDEO_ID = 'cmd-conduit';

/**
 * Cloud videos triggered directly (e.g. via Command Prompt) that do NOT appear
 * in any File Explorer or USB Drive folders.
 */
export const hiddenCloudVideos: CloudflareVideoEntry[] = [
  {
    id: ONLY_HIM_VIDEO_ID,
    name: 'OnlyHim',
    url: buildR2Url('OnlyHim.mp4'),
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
  {
    id: JOSUAN_VIDEO_ID,
    name: 'Josuan',
    url: buildR2Url('Josuan.mp4'),
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
  {
    id: TORN_VIDEO_ID,
    name: 'Torn',
    url: buildR2Url('Torn.mp4'),
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
  {
    id: FREEBIRD_YRAM_VIDEO_ID,
    name: 'Freebird_Yram',
    url: buildR2Url('Freebird_Yram.mp4'),
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
  {
    id: CRIMINAL_VIDEO_ID,
    name: 'Criminal',
    url: buildR2Url('Criminal.mp4'),
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
  {
    id: LOVE_VIDEO_ID,
    name: 'Love',
    url: buildR2Url('Love.mp4'),
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
  {
    id: CONDUIT_VIDEO_ID,
    name: 'Conduit',
    url: buildR2Url('Conduit.mp4'),
    extension: 'mp4',
    thumbnail: '',
    duration: '',
    corrupted: false,
  },
];

export function findCloudVideoById(videoId?: string): CloudflareVideoEntry | undefined {
  if (!videoId) return undefined;
  return (
    cloudflareVideos.find((v) => v.id === videoId) ??
    hiddenCloudVideos.find((v) => v.id === videoId)
  );
}

