import { useMemo, useState } from 'react';
import { Lock, Search } from 'lucide-react';
import {
  APP_DEFINITIONS,
  BROWSER_ENABLED,
  DESKTOP_SHORTCUTS,
  NATALIE_AVATAR_BG_CLASS,
  NATALIE_AVATAR_IMG_CLASS,
  ROOT_FOLDER_ID,
  USER_PROFILE,
} from '../data/defaults';
import type { AppId, FSNode } from '../types/os';
import { AppIcon, FolderIcon } from './OSIcons';

interface StartMenuProps {
  fsNodes: FSNode[];
  recycleBinHasItems: boolean;
  onOpenApp: (appId: AppId, folderId?: string) => void;
  onLock: () => void;
  onClose: () => void;
}

export function StartMenu({
  fsNodes,
  recycleBinHasItems,
  onOpenApp,
  onLock,
  onClose,
}: StartMenuProps) {
  const [query, setQuery] = useState('');
  const [avatarFailed, setAvatarFailed] = useState(false);

  const rootFolders = useMemo(
    () => fsNodes.filter((n) => n.parentId === ROOT_FOLDER_ID && n.type === 'folder' && !n.hidden),
    [fsNodes],
  );

  const q = query.trim().toLowerCase();
  const filteredApps = DESKTOP_SHORTCUTS.filter((id) =>
    APP_DEFINITIONS[id].label.toLowerCase().includes(q),
  );
  const filteredFolders = q
    ? rootFolders.filter((f) => f.name.toLowerCase().includes(q))
    : rootFolders.slice(0, 6);

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed bottom-[60px] left-3 sm:left-1/2 sm:-translate-x-1/2 z-[9000] w-[calc(100vw-24px)] max-w-[520px] rounded-2xl os-glass border border-white/55 dark:border-white/12 shadow-2xl overflow-hidden animate-menu-pop text-slate-900 dark:text-slate-100"
    >
      <div className="p-5 pb-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search apps and folders"
            autoFocus
            className="w-full rounded-lg bg-white/80 dark:bg-slate-900/65 border border-slate-200/80 dark:border-white/12 pl-10 pr-3.5 py-2 text-[13px] text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500/70"
          />
        </div>

        {/* Pinned Apps */}
        <div className="mt-5">
          <div className="text-[12px] font-semibold text-slate-600 dark:text-slate-400 px-1 mb-2.5">
            {q ? 'Applications' : 'Pinned'}
          </div>
          {filteredApps.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
              {filteredApps.map((appId) => {
                const def = APP_DEFINITIONS[appId];
                const isUnavailable = appId === 'browser' && !BROWSER_ENABLED;
                return (
                  <button
                    key={appId}
                    type="button"
                    title={isUnavailable ? 'Currently unavailable' : undefined}
                    aria-disabled={isUnavailable || undefined}
                    onClick={() => {
                      onOpenApp(appId);
                      onClose();
                    }}
                    className={`flex flex-col items-center justify-center gap-1.5 py-3 px-1.5 rounded-xl hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors cursor-pointer ${
                      isUnavailable ? 'opacity-55' : ''
                    }`}
                  >
                    <AppIcon
                      appId={appId}
                      recycleBinHasItems={recycleBinHasItems}
                      className="w-8 h-8"
                    />
                    <span className="text-[11.5px] font-medium text-center leading-tight line-clamp-2">
                      {def.label}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-[12.5px] text-slate-500 px-1 py-2">No matching applications.</p>
          )}
        </div>

        {/* Quick Folders */}
        <div className="mt-5">
          <div className="text-[12px] font-semibold text-slate-600 dark:text-slate-400 px-1 mb-2">
            Folders
          </div>
          {filteredFolders.length > 0 ? (
            <div className="grid grid-cols-2 gap-1">
              {filteredFolders.map((folder) => (
                <button
                  key={folder.id}
                  type="button"
                  onClick={() => {
                    onOpenApp('files', folder.id);
                    onClose();
                  }}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors text-left cursor-pointer"
                >
                  <FolderIcon kind={folder.folderKind} className="w-6 h-6 shrink-0" />
                  <span className="text-[12.5px] font-medium truncate">{folder.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[12.5px] text-slate-500 px-1 py-2">No matching folders.</p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 bg-slate-900/5 dark:bg-black/25 border-t border-slate-900/8 dark:border-white/8 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            onOpenApp('settings');
            onClose();
          }}
          className="flex items-center gap-2.5 px-2 py-1 rounded-lg hover:bg-slate-900/6 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <div
            className={`w-7 h-7 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${
              !avatarFailed ? NATALIE_AVATAR_BG_CLASS : 'bg-slate-700'
            }`}
          >
            {!avatarFailed ? (
              <img
                src={USER_PROFILE.avatarUrl}
                alt={USER_PROFILE.fullName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className={NATALIE_AVATAR_IMG_CLASS}
              />
            ) : (
              <span className="text-[11px] font-semibold text-white">NV</span>
            )}
          </div>
          <span className="text-[12.5px] font-medium">{USER_PROFILE.fullName}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onClose();
            onLock();
          }}
          title="Lock computer"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-900/8 dark:hover:bg-white/12 transition-colors cursor-pointer"
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Lock</span>
        </button>
      </div>
    </div>
  );
}
