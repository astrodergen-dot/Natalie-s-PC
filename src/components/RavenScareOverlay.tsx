import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { RAVEN_SCARE_DURATION_MS } from '../utils/scaryAudio';

export const RAVEN_SECRET_NUMBERS: readonly string[] = [
  '20',
  '25',
  '16',
  '5',
  '11',
  '9',
  '5',
  '18',
  '1',
  '14',
  '9',
  '14',
  '20',
  '8',
  '5',
  '4',
  '5',
  '1',
  '20',
  '8',
  '18',
  '5',
  '16',
  '15',
  '18',
  '20',
];

const REVEAL_INTERVAL_MS = 180;

interface RavenScareOverlayProps {
  durationMs?: number;
}

export function RavenScareOverlay({
  durationMs = RAVEN_SCARE_DURATION_MS,
}: RavenScareOverlayProps) {
  const [visibleCount, setVisibleCount] = useState(1);
  const [flash, setFlash] = useState<'none' | 'red' | 'black'>('red');

  useEffect(() => {
    const startTime = Date.now();

    const revealTimer = window.setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= RAVEN_SECRET_NUMBERS.length) {
          window.clearInterval(revealTimer);
          return prev;
        }
        return prev + 1;
      });
    }, REVEAL_INTERVAL_MS);

    const flashTimer = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= durationMs) {
        setFlash('none');
        return;
      }
      const r = Math.random();
      if (r < 0.09) setFlash('black');
      else if (r < 0.22) setFlash('red');
      else setFlash('none');
    }, 110);

    return () => {
      window.clearInterval(revealTimer);
      window.clearInterval(flashTimer);
    };
  }, [durationMs]);

  const revealedNumbers = RAVEN_SECRET_NUMBERS.slice(0, visibleCount);

  return createPortal(
    <div
      className="fixed inset-0 z-[99990] pointer-events-none select-none overflow-hidden flex items-center justify-center"
      aria-live="assertive"
      role="alert"
    >
      {/* Subtle crimson vignette + scanlines so the swapped image underneath remains clearly visible */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(35,0,0,0.08)_22%,rgba(12,0,0,0.78)_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-35 scary-scanlines"
      />

      {flash === 'red' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-red-900/25 mix-blend-color-dodge"
        />
      )}
      {flash === 'black' && (
        <div aria-hidden="true" className="absolute inset-0 bg-black/55" />
      )}

      {/* Sequential numbers overlay */}
      <div className="relative z-10 max-w-[92vw] w-full flex flex-col items-center justify-center px-4 sm:px-8">
        <div
          className="w-full max-w-[980px] px-5 sm:px-8 py-5 sm:py-6 rounded-sm bg-black/78 border border-red-500/45 shadow-[0_0_55px_rgba(220,38,38,0.42),inset_0_0_30px_rgba(127,29,29,0.45)] animate-raven-num-flicker"
          aria-label={RAVEN_SECRET_NUMBERS.join(' ')}
        >
          <p className="font-mono text-center tracking-[0.14em] leading-relaxed text-[22px] sm:text-[32px] md:text-[38px] font-bold tabular-nums flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4 gap-y-1.5">
            {revealedNumbers.map((num, idx) => {
              const isLatest =
                idx === visibleCount - 1 &&
                visibleCount < RAVEN_SECRET_NUMBERS.length;
              return (
                <span
                  key={`${idx}-${num}`}
                  className={
                    isLatest
                      ? 'text-white drop-shadow-[0_0_16px_rgba(248,113,113,1)] scale-110 transition-transform duration-75'
                      : 'text-red-500 drop-shadow-[0_0_12px_rgba(239,68,68,0.9)]'
                  }
                >
                  {num}
                </span>
              );
            })}
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
