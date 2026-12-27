import { useState } from 'react';
import { Check, Image, Moon, RotateCcw, Sun, User } from 'lucide-react';
import {
  NATALIE_AVATAR_BG_CLASS,
  NATALIE_AVATAR_IMG_CLASS,
  USER_PROFILE,
  WALLPAPER_PRESETS,
} from '../../data/defaults';
import type { OSSettings, ThemeMode } from '../../types/os';

interface SettingsAppProps {
  settings: OSSettings;
  folderCount: number;
  noteCount: number;
  trashCount: number;
  onUpdateSettings: (patch: Partial<OSSettings>) => void;
  onResetOSData: () => void;
}

type SettingsTab = 'personalization' | 'system';

export function SettingsApp({
  settings,
  folderCount,
  noteCount,
  trashCount,
  onUpdateSettings,
  onResetOSData,
}: SettingsAppProps) {
  const [tab, setTab] = useState<SettingsTab>('personalization');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleTheme = (theme: ThemeMode) => {
    onUpdateSettings({ theme });
  };

  return (
    <div className="flex h-full w-full bg-white dark:bg-[#141923] text-slate-900 dark:text-slate-100">
      {/* Sidebar */}
      <aside className="w-[186px] sm:w-[216px] shrink-0 border-r border-slate-200 dark:border-white/10 bg-slate-50/90 dark:bg-[#10151e] p-3 flex flex-col gap-1">
        <div className="flex items-center gap-2.5 px-2 py-2.5 mb-2">
          <div
            className={`w-9 h-9 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${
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
              <span className="text-[12px] font-semibold text-white">NV</span>
            )}
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-semibold truncate">{USER_PROFILE.fullName}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {USER_PROFILE.accountType}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setTab('personalization')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
            tab === 'personalization'
              ? 'bg-blue-500/12 text-blue-700 dark:text-blue-300'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/8'
          }`}
        >
          <Image className="w-4 h-4 shrink-0" />
          <span>Personalization</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('system')}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
            tab === 'system'
              ? 'bg-blue-500/12 text-blue-700 dark:text-blue-300'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/8'
          }`}
        >
          <User className="w-4 h-4 shrink-0" />
          <span>Account & System</span>
        </button>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 overflow-y-auto os-scroll p-6">
        {tab === 'personalization' ? (
          <div className="max-w-[560px] space-y-8">
            <div>
              <h2 className="text-[20px] font-semibold tracking-tight">Personalization</h2>
              <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                Customize your desktop background and appearance mode.
              </p>
            </div>

            {/* Appearance Toggle */}
            <section>
              <h3 className="text-[13.5px] font-semibold mb-3">Appearance</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleTheme('light')}
                  className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    settings.theme === 'light'
                      ? 'border-blue-600 bg-blue-500/6 dark:bg-blue-500/12'
                      : 'border-slate-200 dark:border-white/12 hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Sun className="w-4 h-4 text-amber-500" />
                    <div>
                      <div className="text-[13px] font-semibold">Light</div>
                      <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                        Bright window surfaces
                      </div>
                    </div>
                  </div>
                  {settings.theme === 'light' && (
                    <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleTheme('dark')}
                  className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    settings.theme === 'dark'
                      ? 'border-blue-600 bg-blue-500/6 dark:bg-blue-500/12'
                      : 'border-slate-200 dark:border-white/12 hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Moon className="w-4 h-4 text-blue-500" />
                    <div>
                      <div className="text-[13px] font-semibold">Dark</div>
                      <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                        Low-glare slate surfaces
                      </div>
                    </div>
                  </div>
                  {settings.theme === 'dark' && (
                    <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  )}
                </button>
              </div>
            </section>

            {/* Wallpaper Selection */}
            <section>
              <h3 className="text-[13.5px] font-semibold mb-3">Desktop Wallpaper</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WALLPAPER_PRESETS.map((wp) => {
                  const selected = settings.wallpaperId === wp.id;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      onClick={() => onUpdateSettings({ wallpaperId: wp.id })}
                      className={`group rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-blue-600 ring-2 ring-blue-500/30'
                          : 'border-slate-200 dark:border-white/12 hover:border-slate-300 dark:hover:border-white/25'
                      }`}
                    >
                      <div
                        className="relative aspect-[16/9] w-full overflow-hidden"
                        style={{ background: wp.fallbackGradient }}
                      >
                        <img
                          src={wp.src}
                          alt={wp.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        {selected && (
                          <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                      <div className="px-3 py-2 bg-white dark:bg-[#1b2230]">
                        <div className="text-[13px] font-semibold">{wp.name}</div>
                        <div className="text-[11.5px] text-slate-500 dark:text-slate-400">
                          {wp.subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          <div className="max-w-[520px] space-y-7">
            <div>
              <h2 className="text-[20px] font-semibold tracking-tight">Account & System</h2>
              <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                Local profile details and saved workspace data.
              </p>
            </div>

            <div className="flex items-center gap-4 pb-6 border-b border-slate-200 dark:border-white/10">
              <div
                className={`w-16 h-16 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${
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
                  <span className="text-lg font-semibold text-white">NV</span>
                )}
              </div>
              <div>
                <div className="text-[16px] font-semibold">{USER_PROFILE.fullName}</div>
                <div className="text-[12.5px] text-slate-500 dark:text-slate-400">
                  {USER_PROFILE.deviceName} · {USER_PROFILE.accountType}
                </div>
              </div>
            </div>

            <dl className="space-y-3 text-[13px] pb-6 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Saved Folders</dt>
                <dd className="font-mono tabular-nums font-medium">{folderCount}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Saved Notes</dt>
                <dd className="font-mono tabular-nums font-medium">{noteCount}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-500 dark:text-slate-400">Items in Recycle Bin</dt>
                <dd className="font-mono tabular-nums font-medium">{trashCount}</dd>
              </div>
            </dl>

            <section>
              <h3 className="text-[13.5px] font-semibold">Reset Computer Data</h3>
              <p className="mt-1 text-[12.5px] text-slate-500 dark:text-slate-400">
                Restore default folders, sample notes, empty Recycle Bin, and reset appearance settings.
              </p>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="mt-3.5 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[12.5px] font-medium border border-slate-200 dark:border-white/14 hover:bg-slate-100 dark:hover:bg-white/8 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to defaults</span>
                </button>
              ) : (
                <div className="mt-3.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetOSData();
                      setConfirmReset(false);
                    }}
                    className="px-3.5 py-2 rounded-lg text-[12.5px] font-medium bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3.5 py-2 rounded-lg text-[12.5px] font-medium hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
