import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Lock, Wifi } from 'lucide-react';
import {
  NATALIE_AVATAR_BG_CLASS,
  NATALIE_AVATAR_IMG_CLASS,
  USER_PROFILE,
} from '../data/defaults';
import type { WallpaperPreset } from '../types/os';

interface LoginScreenProps {
  wallpaper: WallpaperPreset;
  onUnlock: () => void;
}

export function LoginScreen({ wallpaper, onUnlock }: LoginScreenProps) {
  const [now, setNow] = useState(() => new Date());
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setBgFailed(false);
  }, [wallpaper.src]);

  useEffect(() => {
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 120);
    return () => window.clearTimeout(focusTimer);
  }, []);

  const timeString = now.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

  const dateString = now.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isLeaving) return;

    if (password === USER_PROFILE.passwordExact) {
      setError('');
      setIsLeaving(true);
      window.setTimeout(() => {
        onUnlock();
      }, 420);
    } else {
      setError('The password is incorrect. Please try again.');
      setShakeKey((k) => k + 1);
      setPassword('');
      inputRef.current?.focus();
    }
  };

  return (
    <div
      className={`fixed inset-0 z-50 overflow-hidden transition-all duration-500 ease-out ${
        isLeaving ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{ background: wallpaper.fallbackGradient }}
    >
      {/* Background wallpaper */}
      {!bgFailed && (
        <img
          src={wallpaper.src}
          alt={wallpaper.name}
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover scale-105 blur-[14px] brightness-[0.72] saturate-[1.08] transition-all duration-700"
        />
      )}

      {/* Atmospheric contrast scrim */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-slate-950/35 via-slate-950/42 to-slate-950/65"
        aria-hidden="true"
      />

      {/* Main layout */}
      <div className="relative z-10 h-full w-full flex flex-col justify-between px-6 py-8 md:px-10 md:py-9">
        {/* Top clock & date */}
        <div className="flex flex-col items-center text-center text-white pt-2 md:pt-4">
          <div className="text-[clamp(2.8rem,6.5vw,4.8rem)] font-medium leading-none tracking-tight tabular-nums drop-shadow-md">
            {timeString}
          </div>
          <div className="mt-2.5 text-[15px] md:text-[17px] font-medium text-white/88 tracking-wide drop-shadow-sm">
            {dateString}
          </div>
        </div>

        {/* Center login prompt */}
        <div className="flex flex-col items-center -mt-4">
          {/* Avatar */}
          <div
            className={`w-28 h-28 md:w-32 md:h-32 rounded-full overflow-hidden ring-2 ring-white/45 shadow-2xl flex items-center justify-center ${
              !avatarFailed ? NATALIE_AVATAR_BG_CLASS : 'bg-slate-800/70'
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
              <span className="text-3xl font-semibold text-white/95 tracking-tight">NV</span>
            )}
          </div>

          <h1 className="mt-5 text-[24px] md:text-[26px] font-semibold text-white tracking-tight drop-shadow-sm">
            {USER_PROFILE.fullName}
          </h1>

          <form onSubmit={handleSubmit} className="mt-5 w-full max-w-[290px] flex flex-col items-center">
            <div
              key={shakeKey}
              className={`w-full relative flex items-center rounded-lg bg-slate-900/55 backdrop-blur-xl border transition-colors shadow-lg ${
                error
                  ? 'border-red-400/80 animate-shake'
                  : 'border-white/28 focus-within:border-white/75 focus-within:bg-slate-900/68'
              }`}
            >
              <input
                ref={inputRef}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Password"
                aria-label="Password"
                autoComplete="off"
                spellCheck={false}
                className="w-full bg-transparent text-white placeholder:text-white/55 text-[14px] px-3.5 py-2.5 pr-[74px] outline-none rounded-lg"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-[38px] p-1.5 rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>

              <button
                type="submit"
                aria-label="Sign in"
                className="absolute right-1.5 w-7 h-7 rounded-md flex items-center justify-center bg-white/16 hover:bg-white/28 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Error or quiet prompt line */}
            <div className="min-h-[28px] mt-2.5 flex items-center justify-center text-center">
              {error ? (
                <p role="alert" className="text-[13px] font-medium text-red-200 drop-shadow-sm">
                  {error}
                </p>
              ) : (
                <p className="text-[12px] text-white/60">Enter password to unlock</p>
              )}
            </div>

            <button
              type="submit"
              className="mt-2 px-6 py-2 rounded-lg text-[13px] font-medium text-white bg-white/14 hover:bg-white/24 border border-white/22 backdrop-blur-md transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              Sign in
            </button>
          </form>
        </div>

        {/* Bottom minimal corner status */}
        <div className="flex items-center justify-between text-white/75 text-[12px] px-1">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 opacity-80" />
            <span>{USER_PROFILE.deviceName}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Wifi className="w-4 h-4 opacity-85" />
            <span className="hidden sm:inline opacity-80">Connected</span>
          </div>
        </div>
      </div>
    </div>
  );
}
