import { buildR2Url } from './cloudflareVideos';
import { assetUrl } from '../utils/assetUrl';

/**
 * Centralized Earpiece media paths.
 * Update filenames here if files move in Cloudflare R2 or local hosting.
 */
export const EARPIECE_MEDIA_CONFIG = {
  desolate: {
    filename: 'Desolate.mp3',
    url: buildR2Url('Desolate.mp3'),
  },
  skiesForeverBlue: {
    filename: 'Jeb.MP3',
    url: buildR2Url('Jeb.MP3'),
  },
  yourWorldWillFail: {
    filename: 'PerfectWorld.mp4',
    url: buildR2Url('PerfectWorld.mp4'),
  },
} as const;

export const EARPIECE_COVER_ART = {
  desolate: assetUrl('/src/assets/images/earpiece_cover_desolate_1798651319692.jpg'),
  skiesForeverBlue: assetUrl('/src/assets/images/earpiece_cover_skies_1798651321343.jpg'),
  yourWorldWillFail: assetUrl('/src/assets/images/earpiece_cover_world_1798651320361.jpg'),
  myList: assetUrl('/src/assets/images/earpiece_cover_mylist_1798651321092.jpg'),
  jebPortrait: assetUrl('/assets/aistudio/Jeb_new_color_0307b349.png'),
} as const;

export interface EarpieceTrack {
  id: string;
  title: string;
  artistId: string;
  artistName: string;
  album: string;
  mediaType: 'audio' | 'video';
  mediaFilename: string;
  mediaUrl: string;
  coverUrl?: string;
  coverScaleClass?: string;
  durationSec: number;
  year: number;
  playable: boolean;
  hiddenUntilUnlocked?: boolean;
  accentColor: string;
}

export interface EarpieceUnavailableItem {
  id: string;
  title: string;
  album: string;
  year: number;
  durationLabel: string;
}

export interface EarpieceArtist {
  id: string;
  name: string;
  genre: string;
  monthlyListeners: string;
  bio: string;
  avatarUrl?: string;
  avatarObjectClass?: string;
  accentGradient: string;
  initials: string;
  verified?: boolean;
  accessible: boolean;
  unavailableCatalog: EarpieceUnavailableItem[];
}

export interface EarpiecePlaylist {
  id: string;
  name: string;
  description: string;
  owner: string;
  coverUrl?: string;
  coverScaleClass?: string;
  accentGradient: string;
  trackIds: string[];
  accessible: boolean;
  displayTrackCount?: number;
  displayDurationLabel?: string;
}

export const EARPIECE_MY_LIST_ID = 'my-list';
export const YOUR_WORLD_WILL_FAIL_TRACK_ID = 'track-your-world-will-fail';

export const EARPIECE_TRACKS: EarpieceTrack[] = [
  {
    id: 'track-desolate',
    title: 'Desolate',
    artistId: 'tvhead',
    artistName: 'TVhead',
    album: 'Dead Signal',
    mediaType: 'audio',
    mediaFilename: EARPIECE_MEDIA_CONFIG.desolate.filename,
    mediaUrl: EARPIECE_MEDIA_CONFIG.desolate.url,
    coverUrl: EARPIECE_COVER_ART.desolate,
    durationSec: 177.95,
    year: 2120,
    playable: true,
    accentColor: '#0e7490',
  },
  {
    id: 'track-skies-forever-blue',
    title: 'Skies Forever Blue',
    artistId: 'jeb-whistleflare',
    artistName: 'Jeb Whistleflare',
    album: 'Final Transmissions',
    mediaType: 'audio',
    mediaFilename: EARPIECE_MEDIA_CONFIG.skiesForeverBlue.filename,
    mediaUrl: EARPIECE_MEDIA_CONFIG.skiesForeverBlue.url,
    coverUrl: EARPIECE_COVER_ART.skiesForeverBlue,
    durationSec: 253.94,
    year: 2121,
    playable: true,
    accentColor: '#2563eb',
  },
  {
    id: YOUR_WORLD_WILL_FAIL_TRACK_ID,
    title: 'Your world will fail',
    artistId: 'jeb-whistleflare',
    artistName: 'Jeb Whistleflare',
    album: 'Final Transmissions',
    mediaType: 'video',
    mediaFilename: EARPIECE_MEDIA_CONFIG.yourWorldWillFail.filename,
    mediaUrl: EARPIECE_MEDIA_CONFIG.yourWorldWillFail.url,
    coverUrl: EARPIECE_COVER_ART.yourWorldWillFail,
    durationSec: 289.6,
    year: 2121,
    playable: true,
    hiddenUntilUnlocked: true,
    accentColor: '#b91c1c',
  },
];

export const EARPIECE_ARTISTS: EarpieceArtist[] = [
  {
    id: 'jeb-whistleflare',
    name: 'Jeb Whistleflare',
    genre: 'Indie Electronic / Vocal',
    monthlyListeners: '14,820 monthly listeners',
    bio: 'Student composer and multi-instrumentalist at Riverdale University. Selected recordings remain accessible in My list; the remainder of his catalog is currently unavailable.',
    avatarUrl: EARPIECE_COVER_ART.jebPortrait,
    avatarObjectClass: 'object-cover object-top',
    accentGradient: 'linear-gradient(135deg, #1d4ed8 0%, #312e81 55%, #09090b 100%)',
    initials: 'JW',
    verified: true,
    accessible: true,
    unavailableCatalog: [
      { id: 'jeb-u1', title: 'Empty Hallway Etude', album: 'Riverdale Sessions', year: 2120, durationLabel: '3:18' },
      { id: 'jeb-u2', title: 'Feathers in Rain', album: 'Notes From Room 204', year: 2120, durationLabel: '4:02' },
      { id: 'jeb-u3', title: 'Paper Lanterns (Acoustic)', album: 'Notes From Room 204', year: 2120, durationLabel: '2:54' },
      { id: 'jeb-u4', title: 'Static & Choir', album: 'Unreleased Demos', year: 2121, durationLabel: '3:47' },
    ],
  },
  {
    id: 'tvhead',
    name: 'TVhead',
    genre: 'Dark Ambient / Signalwave',
    monthlyListeners: '42,109 monthly listeners',
    bio: 'Anonymous late-night producer known for stark broadcast textures and sparse percussion. Only one single is accessible in My list.',
    avatarUrl: EARPIECE_COVER_ART.desolate,
    avatarObjectClass: 'object-cover object-center',
    accentGradient: 'linear-gradient(135deg, #0e7490 0%, #164e63 52%, #09090b 100%)',
    initials: 'TV',
    verified: true,
    accessible: true,
    unavailableCatalog: [
      { id: 'tv-u1', title: 'Off Air 03:11', album: 'Dead Signal', year: 2120, durationLabel: '4:12' },
      { id: 'tv-u2', title: 'Phosphor Drift', album: 'Dead Signal', year: 2120, durationLabel: '3:36' },
      { id: 'tv-u3', title: 'No Carrier', album: 'Test Pattern EP', year: 2119, durationLabel: '5:08' },
    ],
  },
  {
    id: 'vespera',
    name: 'Vespera',
    genre: 'Dream Pop',
    monthlyListeners: '281,440 monthly listeners',
    bio: 'Union City trio weaving reverb-drenched guitars with late-night synth pads.',
    accentGradient: 'linear-gradient(135deg, #4338ca 0%, #1e1b4b 65%, #09090b 100%)',
    initials: 'VS',
    verified: true,
    accessible: false,
    unavailableCatalog: [
      { id: 'vs-1', title: 'Sodium Vapor', album: 'Nightbound', year: 2121, durationLabel: '3:44' },
      { id: 'vs-2', title: 'Harbor Fog', album: 'Nightbound', year: 2121, durationLabel: '4:19' },
      { id: 'vs-3', title: 'Glass Balcony', album: 'Quiet Hours', year: 2119, durationLabel: '3:28' },
    ],
  },
  {
    id: 'kold-harbor',
    name: 'Kold Harbor',
    genre: 'Post-Rock / Instrumental',
    monthlyListeners: '96,312 monthly listeners',
    bio: 'Expansive instrumental recordings composed around dockyard field tapes and bowed strings.',
    accentGradient: 'linear-gradient(135deg, #334155 0%, #0f172a 68%, #09090b 100%)',
    initials: 'KH',
    accessible: false,
    unavailableCatalog: [
      { id: 'kh-1', title: 'Low Tide Index', album: 'Steel Piers', year: 2120, durationLabel: '5:31' },
      { id: 'kh-2', title: 'Drydock Lantern', album: 'Steel Piers', year: 2120, durationLabel: '4:46' },
      { id: 'kh-3', title: 'Anchor Line', album: 'Winter Freight', year: 2118, durationLabel: '6:02' },
    ],
  },
  {
    id: 'marigold-static',
    name: 'Marigold Static',
    genre: 'Lo-Fi / Bedroom Synth',
    monthlyListeners: '154,900 monthly listeners',
    bio: 'Warm cassette-loop beatmaker blending muted keys with rain-soaked street ambiance.',
    accentGradient: 'linear-gradient(135deg, #b45309 0%, #451a03 65%, #09090b 100%)',
    initials: 'MS',
    verified: true,
    accessible: false,
    unavailableCatalog: [
      { id: 'ms-1', title: 'Amber Tram', album: 'Tape 04', year: 2121, durationLabel: '2:48' },
      { id: 'ms-2', title: 'Paper Cup Coffee', album: 'Tape 04', year: 2121, durationLabel: '3:12' },
      { id: 'ms-3', title: 'Subway Window', album: 'Tape 03', year: 2119, durationLabel: '2:56' },
    ],
  },
  {
    id: 'sable-transit',
    name: 'Sable Transit',
    genre: 'Minimal Techno',
    monthlyListeners: '312,005 monthly listeners',
    bio: 'Precision modular percussion built for subterranean commuter tunnels and midnight sets.',
    accentGradient: 'linear-gradient(135deg, #065f46 0%, #022c22 65%, #09090b 100%)',
    initials: 'ST',
    verified: true,
    accessible: false,
    unavailableCatalog: [
      { id: 'st-1', title: 'Platform 9', album: 'Last Rail', year: 2121, durationLabel: '4:55' },
      { id: 'st-2', title: 'Turnstile Pulse', album: 'Last Rail', year: 2121, durationLabel: '5:14' },
      { id: 'st-3', title: 'Concrete Echo', album: 'Line B', year: 2120, durationLabel: '4:38' },
    ],
  },
  {
    id: 'nora-halcyon',
    name: 'Nora Halcyon',
    genre: 'Chamber Folk',
    monthlyListeners: '67,480 monthly listeners',
    bio: 'Intimate vocal arrangements backed by nylon guitar, upright bass, and sparse cello.',
    accentGradient: 'linear-gradient(135deg, #7f1d1d 0%, #450a0a 65%, #09090b 100%)',
    initials: 'NH',
    accessible: false,
    unavailableCatalog: [
      { id: 'nh-1', title: 'Cedar Stairs', album: 'Upstairs Light', year: 2120, durationLabel: '3:51' },
      { id: 'nh-2', title: 'Pressed Leaves', album: 'Upstairs Light', year: 2120, durationLabel: '3:24' },
    ],
  },
  {
    id: 'glass-corridor',
    name: 'The Glass Corridor',
    genre: 'Alternative Rock',
    monthlyListeners: '509,120 monthly listeners',
    bio: 'Four-piece indie rock band touring across Union City university halls and mid-sized venues.',
    accentGradient: 'linear-gradient(135deg, #52525b 0%, #18181b 68%, #09090b 100%)',
    initials: 'GC',
    verified: true,
    accessible: false,
    unavailableCatalog: [
      { id: 'gc-1', title: 'East Wing', album: 'Echoes of Concrete', year: 2121, durationLabel: '3:39' },
      { id: 'gc-2', title: 'Headlights', album: 'Echoes of Concrete', year: 2121, durationLabel: '4:06' },
      { id: 'gc-3', title: 'Bicycles at Noon', album: 'Sidewalk Radio', year: 2119, durationLabel: '3:15' },
    ],
  },
];

export const EARPIECE_PLAYLISTS: EarpiecePlaylist[] = [
  {
    id: EARPIECE_MY_LIST_ID,
    name: 'My list',
    description: 'Saved local tracks ready for playback.',
    owner: 'Natalie Velez',
    coverUrl: EARPIECE_COVER_ART.myList,
    coverScaleClass: 'scale-[1.12]',
    accentGradient: 'linear-gradient(135deg, #059669 0%, #064e3b 52%, #09090b 100%)',
    trackIds: EARPIECE_TRACKS.map((t) => t.id),
    accessible: true,
  },
  {
    id: 'late-night-static',
    name: 'Late Night Static',
    description: 'Ambient tapes and broadcast drift for 2 AM study sessions.',
    owner: 'Earpiece Editorial',
    accentGradient: 'linear-gradient(135deg, #0f766e 0%, #115e59 55%, #09090b 100%)',
    trackIds: [],
    accessible: false,
    displayTrackCount: 18,
    displayDurationLabel: '1 hr 14 min',
  },
  {
    id: 'campus-acoustic',
    name: 'Riverdale Acoustics',
    description: 'Quiet hall recordings and student showcase picks.',
    owner: 'Earpiece Editorial',
    accentGradient: 'linear-gradient(135deg, #3730a3 0%, #1e1b4b 55%, #09090b 100%)',
    trackIds: [],
    accessible: false,
    displayTrackCount: 24,
    displayDurationLabel: '1 hr 36 min',
  },
  {
    id: 'union-city-underground',
    name: 'Union City After Hours',
    description: 'Modular beats and rain-slicked electronics.',
    owner: 'Earpiece Editorial',
    accentGradient: 'linear-gradient(135deg, #991b1b 0%, #450a0a 55%, #09090b 100%)',
    trackIds: [],
    accessible: false,
    displayTrackCount: 31,
    displayDurationLabel: '2 hr 08 min',
  },
];

export function findEarpieceTrackById(trackId?: string | null): EarpieceTrack | undefined {
  if (!trackId) return undefined;
  return EARPIECE_TRACKS.find((t) => t.id === trackId);
}

export function findEarpieceArtistById(artistId?: string | null): EarpieceArtist | undefined {
  if (!artistId) return undefined;
  return EARPIECE_ARTISTS.find((a) => a.id === artistId);
}

export function findEarpiecePlaylistById(playlistId?: string | null): EarpiecePlaylist | undefined {
  if (!playlistId) return undefined;
  return EARPIECE_PLAYLISTS.find((p) => p.id === playlistId);
}

export function formatEarpieceTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function formatEarpieceTotalDuration(tracks: EarpieceTrack[]): string {
  const totalSec = Math.round(tracks.reduce((sum, t) => sum + t.durationSec, 0));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins} min ${secs} sec`;
}
