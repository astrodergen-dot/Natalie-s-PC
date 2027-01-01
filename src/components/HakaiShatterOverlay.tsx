import { useEffect, useRef, useState } from 'react';
import { buildR2Url } from '../config/cloudflareVideos';
import type { GlassAudioController } from '../utils/glassAudio';

const NULL_VIDEO_URL = buildR2Url('Null.mp4');

const CRACK_STEP_MS = 5000;
const STAGE_3_BEFORE_EXPLODE_MS = 1600;
const EXPLOSION_DURATION_MS = 650;
const DARK_SCREEN_WAIT_MS = 7000;
const POST_VIDEO_CLOSE_WAIT_MS = 5000;

type ShatterPhase = 'crack-1' | 'crack-2' | 'crack-3' | 'explode' | 'dark' | 'video' | 'closing';

interface HakaiShatterOverlayProps {
  audioController: GlassAudioController | null;
  systemVolume: number;
  onCloseTab: () => void;
}

const STAGE_1_CRACKS = [
  'M 420 270 L 395 235 L 368 188 L 320 138',
  'M 420 270 L 456 244 L 495 202 L 548 168',
  'M 420 270 L 408 312 L 382 356',
  'M 420 270 L 462 292 L 504 334',
  'M 395 235 L 352 246',
  'M 456 244 L 486 258',
];

const STAGE_2_CRACKS = [
  'M 368 188 L 310 176 L 238 148 L 160 112',
  'M 368 188 L 384 110 L 404 42 L 420 0',
  'M 495 202 L 570 198 L 656 172 L 752 126',
  'M 495 202 L 535 124 L 580 56 L 615 0',
  'M 382 356 L 330 412 L 265 468 L 198 540',
  'M 382 356 L 418 424 L 432 500 L 428 560',
  'M 504 334 L 586 352 L 664 388 L 748 446',
  'M 504 334 L 516 402 L 552 478 L 585 560',
  // Secondary impact around lower-right
  'M 642 350 L 680 310 L 732 276 L 800 245',
  'M 642 350 L 660 408 L 692 480 L 728 560',
  'M 642 350 L 598 318',
  'M 642 350 L 588 386 L 520 422',
  'M 680 310 L 702 354',
  // Concentric spider rings
  'M 395 235 L 438 228 L 456 244 L 462 292 L 408 312 L 384 274 Z',
  'M 368 188 L 444 176 L 495 202 L 512 276 L 478 338 L 382 356 L 338 292 L 352 246 Z',
];

const STAGE_3_CRACKS = [
  'M 320 138 L 240 84 L 152 38 L 80 0',
  'M 320 138 L 268 58 L 234 0',
  'M 160 112 L 72 86 L 0 58',
  'M 160 112 L 106 184 L 42 238 L 0 278',
  'M 310 176 L 234 218 L 156 248 L 64 294 L 0 342',
  'M 234 218 L 194 310 L 144 374 L 64 432 L 0 492',
  'M 352 246 L 270 302 L 210 368 L 128 456 L 58 560',
  'M 330 412 L 246 426 L 178 486 L 120 560',
  'M 418 424 L 356 492 L 306 560',
  'M 552 478 L 492 528 L 468 560',
  'M 552 478 L 626 518 L 680 560',
  'M 656 172 L 716 98 L 764 44 L 800 12',
  'M 752 126 L 800 102',
  'M 752 126 L 774 206 L 800 264',
  'M 732 276 L 788 334 L 800 356',
  'M 748 446 L 786 492 L 800 524',
  'M 444 176 L 478 96 L 522 36 L 544 0',
  'M 384 110 L 336 42 L 306 0',
  'M 535 124 L 628 106 L 716 98',
  'M 586 352 L 642 292 L 700 232',
  'M 664 388 L 734 402 L 800 418',
  'M 238 148 L 194 64',
  'M 462 292 L 548 258 L 634 226 L 718 194',
  'M 408 312 L 298 358 L 210 368',
  // Outer spider rings
  'M 320 138 L 448 118 L 535 124 L 598 206 L 620 296 L 586 352 L 516 402 L 418 424 L 330 412 L 270 302 L 278 212 Z',
  'M 240 84 L 384 42 L 544 58 L 680 112 L 748 228 L 732 372 L 660 470 L 502 518 L 318 504 L 182 426 L 128 292 L 160 154 Z',
  // Third upper-left shatter core
  'M 188 148 L 124 128 L 60 144 L 0 136',
  'M 188 148 L 146 218 L 96 296',
  'M 188 148 L 222 102 L 254 52',
  'M 188 148 L 248 186',
  // Tiny dense fracture cross-cuts around center
  'M 390 250 L 448 256 L 442 298 L 398 288 Z',
  'M 420 270 L 382 276 L 352 290',
  'M 420 270 L 468 268 L 520 264',
  'M 420 270 L 426 214 L 434 152',
  'M 420 270 L 416 346 L 410 420',
];

const SHARDS = [
  { points: '420,270 350,210 385,140', dx: '-34vw', dy: '-38vh', rot: '-68deg', delay: '0ms' },
  { points: '420,270 465,180 540,210', dx: '32vw', dy: '-36vh', rot: '54deg', delay: '10ms' },
  { points: '420,270 520,270 495,355', dx: '42vw', dy: '14vh', rot: '72deg', delay: '0ms' },
  { points: '420,270 390,360 315,315', dx: '-38vw', dy: '30vh', rot: '-82deg', delay: '15ms' },
  { points: '350,210 240,140 310,90', dx: '-48vw', dy: '-44vh', rot: '-115deg', delay: '20ms' },
  { points: '465,180 580,80 650,150', dx: '46vw', dy: '-48vh', rot: '98deg', delay: '25ms' },
  { points: '520,270 670,220 710,330', dx: '52vw', dy: '6vh', rot: '125deg', delay: '10ms' },
  { points: '495,355 620,440 530,500', dx: '38vw', dy: '48vh', rot: '88deg', delay: '30ms' },
  { points: '390,360 330,490 230,420', dx: '-36vw', dy: '48vh', rot: '-96deg', delay: '15ms' },
  { points: '315,315 160,360 190,240', dx: '-54vw', dy: '10vh', rot: '-110deg', delay: '5ms' },
  { points: '240,140 90,60 150,200', dx: '-56vw', dy: '-26vh', rot: '-140deg', delay: '20ms' },
  { points: '580,80 740,20 700,190', dx: '56vw', dy: '-30vh', rot: '132deg', delay: '20ms' },
  { points: '385,140 430,20 510,95', dx: '8vw', dy: '-54vh', rot: '45deg', delay: '0ms' },
  { points: '420,370 480,470 390,540', dx: '6vw', dy: '54vh', rot: '-52deg', delay: '10ms' },
  { points: '160,360 40,460 140,520', dx: '-52vw', dy: '46vh', rot: '-130deg', delay: '25ms' },
  { points: '670,220 790,320 760,480', dx: '58vw', dy: '38vh', rot: '115deg', delay: '15ms' },
];

export function HakaiShatterOverlay({
  audioController,
  systemVolume,
  onCloseTab,
}: HakaiShatterOverlayProps) {
  const [phase, setPhase] = useState<ShatterPhase>('crack-1');
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoEndedRef = useRef(false);
  const closeTabRef = useRef(onCloseTab);
  closeTabRef.current = onCloseTab;
  const audioControllerRef = useRef(audioController);
  audioControllerRef.current = audioController;

  // Block ALL keyboard input globally during the entire sequence
  useEffect(() => {
    const blockKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') {
        e.stopImmediatePropagation();
      }
    };
    window.addEventListener('keydown', blockKey, true);
    window.addEventListener('keyup', blockKey, true);
    window.addEventListener('keypress', blockKey, true);
    return () => {
      window.removeEventListener('keydown', blockKey, true);
      window.removeEventListener('keyup', blockKey, true);
      window.removeEventListener('keypress', blockKey, true);
    };
  }, []);

  // Main timed sequence: crack 2 (5s) -> crack 3 (10s) -> explode (11.6s) -> dark (7s) -> video
  useEffect(() => {
    const timers: number[] = [];

    // Crack 2 after 5 seconds
    timers.push(
      window.setTimeout(() => {
        setPhase('crack-2');
        audioControllerRef.current?.playCrack(2);
      }, CRACK_STEP_MS),
    );

    // Crack 3 after another 5 seconds (10s total)
    timers.push(
      window.setTimeout(() => {
        setPhase('crack-3');
        audioControllerRef.current?.playCrack(3);
      }, CRACK_STEP_MS * 2),
    );

    // Suddenly explode after Stage 3 crack holds briefly
    const explodeAt = CRACK_STEP_MS * 2 + STAGE_3_BEFORE_EXPLODE_MS;
    timers.push(
      window.setTimeout(() => {
        setPhase('explode');
        audioControllerRef.current?.playExplosion();
      }, explodeAt),
    );

    // Settle into dark screen right after the explosion burst
    const darkAt = explodeAt + EXPLOSION_DURATION_MS;
    timers.push(
      window.setTimeout(() => {
        setPhase('dark');
      }, darkAt),
    );

    // After 7 seconds of dark screen, automatically play Null.mp4
    timers.push(
      window.setTimeout(() => {
        setPhase('video');
      }, darkAt + DARK_SCREEN_WAIT_MS),
    );

    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, []);

  // Auto-play Null.mp4 once the video phase begins
  useEffect(() => {
    if (phase !== 'video') return;
    const el = videoRef.current;
    if (!el) return;
    videoEndedRef.current = false;
    el.muted = false;
    el.volume = Math.max(0, Math.min(1, systemVolume / 100 || 0.75));
    el.play().catch(() => {
      // Fallback: if audio autoplay is restricted, retry muted so the video always runs
      el.muted = true;
      el.play().catch(() => {});
    });
  }, [phase, systemVolume]);

  // After Null.mp4 ends, wait 5 seconds on the dark screen then close the app tab
  useEffect(() => {
    if (phase !== 'closing') return;
    const timer = window.setTimeout(() => {
      closeTabRef.current();
    }, POST_VIDEO_CLOSE_WAIT_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const showCrack1 = phase === 'crack-1' || phase === 'crack-2' || phase === 'crack-3';
  const showCrack2 = phase === 'crack-2' || phase === 'crack-3';
  const showCrack3 = phase === 'crack-3';
  const isDarkOrLater = phase === 'dark' || phase === 'video' || phase === 'closing';

  const shakeClass =
    phase === 'crack-1'
      ? 'animate-glass-jolt-1'
      : phase === 'crack-2'
        ? 'animate-glass-jolt-2'
        : phase === 'crack-3'
          ? 'animate-glass-jolt-3'
          : '';

  return (
    <div
      className={`fixed inset-0 z-[99999] select-none overflow-hidden cursor-none ${
        isDarkOrLater ? 'bg-black' : phase === 'explode' ? 'bg-black' : 'bg-transparent'
      } ${shakeClass}`}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDoubleClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      aria-live="assertive"
    >
      {/* Subtle cracked screen darkening & distortion tint */}
      {showCrack1 && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 pointer-events-none transition-colors duration-300 ${
            phase === 'crack-3'
              ? 'bg-slate-950/38 backdrop-blur-[1.2px]'
              : phase === 'crack-2'
                ? 'bg-slate-950/22 backdrop-blur-[0.5px]'
                : 'bg-slate-950/10'
          }`}
        />
      )}

      {/* Layered realistic SVG glass cracks */}
      {(showCrack1 || showCrack2 || showCrack3) && (
        <svg
          viewBox="0 0 800 560"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <filter id="glass-crack-glow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="1.2" dy="1.4" stdDeviation="1.1" floodColor="#000000" floodOpacity="0.88" />
              <feDropShadow dx="-0.6" dy="-0.6" stdDeviation="0.5" floodColor="#e0f2fe" floodOpacity="0.95" />
            </filter>
          </defs>

          {/* Subtle frosted impact glints */}
          {showCrack1 && (
            <circle cx="420" cy="270" r="14" fill="rgba(255,255,255,0.22)" />
          )}
          {showCrack2 && (
            <circle cx="642" cy="350" r="11" fill="rgba(255,255,255,0.2)" />
          )}
          {showCrack3 && (
            <>
              <circle cx="188" cy="148" r="12" fill="rgba(255,255,255,0.24)" />
              <polygon
                points="390,250 448,256 442,298 398,288"
                fill="rgba(0,0,0,0.52)"
                stroke="rgba(255,255,255,0.9)"
                strokeWidth="1.2"
              />
            </>
          )}

          {/* Stage 1 fracture lines */}
          {showCrack1 && (
            <g filter="url(#glass-crack-glow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
              {STAGE_1_CRACKS.map((d, i) => (
                <path
                  key={`c1-${i}`}
                  d={d}
                  stroke="rgba(255,255,255,0.95)"
                  strokeWidth={i < 4 ? 2.4 : 1.4}
                />
              ))}
            </g>
          )}

          {/* Stage 2 fracture lines */}
          {showCrack2 && (
            <g filter="url(#glass-crack-glow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
              {STAGE_2_CRACKS.map((d, i) => (
                <path
                  key={`c2-${i}`}
                  d={d}
                  stroke="rgba(241,245,249,0.96)"
                  strokeWidth={i < 8 ? 2.3 : 1.5}
                />
              ))}
            </g>
          )}

          {/* Stage 3 severe shatter lines */}
          {showCrack3 && (
            <g filter="url(#glass-crack-glow)" fill="none" strokeLinecap="round" strokeLinejoin="round">
              {STAGE_3_CRACKS.map((d, i) => (
                <path
                  key={`c3-${i}`}
                  d={d}
                  stroke={i % 3 === 0 ? 'rgba(255,255,255,0.98)' : 'rgba(226,232,240,0.94)'}
                  strokeWidth={i < 16 ? 2.6 : 1.65}
                />
              ))}
            </g>
          )}
        </svg>
      )}

      {/* Sudden explosion flash + flying glass shards */}
      {phase === 'explode' && (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-white animate-glass-flash pointer-events-none"
          />
          <svg
            viewBox="0 0 800 560"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none overflow-visible"
          >
            {SHARDS.map((shard, idx) => (
              <polygon
                key={`shard-${idx}`}
                points={shard.points}
                fill={idx % 2 === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(186,230,253,0.72)'}
                stroke="rgba(255,255,255,0.95)"
                strokeWidth="1.5"
                className="animate-shard-burst"
                style={{
                  transformOrigin: '420px 270px',
                  animationDelay: shard.delay,
                  ['--shard-dx' as string]: shard.dx,
                  ['--shard-dy' as string]: shard.dy,
                  ['--shard-rot' as string]: shard.rot,
                }}
              />
            ))}
          </svg>
        </>
      )}

      {/* Uninterruptible Null.mp4 playback after 7 seconds of dark screen */}
      {phase === 'video' && (
        <video
          ref={videoRef}
          src={NULL_VIDEO_URL}
          playsInline
          autoPlay
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nodownload noplaybackrate nofullscreen"
          onPause={(e) => {
            if (!videoEndedRef.current) {
              e.currentTarget.play().catch(() => {});
            }
          }}
          onEnded={() => {
            videoEndedRef.current = true;
            setPhase('closing');
          }}
          onError={() => {
            // If video fails to load, still proceed to the closing delay cleanly
            videoEndedRef.current = true;
            setPhase('closing');
          }}
          className="absolute inset-0 w-full h-full object-contain bg-black pointer-events-none"
        />
      )}
    </div>
  );
}
