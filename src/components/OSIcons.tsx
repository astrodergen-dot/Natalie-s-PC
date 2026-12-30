import type { AppId, FolderKind } from '../types/os';

interface IconProps {
  className?: string;
}

export function StartLogoIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3" width="8.2" height="8.2" rx="1.8" fill="#3B82F6" />
      <rect x="12.8" y="3" width="8.2" height="8.2" rx="1.8" fill="#60A5FA" />
      <rect x="3" y="12.8" width="8.2" height="8.2" rx="1.8" fill="#2563EB" />
      <rect x="12.8" y="12.8" width="8.2" height="8.2" rx="1.8" fill="#93C5FD" />
    </svg>
  );
}

export function FolderIcon({
  kind = 'default',
  className = 'w-12 h-12',
}: {
  kind?: FolderKind;
  className?: string;
}) {
  const palette: Record<FolderKind, { back: string; frontTop: string; frontBottom: string; glyph: string }> = {
    default: { back: '#D99B1E', frontTop: '#FCD34D', frontBottom: '#F5B52E', glyph: '#92400E' },
    documents: { back: '#2563EB', frontTop: '#60A5FA', frontBottom: '#3B82F6', glyph: '#FFFFFF' },
    pictures: { back: '#0284C7', frontTop: '#38BDF8', frontBottom: '#0EA5E9', glyph: '#FFFFFF' },
    videos: { back: '#4F46E5', frontTop: '#818CF8', frontBottom: '#6366F1', glyph: '#FFFFFF' },
    music: { back: '#DB2777', frontTop: '#F472B6', frontBottom: '#EC4899', glyph: '#FFFFFF' },
    downloads: { back: '#059669', frontTop: '#34D399', frontBottom: '#10B981', glyph: '#FFFFFF' },
    desktop: { back: '#475569', frontTop: '#94A3B8', frontBottom: '#64748B', glyph: '#FFFFFF' },
    usb: { back: '#334155', frontTop: '#64748B', frontBottom: '#475569', glyph: '#FFFFFF' },
  };

  const c = palette[kind];
  const gradId = `fld-${kind}`;

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="18" x2="0" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor={c.frontTop} />
          <stop offset="1" stopColor={c.frontBottom} />
        </linearGradient>
      </defs>
      <path
        d="M6 16C6 12.6863 8.68629 10 12 10H23.6C25.27 10 26.86 10.696 27.99 11.92L31.4 15.6C32.16 16.42 33.23 16.89 34.35 16.89H52C55.3137 16.89 58 19.5763 58 22.89V48C58 51.3137 55.3137 54 52 54H12C8.68629 54 6 51.3137 6 48V16Z"
        fill={c.back}
      />
      <rect x="10" y="18" width="44" height="6" rx="2" fill="rgba(255,255,255,0.88)" />
      <rect x="6" y="21" width="52" height="33" rx="5.5" fill={`url(#${gradId})`} />
      <path d="M6 26.5C6 23.4624 8.46243 21 11.5 21H52.5C55.5376 21 58 23.4624 58 26.5V27.5H6V26.5Z" fill="rgba(255,255,255,0.22)" />

      {kind === 'documents' && (
        <g stroke={c.glyph} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.92">
          <path d="M25 30H35L40 35V46C40 46.8 39.3 47.5 38.5 47.5H25C24.2 47.5 23.5 46.8 23.5 46V31.5C23.5 30.7 24.2 30 25 30Z" />
          <line x1="27.5" y1="38" x2="36" y2="38" />
          <line x1="27.5" y1="42.5" x2="34" y2="42.5" />
        </g>
      )}
      {kind === 'pictures' && (
        <g opacity="0.92">
          <rect x="22" y="30" width="20" height="15" rx="2.5" stroke={c.glyph} strokeWidth="2.3" />
          <circle cx="28" cy="35.5" r="2" fill={c.glyph} />
          <path d="M23.5 43L29 38L33 41.5L36.5 37.5L40.5 43" stroke={c.glyph} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === 'videos' && (
        <g opacity="0.94">
          <rect x="22" y="30.5" width="20" height="14.5" rx="3" stroke={c.glyph} strokeWidth="2.3" />
          <path d="M30 34.5L36 37.75L30 41V34.5Z" fill={c.glyph} />
        </g>
      )}
      {kind === 'music' && (
        <g opacity="0.94">
          <path d="M29 42.5V31.5L40 29.5V40.5" stroke={c.glyph} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="26.5" cy="43" r="2.8" fill={c.glyph} />
          <circle cx="37.5" cy="41" r="2.8" fill={c.glyph} />
        </g>
      )}
      {kind === 'downloads' && (
        <g stroke={c.glyph} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.94">
          <line x1="32" y1="29.5" x2="32" y2="41.5" />
          <path d="M26.5 37L32 42.5L37.5 37" />
          <line x1="24" y1="46" x2="40" y2="46" />
        </g>
      )}
      {kind === 'desktop' && (
        <g stroke={c.glyph} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" opacity="0.94">
          <rect x="22" y="30" width="20" height="13" rx="2" />
          <line x1="32" y1="43" x2="32" y2="46.5" />
          <line x1="27.5" y1="46.5" x2="36.5" y2="46.5" />
        </g>
      )}
    </svg>
  );
}

export function AppFilesIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="app-files-grad" x1="0" y1="20" x2="0" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FCD34D" />
          <stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <path
        d="M6 16C6 12.6863 8.68629 10 12 10H24C25.67 10 27.26 10.7 28.39 11.92L31.7 15.5C32.45 16.32 33.52 16.8 34.64 16.8H52C55.3137 16.8 58 19.4863 58 22.8V48C58 51.3137 55.3137 54 52 54H12C8.68629 54 6 51.3137 6 48V16Z"
        fill="#D97706"
      />
      <rect x="10" y="17.5" width="44" height="6" rx="2" fill="#FFFFFF" opacity="0.9" />
      <rect x="6" y="21" width="52" height="33" rx="6" fill="url(#app-files-grad)" />
      <rect x="19" y="34" width="26" height="10" rx="2.5" fill="#1D4ED8" />
      <rect x="24" y="38" width="16" height="2" rx="1" fill="#BFDBFE" />
    </svg>
  );
}

export function AppRecycleBinIcon({
  hasItems = false,
  className = 'w-11 h-11',
}: {
  hasItems?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="bin-glass" x1="16" y1="18" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E2E8F0" stopOpacity="0.96" />
          <stop offset="1" stopColor="#94A3B8" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="17" rx="17" ry="4.5" fill="#64748B" />
      {hasItems && (
        <g>
          <path d="M22 18L26 10L33 13L30 20H22Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1" />
          <path d="M31 19L35 9L43 14L39 20H31Z" fill="#E0F2FE" stroke="#93C5FD" strokeWidth="1" />
        </g>
      )}
      <path
        d="M15 17H49L44.5 50.5C44.1 53.1 41.9 55 39.3 55H24.7C22.1 55 19.9 53.1 19.5 50.5L15 17Z"
        fill="url(#bin-glass)"
        stroke="#64748B"
        strokeWidth="1.5"
      />
      <ellipse cx="32" cy="17" rx="17" ry="4.2" fill="none" stroke="#CBD5E1" strokeWidth="2" />
      <path d="M25 27V47M32 27V47M39 27V47" stroke="#475569" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
    </svg>
  );
}

export function AppBrowserIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="br-grad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#38BDF8" />
          <stop offset="0.55" stopColor="#2563EB" />
          <stop offset="1" stopColor="#1E40AF" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="24" fill="url(#br-grad)" />
      <ellipse cx="32" cy="32" rx="10.5" ry="23" stroke="rgba(255,255,255,0.62)" strokeWidth="2.2" />
      <line x1="9" y1="32" x2="55" y2="32" stroke="rgba(255,255,255,0.62)" strokeWidth="2.2" />
      <path d="M13 21H51M13 43H51" stroke="rgba(255,255,255,0.42)" strokeWidth="2" />
      <circle cx="32" cy="32" r="24" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
    </svg>
  );
}

export function AppNotesIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="notes-grad" x1="12" y1="10" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FEF08A" />
          <stop offset="1" stopColor="#FACC15" />
        </linearGradient>
      </defs>
      <rect x="11" y="10" width="42" height="44" rx="7" fill="url(#notes-grad)" />
      <path d="M11 17C11 13.134 14.134 10 18 10H46C49.866 10 53 13.134 53 17V21H11V17Z" fill="#EAB308" />
      <line x1="20" y1="30" x2="44" y2="30" stroke="#854D0E" strokeWidth="2.6" strokeLinecap="round" opacity="0.6" />
      <line x1="20" y1="37" x2="44" y2="37" stroke="#854D0E" strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
      <line x1="20" y1="44" x2="35" y2="44" stroke="#854D0E" strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

export function AppSettingsIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gear-grad" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor="#94A3B8" />
          <stop offset="1" stopColor="#475569" />
        </linearGradient>
      </defs>
      <path
        d="M27.4 9.5C27.9 7.8 29.5 6.7 31.3 6.7H32.7C34.5 6.7 36.1 7.8 36.6 9.5L37.8 13.4C39.2 13.9 40.5 14.6 41.7 15.5L45.6 14.4C47.3 13.9 49.1 14.6 50.1 16.1L50.8 17.3C51.8 18.8 51.6 20.8 50.4 22.1L47.7 25.1C48.1 26.6 48.3 28.2 48.3 29.8V34.2C48.3 35.8 48.1 37.4 47.7 38.9L50.4 41.9C51.6 43.2 51.8 45.2 50.8 46.7L50.1 47.9C49.1 49.4 47.3 50.1 45.6 49.6L41.7 48.5C40.5 49.4 39.2 50.1 37.8 50.6L36.6 54.5C36.1 56.2 34.5 57.3 32.7 57.3H31.3C29.5 57.3 27.9 56.2 27.4 54.5L26.2 50.6C24.8 50.1 23.5 49.4 22.3 48.5L18.4 49.6C16.7 50.1 14.9 49.4 13.9 47.9L13.2 46.7C12.2 45.2 12.4 43.2 13.6 41.9L16.3 38.9C15.9 37.4 15.7 35.8 15.7 34.2V29.8C15.7 28.2 15.9 26.6 16.3 25.1L13.6 22.1C12.4 20.8 12.2 18.8 13.2 17.3L13.9 16.1C14.9 14.6 16.7 13.9 18.4 14.4L22.3 15.5C23.5 14.6 24.8 13.9 26.2 13.4L27.4 9.5Z"
        fill="url(#gear-grad)"
      />
      <circle cx="32" cy="32" r="10.5" fill="#F1F5F9" stroke="#334155" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="4.5" fill="#3B82F6" />
    </svg>
  );
}

export function AppUsbDriveIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="usb-body" x1="16" y1="22" x2="48" y2="56" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E2E8F0" />
          <stop offset="0.5" stopColor="#94A3B8" />
          <stop offset="1" stopColor="#475569" />
        </linearGradient>
        <linearGradient id="usb-metal" x1="21" y1="8" x2="43" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F8FAFC" />
          <stop offset="1" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      {/* Metallic connector */}
      <rect x="21" y="7" width="22" height="17" rx="2.5" fill="url(#usb-metal)" stroke="#475569" strokeWidth="1.5" />
      <rect x="25.5" y="11" width="4.5" height="6" rx="1" fill="#334155" />
      <rect x="34" y="11" width="4.5" height="6" rx="1" fill="#334155" />
      {/* Body casing */}
      <rect x="14" y="22" width="36" height="33" rx="7" fill="url(#usb-body)" stroke="#334155" strokeWidth="1.6" />
      <rect x="18" y="25" width="28" height="4" rx="2" fill="rgba(255,255,255,0.45)" />
      {/* Subtle accent band + status notch */}
      <rect x="22" y="34" width="20" height="12" rx="3" fill="#1E293B" opacity="0.88" />
      <path d="M32 36.5L35 41H29L32 36.5Z" fill="#38BDF8" />
      <rect x="27" y="42.5" width="10" height="1.5" rx="0.75" fill="#94A3B8" />
    </svg>
  );
}

export function AppVideoPlayerIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="vp-bg" x1="8" y1="10" x2="56" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <rect x="8" y="12" width="48" height="40" rx="9" fill="url(#vp-bg)" />
      <rect x="12" y="16" width="40" height="32" rx="6" fill="rgba(15,23,42,0.22)" />
      <path d="M27 23.5L42 32L27 40.5V23.5Z" fill="#FFFFFF" />
    </svg>
  );
}

export function VideoFileIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2.5" y="4" width="19" height="16" rx="3.2" fill="#2563EB" />
      <path d="M10 8.5L16 12L10 15.5V8.5Z" fill="#FFFFFF" />
    </svg>
  );
}

export function AppCmdIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="10" width="52" height="44" rx="6" fill="#475569" />
      <rect x="8" y="12" width="48" height="40" rx="4.5" fill="#0C0C0C" />
      <path d="M8 16.5C8 14.0147 10.0147 12 12.5 12H51.5C53.9853 12 56 14.0147 56 16.5V20H8V16.5Z" fill="#E2E8F0" />
      <circle cx="13.5" cy="16" r="1.4" fill="#64748B" />
      <circle cx="18.5" cy="16" r="1.4" fill="#64748B" />
      <path
        d="M17 29.5L26.5 36L17 42.5"
        stroke="#F8FAFC"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="30.5" y1="43" x2="43.5" y2="43" stroke="#F8FAFC" strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  );
}

export function AppEarpieceIcon({ className = 'w-11 h-11' }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="earpiece-bg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#18181B" />
          <stop offset="1" stopColor="#09090B" />
        </linearGradient>
        <linearGradient id="earpiece-ear" x1="16" y1="12" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#34D399" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="52" height="52" rx="14" fill="url(#earpiece-bg)" stroke="#27272A" strokeWidth="1.5" />
      {/* Left wolf ear outer */}
      <path
        d="M15.5 46L13.5 18.5C13.3 15.8 16.4 14.3 18.4 16.1L29.5 26.2C30.3 26.9 30.2 28.1 29.4 28.9L20.5 38.2L25 46H15.5Z"
        fill="url(#earpiece-ear)"
      />
      {/* Left wolf ear inner cutout */}
      <path
        d="M18.4 40L17.2 22.8L25.2 29.8L18.4 40Z"
        fill="#09090B"
        opacity="0.86"
      />
      {/* Right wolf ear outer */}
      <path
        d="M48.5 46L50.5 18.5C50.7 15.8 47.6 14.3 45.6 16.1L34.5 26.2C33.7 26.9 33.8 28.1 34.6 28.9L43.5 38.2L39 46H48.5Z"
        fill="url(#earpiece-ear)"
      />
      {/* Right wolf ear inner cutout */}
      <path
        d="M45.6 40L46.8 22.8L38.8 29.8L45.6 40Z"
        fill="#09090B"
        opacity="0.86"
      />
      {/* Subtle sound-bridge arc between the ears */}
      <path
        d="M25.5 43.5C27.4 41.2 29.6 40 32 40C34.4 40 36.6 41.2 38.5 43.5"
        stroke="#6EE7B7"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

export function AppIcon({
  appId,
  className = 'w-11 h-11',
  recycleBinHasItems = false,
}: {
  appId: AppId;
  className?: string;
  recycleBinHasItems?: boolean;
}) {
  switch (appId) {
    case 'files':
      return <AppFilesIcon className={className} />;
    case 'recycle-bin':
      return <AppRecycleBinIcon hasItems={recycleBinHasItems} className={className} />;
    case 'browser':
      return <AppBrowserIcon className={className} />;
    case 'notes':
      return <AppNotesIcon className={className} />;
    case 'settings':
      return <AppSettingsIcon className={className} />;
    case 'video-player':
      return <AppVideoPlayerIcon className={className} />;
    case 'cmd':
      return <AppCmdIcon className={className} />;
    case 'earpiece':
      return <AppEarpieceIcon className={className} />;
  }
}
