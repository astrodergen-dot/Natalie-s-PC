import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  Home,
  Library,
  Lock,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Repeat1,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Users,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  EARPIECE_ARTISTS,
  EARPIECE_MY_LIST_ID,
  EARPIECE_PLAYLISTS,
  EARPIECE_TRACKS,
  findEarpieceArtistById,
  findEarpiecePlaylistById,
  findEarpieceTrackById,
  formatEarpieceTime,
  formatEarpieceTotalDuration,
} from '../../config/earpieceData';
import type {
  EarpieceArtist,
  EarpiecePlaylist,
  EarpieceTrack,
} from '../../config/earpieceData';
import { AppEarpieceIcon } from '../OSIcons';

type RepeatMode = 'off' | 'all' | 'one';
type NavView =
  | { kind: 'home' }
  | { kind: 'search' }
  | { kind: 'artists' }
  | { kind: 'playlist'; playlistId: string }
  | { kind: 'artist'; artistId: string }
  | { kind: 'now-playing'; mode: 'video' | 'track' };

interface EarpieceAppProps {
  systemVolume?: number;
  unlockedTrackIds?: string[];
}

function ArtworkBox({
  src,
  alt,
  gradient,
  fallbackLabel,
  scaleClass,
  imgClassName,
  roundedClass = 'rounded-md',
  className = 'w-12 h-12',
}: {
  src?: string;
  alt: string;
  gradient: string;
  fallbackLabel: string;
  scaleClass?: string;
  imgClassName?: string;
  roundedClass?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div
      className={`${className} ${roundedClass} overflow-hidden shrink-0 flex items-center justify-center select-none bg-zinc-900`}
      style={failed || !src ? { background: gradient } : undefined}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setFailed(true)}
          className={`w-full h-full ${imgClassName ?? 'object-cover'} ${scaleClass ?? ''}`}
        />
      ) : (
        <span className="text-white/90 font-semibold tracking-wide text-sm">
          {fallbackLabel}
        </span>
      )}
    </div>
  );
}

export function EarpieceApp({ systemVolume = 68, unlockedTrackIds = [] }: EarpieceAppProps) {
  const unlockedTrackSet = useMemo(
    () => new Set(unlockedTrackIds),
    [unlockedTrackIds],
  );
  const availableTracks = useMemo(
    () =>
      EARPIECE_TRACKS.filter(
        (t) => !t.hiddenUntilUnlocked || unlockedTrackSet.has(t.id),
      ),
    [unlockedTrackSet],
  );
  const myList = useMemo(
    () => EARPIECE_PLAYLISTS.find((p) => p.id === EARPIECE_MY_LIST_ID)!,
    [],
  );
  const myListTracks = useMemo(
    () =>
      myList.trackIds
        .map((id) => findEarpieceTrackById(id))
        .filter(
          (t): t is EarpieceTrack =>
            Boolean(t) && (!t!.hiddenUntilUnlocked || unlockedTrackSet.has(t!.id)),
        ),
    [myList, unlockedTrackSet],
  );
  const myListTracksRef = useRef<EarpieceTrack[]>(myListTracks);
  myListTracksRef.current = myListTracks;

  // Navigation history (stored atomically so entries and index never drift)
  const [navState, setNavState] = useState<{ entries: NavView[]; idx: number }>({
    entries: [{ kind: 'home' }],
    idx: 0,
  });
  const view = navState.entries[navState.idx] ?? { kind: 'home' };

  const navigate = useCallback((next: NavView) => {
    setNavState((prev) => {
      const top = prev.entries[prev.idx];
      if (JSON.stringify(top) === JSON.stringify(next)) {
        return prev;
      }
      const nextEntries = [...prev.entries.slice(0, prev.idx + 1), next];
      return { entries: nextEntries, idx: nextEntries.length - 1 };
    });
  }, []);

  const canGoBack = navState.idx > 0;
  const canGoForward = navState.idx < navState.entries.length - 1;

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Notice toast inside Earpiece for locked/unavailable catalog items
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 2800);
  }, []);

  // --- Single Persistent Media Controller ---
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mainScrollRef = useRef<HTMLDivElement | null>(null);

  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [volume, setVolume] = useState(() =>
    Math.max(0, Math.min(1, systemVolume / 100)),
  );
  const [isMuted, setIsMuted] = useState(false);
  const [playNonce, setPlayNonce] = useState(0);
  const [seekPreview, setSeekPreview] = useState<number | null>(null);

  const currentTrack = useMemo(() => {
    const track = findEarpieceTrackById(currentTrackId);
    if (!track) return null;
    if (track.hiddenUntilUnlocked && !unlockedTrackSet.has(track.id)) return null;
    return track;
  }, [currentTrackId, unlockedTrackSet]);

  const currentTrackRef = useRef<EarpieceTrack | null>(null);
  currentTrackRef.current = currentTrack;
  const shuffleRef = useRef(shuffle);
  shuffleRef.current = shuffle;
  const repeatRef = useRef(repeat);
  repeatRef.current = repeat;

  const getActiveMediaEl = useCallback((): HTMLMediaElement | null => {
    const track = currentTrackRef.current;
    if (!track) return null;
    return track.mediaType === 'video' ? videoRef.current : audioRef.current;
  }, []);

  // Keep volume synced on both media elements
  useEffect(() => {
    const effective = isMuted ? 0 : Math.max(0, Math.min(1, volume));
    if (audioRef.current) audioRef.current.volume = effective;
    if (videoRef.current) videoRef.current.volume = effective;
  }, [volume, isMuted]);

  // Select and play a track from My list
  const selectTrack = useCallback(
    (track: EarpieceTrack, options?: { openNowPlaying?: boolean; mode?: 'video' | 'track' }) => {
      if (!track.playable || (track.hiddenUntilUnlocked && !unlockedTrackSet.has(track.id))) {
        showNotice(`"${track.title}" is currently unavailable.`);
        return;
      }

      setMediaError(null);
      setIsBuffering(true);
      setSeekPreview(null);

      // Same track already loaded — toggle play or retry if previously errored
      if (currentTrackId === track.id && !options?.openNowPlaying && !mediaError) {
        const el = track.mediaType === 'video' ? videoRef.current : audioRef.current;
        if (el) {
          if (el.paused) {
            el.play().catch(() => {
              setIsPlaying(false);
              setIsBuffering(false);
            });
          } else {
            el.pause();
          }
        }
        return;
      }

      setCurrentTrackId(track.id);
      setCurrentTime(0);
      setDuration(track.durationSec);
      setPlayNonce((n) => n + 1);

      if (options?.openNowPlaying) {
        const mode =
          options.mode ?? (track.mediaType === 'video' ? 'video' : 'track');
        navigate({ kind: 'now-playing', mode });
      } else if (track.mediaType === 'video') {
        navigate({ kind: 'now-playing', mode: 'video' });
      }
    },
    [currentTrackId, mediaError, navigate, showNotice, unlockedTrackSet],
  );

  // Stop & reset if the currently loaded track becomes locked (e.g. OS data reset)
  useEffect(() => {
    if (!currentTrackId) return;
    const track = findEarpieceTrackById(currentTrackId);
    if (track?.hiddenUntilUnlocked && !unlockedTrackSet.has(track.id)) {
      setCurrentTrackId(null);
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      if (view.kind === 'now-playing') {
        navigate({ kind: 'playlist', playlistId: EARPIECE_MY_LIST_ID });
      }
    }
  }, [currentTrackId, unlockedTrackSet, view.kind, navigate]);

  // Load & start the active media element whenever track or replay nonce changes
  useEffect(() => {
    const audioEl = audioRef.current;
    const videoEl = videoRef.current;
    const track = currentTrack;

    if (!track) {
      if (audioEl) {
        audioEl.pause();
        audioEl.removeAttribute('src');
        audioEl.load();
      }
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
      }
      return;
    }

    const activeEl = track.mediaType === 'video' ? videoEl : audioEl;
    const inactiveEl = track.mediaType === 'video' ? audioEl : videoEl;

    // Immediately stop & clear the inactive element so two tracks never play at once
    if (inactiveEl) {
      inactiveEl.pause();
      inactiveEl.currentTime = 0;
      if (inactiveEl.getAttribute('src')) {
        inactiveEl.removeAttribute('src');
        inactiveEl.load();
      }
    }

    if (!activeEl) return;

    const effectiveVol = isMuted ? 0 : Math.max(0, Math.min(1, volume));
    activeEl.volume = effectiveVol;

    const absoluteTarget = new URL(track.mediaUrl, window.location.href).href;
    if (activeEl.src !== absoluteTarget) {
      activeEl.src = track.mediaUrl;
      activeEl.load();
    } else {
      activeEl.currentTime = 0;
    }

    setMediaError(null);
    setIsBuffering(true);
    activeEl
      .play()
      .then(() => {
        setIsPlaying(true);
        setIsBuffering(false);
      })
      .catch(() => {
        setIsPlaying(false);
        setIsBuffering(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrackId, playNonce]);

  const skipTrack = useCallback(
    (direction: 1 | -1) => {
      if (myListTracks.length === 0) return;

      if (!currentTrackRef.current) {
        selectTrack(myListTracks[0]);
        return;
      }

      const activeEl = getActiveMediaEl();
      if (direction === -1 && activeEl && activeEl.currentTime > 3) {
        activeEl.currentTime = 0;
        setCurrentTime(0);
        return;
      }

      const currentIdx = myListTracks.findIndex(
        (t) => t.id === currentTrackRef.current?.id,
      );

      let nextIdx: number;
      if (shuffleRef.current && myListTracks.length > 1) {
        do {
          nextIdx = Math.floor(Math.random() * myListTracks.length);
        } while (nextIdx === currentIdx);
      } else {
        nextIdx =
          (currentIdx + direction + myListTracks.length) % myListTracks.length;
      }

      const nextTrack = myListTracks[nextIdx];
      setCurrentTrackId(nextTrack.id);
      setCurrentTime(0);
      setDuration(nextTrack.durationSec);
      setMediaError(null);
      setPlayNonce((n) => n + 1);
      if (nextTrack.mediaType === 'video' && view.kind === 'now-playing') {
        navigate({ kind: 'now-playing', mode: 'video' });
      }
    },
    [getActiveMediaEl, myListTracks, navigate, selectTrack, view.kind],
  );

  // Bind real HTMLMediaElement events once on mount, clean up on window close (unmount)
  useEffect(() => {
    const audioEl = audioRef.current;
    const videoEl = videoRef.current;

    const handleEnded = (source: 'audio' | 'video') => {
      const track = currentTrackRef.current;
      if (!track || track.mediaType !== source) return;

      const activeEl = source === 'video' ? videoEl : audioEl;
      if (repeatRef.current === 'one' && activeEl) {
        activeEl.currentTime = 0;
        setCurrentTime(0);
        activeEl.play().catch(() => {
          setIsPlaying(false);
        });
        return;
      }

      const tracks = myListTracksRef.current;
      const idx = tracks.findIndex((t) => t.id === track.id);
      if (shuffleRef.current && tracks.length > 1) {
        let nextIdx = idx;
        while (nextIdx === idx) {
          nextIdx = Math.floor(Math.random() * tracks.length);
        }
        const next = tracks[nextIdx];
        setCurrentTrackId(next.id);
        setCurrentTime(0);
        setDuration(next.durationSec);
        setPlayNonce((n) => n + 1);
        return;
      }

      if (idx >= 0 && idx < tracks.length - 1) {
        const next = tracks[idx + 1];
        setCurrentTrackId(next.id);
        setCurrentTime(0);
        setDuration(next.durationSec);
        setPlayNonce((n) => n + 1);
        return;
      }

      if (repeatRef.current === 'all' && tracks.length > 0) {
        const next = tracks[0];
        setCurrentTrackId(next.id);
        setCurrentTime(0);
        setDuration(next.durationSec);
        setPlayNonce((n) => n + 1);
        return;
      }

      setIsPlaying(false);
      setIsBuffering(false);
    };

    const bindElement = (el: HTMLMediaElement | null, source: 'audio' | 'video') => {
      if (!el) return () => {};
      const isActive = () => currentTrackRef.current?.mediaType === source;

      const onTimeUpdate = () => {
        if (!isActive()) return;
        setCurrentTime(el.currentTime || 0);
      };
      const onLoadedMetadata = () => {
        if (!isActive()) return;
        if (Number.isFinite(el.duration) && el.duration > 0) {
          setDuration(el.duration);
        }
      };
      const onPlay = () => {
        if (!isActive()) return;
        setIsPlaying(true);
        setIsBuffering(false);
        setMediaError(null);
      };
      const onPause = () => {
        if (!isActive()) return;
        setIsPlaying(false);
      };
      const onWaiting = () => {
        if (!isActive()) return;
        setIsBuffering(true);
      };
      const onCanPlay = () => {
        if (!isActive()) return;
        setIsBuffering(false);
      };
      const onError = () => {
        if (!isActive()) return;
        const track = currentTrackRef.current;
        if (!track || !el.getAttribute('src')) return;
        setIsPlaying(false);
        setIsBuffering(false);
        setMediaError(
          `Unable to load ${track.mediaFilename}. Check your connection and try again.`,
        );
      };
      const onEnd = () => handleEnded(source);

      el.addEventListener('timeupdate', onTimeUpdate);
      el.addEventListener('loadedmetadata', onLoadedMetadata);
      el.addEventListener('durationchange', onLoadedMetadata);
      el.addEventListener('play', onPlay);
      el.addEventListener('pause', onPause);
      el.addEventListener('waiting', onWaiting);
      el.addEventListener('canplay', onCanPlay);
      el.addEventListener('error', onError);
      el.addEventListener('ended', onEnd);

      return () => {
        el.removeEventListener('timeupdate', onTimeUpdate);
        el.removeEventListener('loadedmetadata', onLoadedMetadata);
        el.removeEventListener('durationchange', onLoadedMetadata);
        el.removeEventListener('play', onPlay);
        el.removeEventListener('pause', onPause);
        el.removeEventListener('waiting', onWaiting);
        el.removeEventListener('canplay', onCanPlay);
        el.removeEventListener('error', onError);
        el.removeEventListener('ended', onEnd);
      };
    };

    const unbindAudio = bindElement(audioEl, 'audio');
    const unbindVideo = bindElement(videoEl, 'video');

    return () => {
      unbindAudio();
      unbindVideo();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      // Cleanly stop & release media when Earpiece window is completely closed
      for (const el of [audioEl, videoEl]) {
        if (el) {
          try {
            el.pause();
            el.currentTime = 0;
            el.removeAttribute('src');
            el.load();
          } catch {
            // Ignore media cleanup errors
          }
        }
      }
    };
  }, []);

  const togglePlayPause = () => {
    if (!currentTrack) {
      if (myListTracks.length > 0) {
        selectTrack(myListTracks[0]);
      }
      return;
    }

    const el = getActiveMediaEl();
    if (!el) return;

    if (mediaError) {
      setMediaError(null);
      setPlayNonce((n) => n + 1);
      return;
    }

    if (el.paused) {
      el.play().catch(() => {
        setIsPlaying(false);
        setMediaError(
          `Unable to play ${currentTrack.mediaFilename}. Click retry or check your connection.`,
        );
      });
    } else {
      el.pause();
    }
  };

  const handleSeek = (targetSec: number) => {
    const el = getActiveMediaEl();
    const clamped = Math.max(0, Math.min(duration || 0, targetSec));
    if (el) {
      try {
        el.currentTime = clamped;
      } catch {
        // Ignore seek error before metadata loads
      }
    }
    setCurrentTime(clamped);
  };

  const cycleRepeat = () => {
    setRepeat((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  };

  const handlePlayMyList = (withShuffle = false) => {
    if (myListTracks.length === 0) return;
    setShuffle(withShuffle);
    const target = withShuffle
      ? myListTracks[Math.floor(Math.random() * myListTracks.length)]
      : myListTracks[0];
    selectTrack(target);
  };

  const openNowPlaying = () => {
    if (!currentTrack) {
      showNotice('Play a song from My list to open Now Playing.');
      return;
    }
    if (view.kind === 'now-playing') {
      navigate({ kind: 'playlist', playlistId: EARPIECE_MY_LIST_ID });
      return;
    }
    navigate({
      kind: 'now-playing',
      mode: currentTrack.mediaType === 'video' ? 'video' : 'track',
    });
  };

  useEffect(() => {
    mainScrollRef.current?.scrollTo({ top: 0 });
  }, [view.kind, view.kind === 'artist' ? view.artistId : '', view.kind === 'playlist' ? view.playlistId : '']);

  // Filtered search results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      return {
        playableTracks: availableTracks,
        unavailableTracks: [] as Array<{ artist: EarpieceArtist; title: string; album: string; durationLabel: string; id: string }>,
        artists: EARPIECE_ARTISTS,
        playlists: EARPIECE_PLAYLISTS,
      };
    }

    const playableTracks = availableTracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artistName.toLowerCase().includes(q) ||
        t.album.toLowerCase().includes(q),
    );
    const unavailableTracks = EARPIECE_ARTISTS.flatMap((artist) =>
      artist.unavailableCatalog
        .filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.album.toLowerCase().includes(q) ||
            artist.name.toLowerCase().includes(q),
        )
        .map((item) => ({
          id: item.id,
          artist,
          title: item.title,
          album: item.album,
          durationLabel: item.durationLabel,
        })),
    );
    const artists = EARPIECE_ARTISTS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) || a.genre.toLowerCase().includes(q),
    );
    const playlists = EARPIECE_PLAYLISTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );

    return { playableTracks, unavailableTracks, artists, playlists };
  }, [searchQuery, availableTracks]);

  const effectiveTime = seekPreview ?? currentTime;
  const effectiveDuration = duration > 0 ? duration : currentTrack?.durationSec ?? 0;
  const progressPct =
    effectiveDuration > 0 ? Math.min(100, (effectiveTime / effectiveDuration) * 100) : 0;

  const isVideoTrackActive = currentTrack?.mediaType === 'video';
  const showVideoStage = isVideoTrackActive && view.kind === 'now-playing' && view.mode === 'video';

  const renderTrackRow = (track: EarpieceTrack, index: number) => {
    const isCurrent = currentTrack?.id === track.id;
    const isRowPlaying = isCurrent && isPlaying;
    return (
      <div
        key={track.id}
        role="button"
        tabIndex={0}
        onClick={() => selectTrack(track)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectTrack(track);
          }
        }}
        className={`group grid grid-cols-[36px_minmax(0,1fr)_minmax(110px,0.55fr)_64px] items-center gap-3 px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${
          isCurrent
            ? 'bg-white/[0.08] text-white'
            : 'hover:bg-white/[0.06] text-zinc-200'
        }`}
      >
        <div className="flex items-center justify-center tabular-nums text-[13px]">
          <span
            className={`group-hover:hidden ${
              isCurrent ? 'text-emerald-400 font-semibold' : 'text-zinc-400'
            }`}
          >
            {isRowPlaying ? (
              <span className="inline-flex items-end gap-[2px] h-3.5" aria-label="Playing">
                <span className="w-[2.5px] h-2 bg-emerald-400 rounded-sm" />
                <span className="w-[2.5px] h-3.5 bg-emerald-400 rounded-sm" />
                <span className="w-[2.5px] h-2.5 bg-emerald-400 rounded-sm" />
              </span>
            ) : (
              index + 1
            )}
          </span>
          <span className="hidden group-hover:flex items-center justify-center text-white">
            {isRowPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </span>
        </div>

        <div className="flex items-center gap-3 min-w-0">
          <ArtworkBox
            src={track.coverUrl}
            alt={track.title}
            gradient={`linear-gradient(135deg, ${track.accentColor}, #18181b)`}
            fallbackLabel={track.title.slice(0, 2).toUpperCase()}
            className="w-10 h-10"
            roundedClass="rounded"
          />
          <div className="min-w-0">
            <div
              className={`text-[14px] font-medium truncate ${
                isCurrent ? 'text-emerald-400' : 'text-white'
              }`}
            >
              {track.title}
            </div>
            <div className="flex items-center gap-1.5 text-[12.5px] text-zinc-400 truncate">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate({ kind: 'artist', artistId: track.artistId });
                }}
                className="hover:text-white hover:underline cursor-pointer truncate"
              >
                {track.artistName}
              </button>
              {track.mediaType === 'video' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-zinc-400 shrink-0">Music video</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="hidden sm:block text-[13px] text-zinc-400 truncate">
          {track.album}
        </div>

        <div className="text-right text-[13px] text-zinc-400 tabular-nums">
          {formatEarpieceTime(track.durationSec)}
        </div>
      </div>
    );
  };

  const renderUnavailableRow = (
    id: string,
    title: string,
    subtitle: string,
    album: string,
    durationLabel: string,
    index: number,
  ) => (
    <button
      key={id}
      type="button"
      onClick={() => showNotice(`"${title}" is currently unavailable.`)}
      className="w-full grid grid-cols-[36px_minmax(0,1fr)_minmax(110px,0.55fr)_64px] items-center gap-3 px-3 py-2.5 rounded-lg text-left text-zinc-500 hover:bg-white/[0.03] transition-colors cursor-pointer"
    >
      <div className="flex items-center justify-center text-[12.5px] tabular-nums">
        <Lock className="w-3.5 h-3.5 opacity-60" aria-label="Unavailable" />
      </div>
      <div className="min-w-0">
        <div className="text-[14px] font-medium text-zinc-400 truncate">{title}</div>
        <div className="text-[12px] text-zinc-500 truncate">{subtitle}</div>
      </div>
      <div className="hidden sm:block text-[13px] text-zinc-500 truncate">{album}</div>
      <div className="text-right text-[13px] text-zinc-500 tabular-nums">
        {durationLabel || `${index + 1}`}
      </div>
    </button>
  );

  const renderPlaylistCard = (pl: EarpiecePlaylist) => (
    <button
      key={pl.id}
      type="button"
      onClick={() => {
        if (pl.accessible) {
          navigate({ kind: 'playlist', playlistId: pl.id });
        } else {
          showNotice(`"${pl.name}" is currently unavailable.`);
        }
      }}
      className={`group text-left p-3.5 rounded-xl bg-white/[0.035] hover:bg-white/[0.08] border border-white/[0.05] transition-colors cursor-pointer flex flex-col gap-3 ${
        pl.accessible ? '' : 'opacity-75'
      }`}
    >
      <div className="relative w-full aspect-square">
        <ArtworkBox
          src={pl.coverUrl}
          alt={pl.name}
          gradient={pl.accentGradient}
          fallbackLabel={pl.name.slice(0, 2).toUpperCase()}
          scaleClass={pl.coverScaleClass}
          className="w-full h-full"
          roundedClass="rounded-lg"
        />
        {!pl.accessible && (
          <div className="absolute inset-0 rounded-lg bg-black/45 flex items-center justify-center">
            <Lock className="w-6 h-6 text-zinc-200/90" />
          </div>
        )}
      </div>
      <div className="min-w-0">
        <div className="text-[14px] font-semibold text-white truncate">{pl.name}</div>
        <div className="mt-0.5 text-[12px] text-zinc-400 line-clamp-2 leading-snug">
          {pl.accessible
            ? `${pl.id === EARPIECE_MY_LIST_ID ? myListTracks.length : pl.trackIds.length} songs · Ready to play`
            : 'Unavailable'}
        </div>
      </div>
    </button>
  );

  const renderArtistCard = (artist: EarpieceArtist) => (
    <button
      key={artist.id}
      type="button"
      onClick={() => navigate({ kind: 'artist', artistId: artist.id })}
      className="group text-left p-3.5 rounded-xl bg-white/[0.035] hover:bg-white/[0.08] border border-white/[0.05] transition-colors cursor-pointer flex flex-col items-start gap-3"
    >
      <div className="relative w-full aspect-square">
        <ArtworkBox
          src={artist.avatarUrl}
          alt={artist.name}
          gradient={artist.accentGradient}
          fallbackLabel={artist.initials}
          imgClassName={artist.avatarObjectClass}
          className="w-full h-full"
          roundedClass="rounded-full"
        />
        {!artist.accessible && (
          <div className="absolute bottom-1 right-1 w-7 h-7 rounded-full bg-zinc-950/90 border border-white/15 flex items-center justify-center">
            <Lock className="w-3.5 h-3.5 text-zinc-300" />
          </div>
        )}
      </div>
      <div className="min-w-0 w-full">
        <div className="flex items-center gap-1 text-[14px] font-semibold text-white truncate">
          <span className="truncate">{artist.name}</span>
          {artist.verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
        </div>
        <div className="mt-0.5 text-[12px] text-zinc-400 truncate">
          {artist.accessible ? artist.genre : 'Artist · Unavailable'}
        </div>
      </div>
    </button>
  );

  const renderActiveViewContent = () => {
    if (view.kind === 'home') {
      return (
        <div className="px-5 sm:px-7 pt-5 pb-10 space-y-8 max-w-[1100px] mx-auto">
          {/* Focal hero for My list */}
          <section className="rounded-xl p-5 sm:p-6 bg-gradient-to-br from-emerald-950/80 via-zinc-900/90 to-[#121212] border border-white/[0.07] flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6">
            <ArtworkBox
              src={myList.coverUrl}
              alt="My list"
              gradient={myList.accentGradient}
              fallbackLabel="ML"
              scaleClass={myList.coverScaleClass}
              className="w-28 h-28 sm:w-36 sm:h-36 shadow-2xl"
              roundedClass="rounded-lg"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-medium text-emerald-300">Playlist</p>
              <h1 className="mt-1 text-[28px] sm:text-[36px] font-bold tracking-tight text-white leading-tight">
                {myList.name}
              </h1>
              <p className="mt-1.5 text-[13.5px] text-zinc-300">
                {myList.owner}
                <span className="mx-1.5 text-zinc-500" aria-hidden="true">·</span>
                {myListTracks.length} songs
                <span className="mx-1.5 text-zinc-500" aria-hidden="true">·</span>
                <span className="tabular-nums">{formatEarpieceTotalDuration(myListTracks)}</span>
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePlayMyList(false)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate({ kind: 'playlist', playlistId: EARPIECE_MY_LIST_ID })}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-white text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open playlist
                </button>
              </div>
            </div>
          </section>

          {/* Quick-play tracks */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[18px] font-semibold text-white tracking-tight">
                Ready to play
              </h2>
              <button
                type="button"
                onClick={() => navigate({ kind: 'playlist', playlistId: EARPIECE_MY_LIST_ID })}
                className="text-[12.5px] font-medium text-zinc-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                See My list
              </button>
            </div>
            <div
              className={`grid grid-cols-1 gap-3 ${
                myListTracks.length <= 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
              }`}
            >
              {myListTracks.map((track) => {
                const isCurrent = currentTrack?.id === track.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => selectTrack(track)}
                    className={`group flex items-center gap-3.5 p-2.5 rounded-lg border transition-colors text-left cursor-pointer ${
                      isCurrent
                        ? 'bg-emerald-500/12 border-emerald-500/35'
                        : 'bg-white/[0.04] hover:bg-white/[0.09] border-white/[0.05]'
                    }`}
                  >
                    <ArtworkBox
                      src={track.coverUrl}
                      alt={track.title}
                      gradient={`linear-gradient(135deg, ${track.accentColor}, #18181b)`}
                      fallbackLabel={track.title.slice(0, 2).toUpperCase()}
                      className="w-14 h-14"
                      roundedClass="rounded-md"
                    />
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-[14px] font-semibold truncate ${
                          isCurrent ? 'text-emerald-400' : 'text-white'
                        }`}
                      >
                        {track.title}
                      </div>
                      <div className="text-[12.5px] text-zinc-400 truncate mt-0.5">
                        {track.artistName}
                        {track.mediaType === 'video' ? ' · Video' : ''}
                      </div>
                    </div>
                    <span className="w-9 h-9 rounded-full bg-emerald-500 text-zinc-950 flex items-center justify-center shrink-0 opacity-0 group-hover:opacity-100 transition-opacity mr-1">
                      {isCurrent && isPlaying ? (
                        <Pause className="w-4 h-4 fill-current" />
                      ) : (
                        <Play className="w-4 h-4 fill-current ml-0.5" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Artists */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[18px] font-semibold text-white tracking-tight">
                Featured artists
              </h2>
              <button
                type="button"
                onClick={() => navigate({ kind: 'artists' })}
                className="text-[12.5px] font-medium text-zinc-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse all
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {EARPIECE_ARTISTS.slice(0, 4).map(renderArtistCard)}
            </div>
          </section>

          {/* Recommended Collections */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[18px] font-semibold text-white tracking-tight">
                Recommended playlists
              </h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {EARPIECE_PLAYLISTS.map(renderPlaylistCard)}
            </div>
          </section>
        </div>
      );
    }

    if (view.kind === 'playlist') {
      const playlist = findEarpiecePlaylistById(view.playlistId) ?? myList;
      return (
        <div className="pb-10">
          {/* Header banner */}
          <div
            className="px-5 sm:px-7 pt-7 pb-6 flex flex-col sm:flex-row items-start sm:items-end gap-5 sm:gap-6"
            style={{
              background:
                'linear-gradient(180deg, rgba(6, 95, 70, 0.55) 0%, rgba(18, 18, 18, 0) 100%)',
            }}
          >
            <ArtworkBox
              src={playlist.coverUrl}
              alt={playlist.name}
              gradient={playlist.accentGradient}
              fallbackLabel="ML"
              scaleClass={playlist.coverScaleClass}
              className="w-32 h-32 sm:w-44 sm:h-44 shadow-2xl"
              roundedClass="rounded-lg"
            />
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-zinc-200">Playlist</p>
              <h1 className="mt-1 text-[30px] sm:text-[42px] font-bold tracking-tight text-white leading-none">
                {playlist.name}
              </h1>
              <p className="mt-3 text-[13.5px] text-zinc-300 max-w-[540px]">
                {playlist.description}
              </p>
              <p className="mt-2 text-[13px] text-zinc-300">
                <span className="font-semibold text-white">{playlist.owner}</span>
                <span className="mx-1.5 text-zinc-500" aria-hidden="true">·</span>
                <span>{myListTracks.length} songs</span>
                <span className="mx-1.5 text-zinc-500" aria-hidden="true">·</span>
                <span className="tabular-nums">{formatEarpieceTotalDuration(myListTracks)}</span>
              </p>
            </div>
          </div>

          <div className="px-5 sm:px-7 max-w-[1100px]">
            {/* Action controls */}
            <div className="flex items-center gap-3 py-4">
              <button
                type="button"
                onClick={() => handlePlayMyList(false)}
                className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 flex items-center justify-center transition-transform hover:scale-[1.03] cursor-pointer"
                aria-label="Play My list"
              >
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </button>
              <button
                type="button"
                onClick={() => handlePlayMyList(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-zinc-200 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                <span>Shuffle</span>
              </button>
            </div>

            {/* Table header */}
            <div className="grid grid-cols-[36px_minmax(0,1fr)_minmax(110px,0.55fr)_64px] items-center gap-3 px-3 pb-2 border-b border-white/[0.08] text-[12px] font-medium text-zinc-400">
              <div className="text-center">#</div>
              <div>Title</div>
              <div className="hidden sm:block">Album</div>
              <div className="flex justify-end">
                <Clock className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="mt-2 space-y-0.5">
              {myListTracks.map((track, idx) => renderTrackRow(track, idx))}
            </div>
          </div>
        </div>
      );
    }

    if (view.kind === 'artists') {
      return (
        <div className="px-5 sm:px-7 pt-6 pb-10 max-w-[1100px] mx-auto space-y-6">
          <div>
            <h1 className="text-[26px] font-bold tracking-tight text-white">Artists</h1>
            <p className="mt-1 text-[13.5px] text-zinc-400">
              Browse artist profiles. Most discographies are currently unavailable in your library.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {EARPIECE_ARTISTS.map(renderArtistCard)}
          </div>
        </div>
      );
    }

    if (view.kind === 'artist') {
      const artist = findEarpieceArtistById(view.artistId);
      if (!artist) {
        return (
          <div className="px-7 py-16 text-center text-zinc-400">
            Artist profile not found.
          </div>
        );
      }

      const artistPlayableTracks = myListTracks.filter((t) => t.artistId === artist.id);

      return (
        <div className="pb-10">
          <div
            className="px-5 sm:px-7 pt-8 pb-6 flex flex-col sm:flex-row items-start sm:items-end gap-5 sm:gap-6"
            style={{ background: `${artist.accentGradient}` }}
          >
            <ArtworkBox
              src={artist.avatarUrl}
              alt={artist.name}
              gradient={artist.accentGradient}
              fallbackLabel={artist.initials}
              imgClassName={artist.avatarObjectClass}
              className="w-28 h-28 sm:w-40 sm:h-40 shadow-2xl border-2 border-white/10"
              roundedClass="rounded-full"
            />
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-200">
                {artist.verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                <span>{artist.accessible ? 'Artist' : 'Unavailable artist'}</span>
              </p>
              <h1 className="mt-1 text-[30px] sm:text-[42px] font-bold tracking-tight text-white leading-tight">
                {artist.name}
              </h1>
              <p className="mt-1.5 text-[13px] text-zinc-200/90 tabular-nums">
                {artist.genre}
                <span className="mx-1.5 text-white/40" aria-hidden="true">·</span>
                {artist.monthlyListeners}
              </p>
            </div>
          </div>

          <div className="px-5 sm:px-7 pt-5 max-w-[1100px] space-y-7">
            <div className="flex items-center gap-3">
              {artistPlayableTracks.length > 0 ? (
                <button
                  type="button"
                  onClick={() => selectTrack(artistPlayableTracks[0])}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play accessible track</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => showNotice(`${artist.name}'s discography is currently unavailable.`)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] text-zinc-300 text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  <span>Playback unavailable</span>
                </button>
              )}
            </div>

            <p className="text-[13.5px] leading-relaxed text-zinc-300 max-w-[68ch]">
              {artist.bio}
            </p>

            {artistPlayableTracks.length > 0 && (
              <section>
                <h2 className="text-[17px] font-semibold text-white mb-2.5">
                  Accessible in My list
                </h2>
                <div className="space-y-0.5">
                  {artistPlayableTracks.map((t, idx) => renderTrackRow(t, idx))}
                </div>
              </section>
            )}

            <section>
              <h2 className="text-[17px] font-semibold text-zinc-200 mb-1">
                Discography
              </h2>
              <p className="text-[12.5px] text-zinc-500 mb-3">
                These recordings are currently unavailable in this library.
              </p>
              <div className="space-y-0.5">
                {artist.unavailableCatalog.map((item, idx) =>
                  renderUnavailableRow(
                    item.id,
                    item.title,
                    `${artist.name} · ${item.year} · Unavailable`,
                    item.album,
                    item.durationLabel,
                    idx,
                  ),
                )}
              </div>
            </section>
          </div>
        </div>
      );
    }

    if (view.kind === 'search') {
      const { playableTracks, unavailableTracks, artists, playlists } = searchResults;
      const total =
        playableTracks.length +
        unavailableTracks.length +
        artists.length +
        playlists.length;

      return (
        <div className="px-5 sm:px-7 pt-6 pb-10 max-w-[1100px] mx-auto space-y-7">
          <div className="relative max-w-[440px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search songs, artists, or playlists"
              aria-label="Search Earpiece"
              autoFocus
              className="w-full h-11 pl-10 pr-10 rounded-full bg-white/[0.08] border border-white/[0.08] focus:border-emerald-500/60 text-[13.5px] text-white placeholder:text-zinc-400 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {total === 0 ? (
            <div className="py-16 text-center text-zinc-400">
              <p className="text-[15px] font-medium text-white">
                No results for &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="mt-1 text-[13px] text-zinc-400">
                Try searching for Jeb Whistleflare, TVhead, Desolate, or My list.
              </p>
            </div>
          ) : (
            <>
              {playableTracks.length > 0 && (
                <section>
                  <h2 className="text-[17px] font-semibold text-white mb-2.5">
                    Songs in My list
                  </h2>
                  <div className="space-y-0.5">
                    {playableTracks.map((t, idx) => renderTrackRow(t, idx))}
                  </div>
                </section>
              )}

              {artists.length > 0 && (
                <section>
                  <h2 className="text-[17px] font-semibold text-white mb-3">
                    Artists
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {artists.map(renderArtistCard)}
                  </div>
                </section>
              )}

              {playlists.length > 0 && (
                <section>
                  <h2 className="text-[17px] font-semibold text-white mb-3">
                    Playlists
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {playlists.map(renderPlaylistCard)}
                  </div>
                </section>
              )}

              {unavailableTracks.length > 0 && (
                <section>
                  <h2 className="text-[17px] font-semibold text-zinc-300 mb-2.5">
                    Unavailable tracks
                  </h2>
                  <div className="space-y-0.5">
                    {unavailableTracks.map((item, idx) =>
                      renderUnavailableRow(
                        item.id,
                        item.title,
                        `${item.artist.name} · Unavailable`,
                        item.album,
                        item.durationLabel,
                        idx,
                      ),
                    )}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      );
    }

    // Now Playing / Video view
    if (!currentTrack) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-8 text-center">
          <AppEarpieceIcon className="w-16 h-16 mb-4 opacity-85" />
          <h2 className="text-[18px] font-semibold text-white">Nothing playing yet</h2>
          <p className="mt-1.5 text-[13.5px] text-zinc-400 max-w-[340px]">
            Select any song from My list to start listening.
          </p>
          <button
            type="button"
            onClick={() => navigate({ kind: 'playlist', playlistId: EARPIECE_MY_LIST_ID })}
            className="mt-5 px-5 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[13.5px] font-semibold transition-colors cursor-pointer"
          >
            Open My list
          </button>
        </div>
      );
    }

    // Video view overlay (actual <video> sits right underneath on the persistent layer!)
    if (view.mode === 'video' && currentTrack.mediaType === 'video') {
      return (
        <div className="relative h-full w-full flex flex-col justify-between pointer-events-none">
          {/* Top bar over video */}
          <div className="px-5 pt-4 pb-6 bg-gradient-to-b from-black/75 via-black/35 to-transparent flex items-center justify-between gap-3 pointer-events-auto">
            <div className="min-w-0">
              <div className="text-[15px] font-semibold text-white truncate">
                {currentTrack.title}
              </div>
              <button
                type="button"
                onClick={() => navigate({ kind: 'artist', artistId: currentTrack.artistId })}
                className="text-[12.5px] text-zinc-300 hover:text-white hover:underline cursor-pointer"
              >
                {currentTrack.artistName}
              </button>
            </div>
            <button
              type="button"
              onClick={() => navigate({ kind: 'playlist', playlistId: EARPIECE_MY_LIST_ID })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[12px] font-medium text-zinc-200 hover:text-white hover:bg-black/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Back to My list</span>
            </button>
          </div>

          {/* Media error state if video fails to load */}
          {mediaError && (
            <div className="px-6 pb-8 pt-12 bg-gradient-to-t from-black/85 via-black/45 to-transparent flex flex-col items-center text-center">
              <div className="pointer-events-auto max-w-[460px] rounded-xl bg-zinc-950/90 border border-red-500/40 px-5 py-4 space-y-2.5">
                <div className="flex items-center justify-center gap-2 text-red-400 text-[13.5px] font-semibold">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Media unavailable</span>
                </div>
                <p className="text-[12.5px] text-zinc-300">{mediaError}</p>
                <button
                  type="button"
                  onClick={() => {
                    setMediaError(null);
                    setPlayNonce((n) => n + 1);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-zinc-950 text-[12px] font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry</span>
                </button>
              </div>
            </div>
          )}
        </div>
      );
    }

    // Standard Now Playing showcase for audio tracks
    return (
      <div
        className="h-full flex flex-col items-center justify-center p-8 text-center"
        style={{
          background: `radial-gradient(circle at 50% 30%, ${currentTrack.accentColor}45 0%, #121212 68%)`,
        }}
      >
        <ArtworkBox
          src={currentTrack.coverUrl}
          alt={currentTrack.title}
          gradient={`linear-gradient(135deg, ${currentTrack.accentColor}, #18181b)`}
          fallbackLabel={currentTrack.title.slice(0, 2).toUpperCase()}
          className="w-52 h-52 sm:w-64 sm:h-64 shadow-2xl border border-white/[0.08]"
          roundedClass="rounded-xl"
        />
        <h1 className="mt-6 text-[26px] font-bold tracking-tight text-white">
          {currentTrack.title}
        </h1>
        <button
          type="button"
          onClick={() => navigate({ kind: 'artist', artistId: currentTrack.artistId })}
          className="mt-1 text-[14.5px] text-zinc-300 hover:text-white hover:underline cursor-pointer"
        >
          {currentTrack.artistName}
        </button>
        <p className="mt-1 text-[12.5px] text-zinc-400">
          {currentTrack.album}
          <span className="mx-1.5 text-zinc-600" aria-hidden="true">·</span>
          {currentTrack.year}
        </p>

        {mediaError && (
          <div className="mt-5 max-w-[420px] rounded-xl bg-zinc-950/90 border border-red-500/40 px-4 py-3 space-y-2">
            <p className="text-[12.5px] text-red-300">{mediaError}</p>
            <button
              type="button"
              onClick={() => {
                setMediaError(null);
                setPlayNonce((n) => n + 1);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-zinc-950 text-[12px] font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="relative h-full w-full flex flex-col bg-[#09090b] text-zinc-100 select-none overflow-hidden">
      {/* Persistent single HTML audio element (Desolate.mp3 & Jeb.MP3) */}
      <audio ref={audioRef} preload="metadata" className="hidden" />

      {/* Main split workspace: Sidebar + Main Viewport */}
      <div className="flex-1 min-h-0 flex gap-2 p-2 pb-0">
        {/* Left Sidebar */}
        <aside className="w-[190px] sm:w-[228px] shrink-0 flex flex-col gap-2 min-h-0">
          {/* Primary Nav */}
          <div className="rounded-xl bg-[#121212] p-3 space-y-1">
            <button
              type="button"
              onClick={() => navigate({ kind: 'home' })}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 mb-1.5 text-left cursor-pointer"
            >
              <AppEarpieceIcon className="w-7 h-7 shrink-0" />
              <span className="text-[16px] font-bold tracking-tight text-white">
                Earpiece
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate({ kind: 'home' })}
              className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view.kind === 'home'
                  ? 'bg-white/[0.08] text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={() => navigate({ kind: 'search' })}
              className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view.kind === 'search'
                  ? 'bg-white/[0.08] text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Search className="w-4 h-4 shrink-0" />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={() => navigate({ kind: 'artists' })}
              className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view.kind === 'artists' || view.kind === 'artist'
                  ? 'bg-white/[0.08] text-white'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Users className="w-4 h-4 shrink-0" />
              <span>Artists</span>
            </button>
          </div>

          {/* Library */}
          <div className="flex-1 min-h-0 rounded-xl bg-[#121212] flex flex-col overflow-hidden">
            <div className="px-4 pt-3.5 pb-2.5 flex items-center gap-2 text-zinc-400 text-[12.5px] font-semibold">
              <Library className="w-4 h-4 shrink-0" />
              <span className="truncate">Your Library</span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto os-scroll px-2 pb-2 space-y-0.5">
              {EARPIECE_PLAYLISTS.map((pl) => {
                const isActive =
                  view.kind === 'playlist' && view.playlistId === pl.id;
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => {
                      if (pl.accessible) {
                        navigate({ kind: 'playlist', playlistId: pl.id });
                      } else {
                        showNotice(`"${pl.name}" is currently unavailable.`);
                      }
                    }}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-lg text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-white/[0.09] text-white'
                        : pl.accessible
                          ? 'hover:bg-white/[0.05] text-zinc-200'
                          : 'hover:bg-white/[0.03] text-zinc-500 opacity-75'
                    }`}
                  >
                    <ArtworkBox
                      src={pl.coverUrl}
                      alt={pl.name}
                      gradient={pl.accentGradient}
                      fallbackLabel={pl.name.slice(0, 2).toUpperCase()}
                      scaleClass={pl.coverScaleClass}
                      className="w-10 h-10"
                      roundedClass="rounded"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[13px] font-medium truncate">
                        <span
                          className={`truncate ${
                            pl.accessible && isActive ? 'text-emerald-400' : ''
                          }`}
                        >
                          {pl.name}
                        </span>
                        {!pl.accessible && <Lock className="w-3 h-3 shrink-0 opacity-70" />}
                      </div>
                      <div className="text-[11.5px] text-zinc-400 truncate">
                        {pl.accessible
                          ? `Playlist · ${pl.id === EARPIECE_MY_LIST_ID ? myListTracks.length : pl.trackIds.length} songs`
                          : 'Unavailable'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="relative flex-1 min-w-0 min-h-0 rounded-xl bg-[#121212] overflow-hidden flex flex-col">
          {/* Persistent single HTML video element (PerfectWorld.mp4) */}
          <div
            className={
              showVideoStage
                ? 'absolute inset-0 z-0 bg-black flex items-center justify-center'
                : 'absolute w-px h-px opacity-0 pointer-events-none overflow-hidden -z-10'
            }
          >
            <video
              ref={videoRef}
              playsInline
              preload="metadata"
              className="w-full h-full object-contain bg-black"
            />
          </div>

          {/* Slim top navigation bar */}
          {!(showVideoStage) && (
            <div className="relative z-10 shrink-0 h-12 px-4 sm:px-5 flex items-center justify-between gap-3 bg-[#121212]/80 backdrop-blur-sm border-b border-white/[0.04]">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setNavState((prev) =>
                      prev.idx > 0 ? { ...prev, idx: prev.idx - 1 } : prev,
                    );
                  }}
                  disabled={!canGoBack}
                  aria-label="Back"
                  className="w-7 h-7 rounded-full bg-black/50 text-zinc-200 hover:bg-black/75 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNavState((prev) =>
                      prev.idx < prev.entries.length - 1
                        ? { ...prev, idx: prev.idx + 1 }
                        : prev,
                    );
                  }}
                  disabled={!canGoForward}
                  aria-label="Forward"
                  className="w-7 h-7 rounded-full bg-black/50 text-zinc-200 hover:bg-black/75 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {currentTrack && (
                <button
                  type="button"
                  onClick={openNowPlaying}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.13] text-[12px] font-medium text-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {currentTrack.mediaType === 'video' ? (
                    <>
                      <Film className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Watch video</span>
                    </>
                  ) : (
                    <span>
                      {view.kind === 'now-playing' ? 'Back to My list' : 'Now Playing'}
                    </span>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Active view content */}
          <div
            ref={mainScrollRef}
            className={`relative z-10 flex-1 min-h-0 ${
              view.kind === 'now-playing'
                ? 'overflow-hidden'
                : 'overflow-y-auto os-scroll'
            }`}
          >
            {renderActiveViewContent()}
          </div>

          {/* Inline notice for locked artists/tracks */}
          {notice && (
            <div
              role="status"
              className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-lg bg-zinc-900/95 border border-white/15 text-white text-[12.5px] font-medium shadow-xl whitespace-nowrap"
            >
              {notice}
            </div>
          )}
        </main>
      </div>

      {/* Persistent Bottom Playback Bar */}
      <footer className="shrink-0 h-[78px] px-3 sm:px-5 bg-[#09090b] grid grid-cols-[minmax(160px,1fr)_minmax(240px,1.5fr)_minmax(140px,1fr)] items-center gap-3 sm:gap-4 border-t border-white/[0.06]">
        {/* Left: Current track */}
        <div className="flex items-center gap-3 min-w-0">
          {currentTrack ? (
            <>
              <button
                type="button"
                onClick={() =>
                  navigate({
                    kind: 'now-playing',
                    mode: currentTrack.mediaType === 'video' ? 'video' : 'track',
                  })
                }
                aria-label="Open now playing"
                className="shrink-0 cursor-pointer"
              >
                <ArtworkBox
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  gradient={`linear-gradient(135deg, ${currentTrack.accentColor}, #18181b)`}
                  fallbackLabel={currentTrack.title.slice(0, 2).toUpperCase()}
                  className="w-12 h-12"
                  roundedClass="rounded"
                />
              </button>
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    navigate({
                      kind: 'now-playing',
                      mode: currentTrack.mediaType === 'video' ? 'video' : 'track',
                    })
                  }
                  className="block text-[13.5px] font-semibold text-white hover:underline truncate max-w-full cursor-pointer text-left"
                >
                  {currentTrack.title}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate({ kind: 'artist', artistId: currentTrack.artistId })
                  }
                  className="block text-[12px] text-zinc-400 hover:text-white hover:underline truncate max-w-full cursor-pointer text-left"
                >
                  {currentTrack.artistName}
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3 text-zinc-500 min-w-0">
              <div className="w-12 h-12 rounded bg-white/[0.04] flex items-center justify-center shrink-0">
                <AppEarpieceIcon className="w-7 h-7 opacity-60" />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-zinc-400 truncate">
                  Not playing
                </div>
                <div className="text-[11.5px] text-zinc-500 truncate">
                  Select a track from My list
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Center: Transport & Seek */}
        <div className="flex flex-col items-center gap-1.5 min-w-0">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setShuffle((s) => !s)}
              aria-label="Toggle shuffle"
              title={shuffle ? 'Shuffle on' : 'Shuffle off'}
              className={`p-1 transition-colors cursor-pointer ${
                shuffle ? 'text-emerald-400' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => skipTrack(-1)}
              aria-label="Previous track"
              title="Previous"
              className="p-1 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <SkipBack className="w-4 h-4 fill-current" />
            </button>
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              title={isPlaying ? 'Pause' : 'Play'}
              className="w-8 h-8 rounded-full bg-white hover:bg-zinc-200 text-zinc-950 flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => skipTrack(1)}
              aria-label="Next track"
              title="Next"
              className="p-1 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>
            <button
              type="button"
              onClick={cycleRepeat}
              aria-label={`Repeat mode: ${repeat}`}
              title={
                repeat === 'off'
                  ? 'Repeat off'
                  : repeat === 'all'
                    ? 'Repeat playlist'
                    : 'Repeat current track'
              }
              className={`p-1 transition-colors cursor-pointer ${
                repeat !== 'off' ? 'text-emerald-400' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {repeat === 'one' ? (
                <Repeat1 className="w-4 h-4" />
              ) : (
                <Repeat className="w-4 h-4" />
              )}
            </button>
          </div>

          <div className="w-full max-w-[460px] flex items-center gap-2">
            <span className="text-[11px] text-zinc-400 tabular-nums w-8 text-right shrink-0">
              {formatEarpieceTime(effectiveTime)}
            </span>
            <div className="relative flex-1 h-4 flex items-center group">
              <div className="w-full h-1 rounded-full bg-white/[0.16] overflow-hidden">
                <div
                  className="h-full bg-white group-hover:bg-emerald-400 transition-colors"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={effectiveDuration || 100}
                step={0.1}
                value={Math.min(effectiveTime, effectiveDuration || 100)}
                disabled={!currentTrack}
                aria-label="Seek track position"
                onChange={(e) => setSeekPreview(Number(e.target.value))}
                onPointerUp={(e) => {
                  handleSeek(Number((e.target as HTMLInputElement).value));
                  setSeekPreview(null);
                }}
                onPointerCancel={(e) => {
                  handleSeek(Number((e.target as HTMLInputElement).value));
                  setSeekPreview(null);
                }}
                onMouseUp={(e) => {
                  handleSeek(Number((e.target as HTMLInputElement).value));
                  setSeekPreview(null);
                }}
                onTouchEnd={(e) => {
                  handleSeek(Number((e.target as HTMLInputElement).value));
                  setSeekPreview(null);
                }}
                onKeyUp={(e) => {
                  handleSeek(Number((e.target as HTMLInputElement).value));
                  setSeekPreview(null);
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-default"
              />
            </div>
            <span className="text-[11px] text-zinc-400 tabular-nums w-8 shrink-0">
              {isBuffering && effectiveDuration === 0
                ? '--:--'
                : formatEarpieceTime(effectiveDuration)}
            </span>
          </div>
        </div>

        {/* Right: Video toggle & Volume */}
        <div className="flex items-center justify-end gap-2 sm:gap-3">
          {currentTrack?.mediaType === 'video' && (
            <button
              type="button"
              onClick={() => {
                if (view.kind === 'now-playing' && view.mode === 'video') {
                  navigate({ kind: 'playlist', playlistId: EARPIECE_MY_LIST_ID });
                } else {
                  navigate({ kind: 'now-playing', mode: 'video' });
                }
              }}
              aria-label="Toggle music video view"
              title={
                view.kind === 'now-playing' && view.mode === 'video'
                  ? 'Back to My list'
                  : 'Show video'
              }
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                view.kind === 'now-playing' && view.mode === 'video'
                  ? 'text-emerald-400 bg-white/[0.06]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Film className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? 'Unmute' : 'Mute'}
            className="p-1 text-zinc-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4 h-4" />
            ) : volume < 0.5 ? (
              <Volume1 className="w-4 h-4" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>

          <div className="relative w-20 sm:w-24 h-4 flex items-center group shrink-0">
            <div className="w-full h-1 rounded-full bg-white/[0.16] overflow-hidden">
              <div
                className="h-full bg-white group-hover:bg-emerald-400 transition-colors"
                style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              aria-label="Earpiece volume"
              onChange={(e) => {
                const next = Number(e.target.value);
                setVolume(next);
                if (next > 0 && isMuted) setIsMuted(false);
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>
        </div>
      </footer>
    </div>
  );
}
