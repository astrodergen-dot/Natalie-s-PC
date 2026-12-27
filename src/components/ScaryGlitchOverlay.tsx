import { useEffect, useState } from 'react';
import { assetUrl } from '../utils/assetUrl';

const SCARY_IMAGE_SRC = assetUrl('/assets/aistudio/salchic_98177361.PNG');

interface GlitchSlice {
  topPct: number;
  heightPct: number;
  shiftX: number;
  opacity: number;
}

interface GlitchFrameState {
  slices: GlitchSlice[];
  rgbOffset: number;
  flashMode: 'none' | 'black' | 'crimson' | 'invert-flash';
  baseShiftX: number;
  baseShiftY: number;
  zoom: number;
}

function generateGlitchFrame(isOpeningBurst: boolean): GlitchFrameState {
  const intense = isOpeningBurst || Math.random() < 0.34;
  const sliceCount = intense ? 4 : 2;
  const slices: GlitchSlice[] = [];
  for (let i = 0; i < sliceCount; i += 1) {
    slices.push({
      topPct: Math.random() * 88,
      heightPct: intense ? 4 + Math.random() * 14 : 2 + Math.random() * 8,
      shiftX: (Math.random() - 0.5) * (intense ? 110 : 42),
      opacity: intense ? 0.85 : 0.45,
    });
  }

  let flashMode: GlitchFrameState['flashMode'] = 'none';
  const roll = Math.random();
  if (isOpeningBurst && roll < 0.35) {
    flashMode = roll < 0.16 ? 'black' : 'crimson';
  } else if (roll < 0.06) {
    flashMode = 'black';
  } else if (roll < 0.11) {
    flashMode = 'crimson';
  } else if (roll < 0.145) {
    flashMode = 'invert-flash';
  }

  return {
    slices,
    rgbOffset: intense ? 8 + Math.random() * 18 : 2 + Math.random() * 5,
    flashMode,
    baseShiftX: (Math.random() - 0.5) * (intense ? 26 : 9),
    baseShiftY: (Math.random() - 0.5) * (intense ? 20 : 7),
    zoom: intense ? 1.08 + Math.random() * 0.14 : 1.04 + Math.random() * 0.04,
  };
}

export function ScaryGlitchOverlay() {
  const [frame, setFrame] = useState<GlitchFrameState>(() => generateGlitchFrame(true));

  useEffect(() => {
    const startTime = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      setFrame(generateGlitchFrame(elapsed < 1800));
    }, 85);
    return () => window.clearInterval(interval);
  }, []);

  const transformStyle = `translate3d(${frame.baseShiftX.toFixed(1)}px, ${frame.baseShiftY.toFixed(1)}px, 0) scale(${frame.zoom.toFixed(3)})`;

  return (
    <div
      className="fixed inset-0 z-[99999] bg-black overflow-hidden select-none cursor-none"
      role="alert"
      aria-live="assertive"
      aria-label="System error"
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Erratically shaking full-viewport layer */}
      <div className="relative w-full h-full animate-scary-shake">
        {/* Base full-screen image */}
        <img
          src={SCARY_IMAGE_SRC}
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
          style={{ transform: transformStyle }}
        />

        {/* Chromatic RGB split ghost layers */}
        <img
          src={SCARY_IMAGE_SRC}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none mix-blend-screen opacity-45"
          style={{
            transform: `translate3d(${(frame.baseShiftX - frame.rgbOffset).toFixed(1)}px, ${frame.baseShiftY.toFixed(1)}px, 0) scale(${frame.zoom.toFixed(3)})`,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-red-600/20 mix-blend-multiply pointer-events-none"
        />
        <img
          src={SCARY_IMAGE_SRC}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none mix-blend-lighten opacity-30"
          style={{
            transform: `translate3d(${(frame.baseShiftX + frame.rgbOffset).toFixed(1)}px, ${(frame.baseShiftY + 2).toFixed(1)}px, 0) scale(${frame.zoom.toFixed(3)})`,
          }}
        />

        {/* Horizontal glitch tear slices */}
        {frame.slices.map((slice, idx) => (
          <img
            key={idx}
            src={SCARY_IMAGE_SRC}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
            style={{
              opacity: slice.opacity,
              clipPath: `inset(${slice.topPct.toFixed(1)}% 0 ${(100 - slice.topPct - slice.heightPct).toFixed(1)}% 0)`,
              transform: `translate3d(${slice.shiftX.toFixed(1)}px, 0, 0) scale(${(frame.zoom + 0.04).toFixed(3)})`,
            }}
          />
        ))}

        {/* Transient horror flash layers */}
        {frame.flashMode === 'black' && (
          <div aria-hidden="true" className="absolute inset-0 bg-black/90 pointer-events-none" />
        )}
        {frame.flashMode === 'crimson' && (
          <div aria-hidden="true" className="absolute inset-0 bg-red-900/45 mix-blend-color-dodge pointer-events-none" />
        )}
        {frame.flashMode === 'invert-flash' && (
          <div aria-hidden="true" className="absolute inset-0 bg-white/75 mix-blend-difference pointer-events-none" />
        )}

        {/* CRT scanlines & dark edge vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-45 scary-scanlines"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_35%,rgba(0,0,0,0.88)_100%)]"
        />
      </div>
    </div>
  );
}
