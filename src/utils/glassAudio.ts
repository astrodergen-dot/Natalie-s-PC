/**
 * Synthesized Web Audio glass fracture, shatter, and explosion sound controller.
 * Must be instantiated synchronously inside a user gesture handler so delayed
 * cracks and the explosion play reliably without autoplay suspension.
 */

function createNoiseBuffer(ctx: AudioContext, seconds = 2.0): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    channel[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export interface GlassAudioController {
  playCrack: (stage: 1 | 2 | 3) => void;
  playExplosion: () => void;
  dispose: () => void;
}

export function createGlassAudioController(systemVolume = 68): GlassAudioController {
  let disposed = false;
  const timers: number[] = [];
  const volumeScale = Math.max(0, Math.min(1, systemVolume / 100));

  const AudioContextCtor =
    typeof window !== 'undefined'
      ? window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;

  let ctx: AudioContext | null = null;
  let noiseBuffer: AudioBuffer | null = null;
  let masterGain: GainNode | null = null;

  if (AudioContextCtor && volumeScale > 0) {
    try {
      ctx = new AudioContextCtor();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      masterGain = ctx.createGain();
      masterGain.gain.value = Math.min(0.95, Math.max(0.45, volumeScale * 0.95));
      masterGain.connect(ctx.destination);
      noiseBuffer = createNoiseBuffer(ctx, 2.2);
    } catch {
      ctx = null;
      masterGain = null;
      noiseBuffer = null;
    }
  }

  const playNoiseSnap = (
    delaySec: number,
    durationSec: number,
    freq: number,
    q: number,
    gainPeak: number,
    filterType: BiquadFilterType = 'bandpass',
  ) => {
    if (disposed || !ctx || !masterGain || !noiseBuffer) return;
    const t = ctx.currentTime + delaySec;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 0.48), t + durationSec);
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gainPeak, t + Math.min(0.004, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    src.start(t, Math.random() * 1.1);
    src.stop(t + durationSec + 0.02);
  };

  const playGlassPing = (
    delaySec: number,
    freq: number,
    durationSec: number,
    gainPeak: number,
  ) => {
    if (disposed || !ctx || !masterGain) return;
    const t = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * (0.86 + Math.random() * 0.12), t + durationSec);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(gainPeak, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + durationSec);

    osc.connect(gain);
    gain.connect(masterGain);

    osc.start(t);
    osc.stop(t + durationSec + 0.02);
  };

  const playCrack = (stage: 1 | 2 | 3) => {
    if (disposed || !ctx || !masterGain) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const strength = stage === 1 ? 0.62 : stage === 2 ? 0.82 : 1.0;

    // Initial sharp fracture snap
    playNoiseSnap(0, 0.09 + stage * 0.03, 4600, 1.4, 0.68 * strength, 'highpass');
    playNoiseSnap(0.005, 0.06, 2800 + stage * 450, 2.2, 0.55 * strength, 'bandpass');

    // Low brittle thud from glass tension releasing
    const t = ctx.currentTime;
    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(190 - stage * 22, t);
    thud.frequency.exponentialRampToValueAtTime(52, t + 0.14);
    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.0001, t);
    thudGain.gain.linearRampToValueAtTime(0.32 * strength, t + 0.005);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    thud.connect(thudGain);
    thudGain.connect(masterGain);
    thud.start(t);
    thud.stop(t + 0.17);

    // Secondary branching fracture snaps
    const secondaryCount = stage === 1 ? 5 : stage === 2 ? 9 : 16;
    for (let i = 0; i < secondaryCount; i += 1) {
      const delay = 0.015 + Math.pow(Math.random(), 1.35) * (0.28 + stage * 0.16);
      const snapFreq = 2400 + Math.random() * 5200;
      playNoiseSnap(
        delay,
        0.025 + Math.random() * 0.055,
        snapFreq,
        2.5 + Math.random() * 4.5,
        (0.18 + Math.random() * 0.28) * strength,
        'bandpass',
      );
      if (Math.random() > 0.25) {
        playGlassPing(
          delay,
          2900 + Math.random() * 5400,
          0.035 + Math.random() * 0.09,
          (0.08 + Math.random() * 0.12) * strength,
        );
      }
    }

    // Extra subtle stress creaks after stage 3 crack just before it explodes
    if (stage === 3) {
      for (let i = 0; i < 6; i += 1) {
        const delay = 0.55 + i * 0.14 + Math.random() * 0.06;
        playNoiseSnap(delay, 0.04, 3800 + Math.random() * 3200, 3.2, 0.25, 'bandpass');
        playGlassPing(delay, 3500 + Math.random() * 4500, 0.06, 0.09);
      }
    }
  };

  const playExplosion = () => {
    if (disposed || !ctx || !masterGain) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const t = ctx.currentTime;

    // 1. Massive sub-bass boom
    const boom = ctx.createOscillator();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(160, t);
    boom.frequency.exponentialRampToValueAtTime(28, t + 0.65);
    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.0001, t);
    boomGain.gain.linearRampToValueAtTime(0.85, t + 0.008);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.72);
    boom.connect(boomGain);
    boomGain.connect(masterGain);
    boom.start(t);
    boom.stop(t + 0.78);

    // 2. Explosive low roar + violent glass burst
    playNoiseSnap(0, 1.35, 950, 0.7, 0.9, 'lowpass');
    playNoiseSnap(0, 0.62, 1600, 0.9, 0.95, 'highpass');
    playNoiseSnap(0.02, 0.45, 4200, 1.5, 0.85, 'bandpass');

    // 3. Cascading storm of shattering & falling glass shards
    for (let i = 0; i < 34; i += 1) {
      const delay = 0.02 + Math.pow(Math.random(), 1.2) * 1.65;
      const decayFactor = Math.max(0.25, 1 - delay / 2.2);
      playNoiseSnap(
        delay,
        0.02 + Math.random() * 0.06,
        2800 + Math.random() * 5800,
        3 + Math.random() * 5,
        (0.16 + Math.random() * 0.25) * decayFactor,
        'bandpass',
      );
      playGlassPing(
        delay,
        2200 + Math.random() * 6800,
        0.05 + Math.random() * 0.14,
        (0.09 + Math.random() * 0.15) * decayFactor,
      );
    }
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const id of timers) {
      window.clearTimeout(id);
    }
    timers.length = 0;
    if (ctx) {
      try {
        if (masterGain) {
          masterGain.gain.cancelScheduledValues(ctx.currentTime);
          masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        }
        ctx.close().catch(() => {});
      } catch {
        // Ignore AudioContext close errors
      }
      ctx = null;
      masterGain = null;
      noiseBuffer = null;
    }
  };

  return { playCrack, playExplosion, dispose };
}
