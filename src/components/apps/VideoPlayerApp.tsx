import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  AlertCircle,
  AlertTriangle,
  Film,
  Loader2,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CLOUDFLARE_R2_BASE_URL,
  cloudflareVideos,
  detectVideoPlaybackKind,
  findCloudVideoById,
  getVideoExtension,
  resolveVideoUrl,
  toCloudflareStreamIframeUrl,
} from '../../config/cloudflareVideos';

interface VideoPlayerAppProps {
  videoId?: string;
  replayNonce?: number;
  initialVolume: number;
  unlockedVideoIds?: string[];
  onClose: () => void;
  onUpdateTitle: (title: string) => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function VideoPlayerApp({
  videoId,
  replayNonce,
  initialVolume,
  unlockedVideoIds = [],
  onClose,
  onUpdateTitle,
}: VideoPlayerAppProps) {
  const video = useMemo(
    () => findCloudVideoById(videoId) ?? cloudflareVideos[0] ?? null,
    [videoId],
  );

  const isCorrupted = Boolean(video?.corrupted) && !unlockedVideoIds.includes(video!.id);
  const resolvedUrl = video ? resolveVideoUrl(video.url) : '';
  const playbackKind = video ? detectVideoPlaybackKind(video.url) : 'unconfigured';
  const extension = video ? getVideoExtension(video) : 'mp4';

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const onUpdateTitleRef = useRef(onUpdateTitle);
  onUpdateTitleRef.current = onUpdateTitle;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(() => Math.max(0, Math.min(1, initialVolume / 100)));
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    const title = video ? `${video.name} — Video Player` : 'Video Player';
    onUpdateTitleRef.current(title);
  }, [video]);

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Attach video source (direct HTML5 or HLS via hls.js / native Safari HLS)
  useEffect(() => {
    setErrorMsg(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (
      !video ||
      isCorrupted ||
      playbackKind === 'unconfigured' ||
      playbackKind === 'stream-iframe'
    ) {
      setIsBuffering(false);
      return;
    }

    const el = videoRef.current;
    if (!el) return;

    setIsBuffering(true);

    if (playbackKind === 'hls') {
      if (el.canPlayType('application/vnd.apple.mpegurl')) {
        el.src = resolvedUrl;
        el.load();
      } else if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
        });
        hlsRef.current = hls;
        hls.loadSource(resolvedUrl);
        hls.attachMedia(el);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          setIsBuffering(false);
          el.play().catch(() => {});
        });
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            setIsBuffering(false);
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
              setErrorMsg('Unable to load the Cloudflare Stream manifest. Verify the URL and CORS settings.');
            } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
              setErrorMsg('This video stream could not be decoded by your browser.');
            } else {
              setErrorMsg('Playback failed while loading the video stream.');
            }
          }
        });
      } else {
        setIsBuffering(false);
        setErrorMsg('HLS video playback is not supported in this browser.');
      }
    } else {
      el.src = resolvedUrl;
      el.load();
      el.play().catch(() => {});
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [video, isCorrupted, resolvedUrl, playbackKind, retryTick, replayNonce]);

  // Keep DOM audio volume synced
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.volume = volume;
    el.muted = isMuted;
  }, [volume, isMuted]);

  const togglePlay = useCallback(() => {
    const el = videoRef.current;
    if (
      !el ||
      isCorrupted ||
      playbackKind === 'unconfigured' ||
      playbackKind === 'stream-iframe' ||
      errorMsg
    ) {
      return;
    }
    if (el.paused) {
      el.play().catch(() => {
        setErrorMsg('The browser prevented playback. Try clicking Play again.');
      });
    } else {
      el.pause();
    }
  }, [isCorrupted, playbackKind, errorMsg]);

  const handleSeek = (nextTime: number) => {
    const el = videoRef.current;
    if (!el || !Number.isFinite(duration) || duration <= 0) return;
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement === containerRef.current) {
        await document.exitFullscreen();
      } else if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen rejection gracefully
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    if (e.key === ' ') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'm' || e.key === 'M') {
      e.preventDefault();
      setIsMuted((prev) => !prev);
    } else if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      toggleFullscreen();
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="flex flex-col h-full w-full bg-[#0b0f17] text-slate-100 outline-none select-none"
    >
      {/* Top Info Strip */}
      <div className="shrink-0 px-4 py-2.5 bg-[#111722] border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Film className="w-4 h-4 text-blue-400 shrink-0" />
          <div className="min-w-0">
            <h2 className="text-[13.5px] font-semibold truncate">
              {video ? `${video.name}.${extension}` : 'No video selected'}
            </h2>
            {video?.description && (
              <p className="text-[11.5px] text-slate-400 truncate">{video.description}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close video player"
          className="px-2.5 py-1 rounded-md text-[12px] font-medium text-slate-300 hover:text-white hover:bg-white/10 flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Close</span>
        </button>
      </div>

      {/* Main Media Viewport */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center bg-black overflow-hidden">
        {isCorrupted && video ? (
          <div className="max-w-[460px] px-6 py-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/12 border border-amber-400/30 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-7 h-7 text-amber-400" />
            </div>
            <h3 className="text-[17px] font-semibold text-white">File Corrupted</h3>
            <p className="mt-2 text-[13.5px] text-slate-300 leading-relaxed">
              This video file appears to be damaged and cannot be played right now.
            </p>
            <p className="mt-1.5 text-[12.5px] text-slate-400 leading-relaxed">
              Automatic repair is currently in progress. Please check back later once the file has
              finished fixing itself.
            </p>

            {/* Subtle repairing progress indicator */}
            <div className="mt-6 max-w-[280px] mx-auto">
              <div className="flex items-center justify-center gap-2 text-[12px] text-amber-300/90 mb-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Repairing {video.name}.{extension}...</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div className="h-full w-2/5 rounded-full bg-amber-400/80 animate-pulse" />
              </div>
            </div>
          </div>
        ) : !video || playbackKind === 'unconfigured' ? (
          <div className="max-w-[440px] px-6 py-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-white/10 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-amber-400" />
            </div>
            <h3 className="text-[16px] font-semibold text-white">Video URL not configured yet</h3>
            <p className="mt-2 text-[13px] text-slate-400 leading-relaxed">
              This file is a placeholder slot. Add your Cloudflare R2 object filename or Cloudflare
              Stream playback URL inside{' '}
              <span className="font-mono text-slate-200">src/config/cloudflareVideos.ts</span>.
            </p>
            <div className="mt-4 px-3 py-2 rounded-lg bg-slate-900 border border-white/10 text-[11.5px] font-mono text-slate-300 break-all">
              {CLOUDFLARE_R2_BASE_URL}
            </div>
          </div>
        ) : playbackKind === 'stream-iframe' ? (
          <iframe
            src={toCloudflareStreamIframeUrl(video.url)}
            title={video.name}
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <>
            <video
              ref={videoRef}
              poster={video.thumbnail || undefined}
              playsInline
              onClick={togglePlay}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onWaiting={() => setIsBuffering(true)}
              onCanPlay={() => setIsBuffering(false)}
              onLoadedMetadata={(e) => {
                setDuration(e.currentTarget.duration || 0);
                setIsBuffering(false);
              }}
              onTimeUpdate={(e) => {
                setCurrentTime(e.currentTarget.currentTime || 0);
              }}
              onEnded={() => setIsPlaying(false)}
              onError={() => {
                setIsBuffering(false);
                setErrorMsg(
                  'Unable to load this video from Cloudflare. Check that the public URL is reachable and allows playback.',
                );
              }}
              className="w-full h-full object-contain cursor-pointer"
            />

            {isBuffering && !errorMsg && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/35 pointer-events-none">
                <Loader2 className="w-8 h-8 text-white animate-spin" />
              </div>
            )}

            {errorMsg && (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0b0f17]/95 p-6 text-center">
                <div className="max-w-[420px]">
                  <AlertCircle className="w-9 h-9 text-red-400 mx-auto mb-3" />
                  <h3 className="text-[15.5px] font-semibold text-white">Playback Error</h3>
                  <p className="mt-1.5 text-[13px] text-slate-300 leading-relaxed">{errorMsg}</p>
                  <p className="mt-2.5 text-[11.5px] font-mono text-slate-500 break-all">
                    {resolvedUrl}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRetryTick((t) => t + 1)}
                    className="mt-4 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[12.5px] font-medium transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom Playback Controls (hidden for Cloudflare Stream iframe which ships its own) */}
      {video && playbackKind !== 'stream-iframe' && (
        <div className="shrink-0 bg-[#111722] border-t border-white/10 px-4 py-2.5 space-y-2">
          {/* Timeline scrubber */}
          <div className="flex items-center gap-3">
            <span className="text-[11.5px] font-mono tabular-nums text-slate-300 w-10 text-right shrink-0">
              {formatTime(currentTime)}
            </span>
            <div className="relative flex-1 flex items-center">
              <input
                type="range"
                min={0}
                max={duration > 0 ? duration : 1}
                step={0.1}
                value={Math.min(currentTime, duration > 0 ? duration : 1)}
                disabled={
                  isCorrupted ||
                  duration <= 0 ||
                  Boolean(errorMsg) ||
                  playbackKind === 'unconfigured'
                }
                onChange={(e) => handleSeek(Number(e.target.value))}
                aria-label="Seek timeline"
                style={{
                  background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${progressPct}%, rgba(255,255,255,0.18) ${progressPct}%, rgba(255,255,255,0.18) 100%)`,
                }}
                className="w-full h-1.5 rounded-full appearance-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed accent-blue-500"
              />
            </div>
            <span className="text-[11.5px] font-mono tabular-nums text-slate-400 w-10 shrink-0">
              {formatTime(duration)}
            </span>
          </div>

          {/* Controls row */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                disabled={isCorrupted || playbackKind === 'unconfigured' || Boolean(errorMsg)}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="w-8 h-8 rounded-lg flex items-center justify-center bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:opacity-50 text-white transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                aria-label={isMuted || volume === 0 ? 'Unmute' : 'Mute'}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 text-slate-200 transition-colors cursor-pointer"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>

              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setVolume(v);
                  if (v > 0 && isMuted) setIsMuted(false);
                }}
                aria-label="Volume"
                className="w-20 sm:w-24 h-1.5 accent-blue-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-[11px] font-mono text-slate-400 uppercase">
                {extension}
              </span>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10 text-slate-200 transition-colors cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize className="w-4 h-4" />
                ) : (
                  <Maximize className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
