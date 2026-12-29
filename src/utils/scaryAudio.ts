import { buildR2Url } from '../config/cloudflareVideos';

export const SCARY_GLITCH_DURATION_MS = 23_000;
export const SCARY_WOMAN_URL = buildR2Url('ScaryWoman.mp3');
export const JEB_MEMORIAL_DURATION_MS = 18_000;
export const WEIRD_AUDIO_URL = buildR2Url('Weird.MP3');
export const RAVEN_SCARE_DURATION_MS = 7_000;
export const TIME_LOOP_DURATION_MS = 7_000;
export const TIME_LOOP_AUDIO_URL = buildR2Url('TimeLoop.mp3');

/**
 * Plays Weird.MP3 once from Cloudflare R2.
 * Returns a cleanup function that immediately stops and releases the audio.
 */
export function startWeirdAudioOnce(systemVolume = 68): () => void {
  const volumeScale = Math.max(0, Math.min(1, systemVolume / 100));
  const audio = new Audio(WEIRD_AUDIO_URL);
  audio.preload = 'auto';
  audio.loop = false;
  audio.volume = volumeScale > 0 ? Math.min(1, Math.max(0.55, volumeScale)) : 0;
  audio.play().catch(() => {
    // Gracefully ignore playback rejections if blocked or unreachable
  });

  return () => {
    try {
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
    } catch {
      // Ignore audio cleanup errors
    }
  };
}

/**
 * Plays TimeLoop.mp3 once from Cloudflare R2.
 * Returns a cleanup function that immediately stops and releases the audio.
 */
export function startTimeLoopAudioOnce(systemVolume = 68): () => void {
  const volumeScale = Math.max(0, Math.min(1, systemVolume / 100));
  const audio = new Audio(TIME_LOOP_AUDIO_URL);
  audio.preload = 'auto';
  audio.loop = false;
  audio.volume = volumeScale > 0 ? Math.min(1, Math.max(0.55, volumeScale)) : 0;
  audio.play().catch(() => {
    // Gracefully ignore playback rejections if blocked or unreachable
  });

  return () => {
    try {
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
    } catch {
      // Ignore audio cleanup errors
    }
  };
}

function createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    channel[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Plays ScaryWoman.mp3 from Cloudflare alongside procedurally synthesized
 * eerie drones, metallic shrieks, distorted scrapes, and glitch static bursts.
 * Must be invoked directly from a user gesture handler for reliable playback.
 * Returns a cleanup function that immediately stops and releases all audio.
 */
export function startScaryAudioSequence(
  durationMs = SCARY_GLITCH_DURATION_MS,
  systemVolume = 68,
): () => void {
  let stopped = false;
  const timers: number[] = [];
  const activeNodes: Array<{ stop?: (when?: number) => void; disconnect?: () => void }> = [];

  const volumeScale = Math.max(0, Math.min(1, systemVolume / 100));

  // 1. Play ScaryWoman.mp3 from Cloudflare R2
  const mp3Audio = new Audio(SCARY_WOMAN_URL);
  mp3Audio.preload = 'auto';
  mp3Audio.loop = false;
  mp3Audio.volume = volumeScale > 0 ? Math.min(1, Math.max(0.55, volumeScale)) : 0;
  mp3Audio.play().catch(() => {
    // Gracefully ignore playback rejections if blocked or unreachable
  });

  // 2. Synthesize layered eerie/glitch noises with Web Audio API
  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;

  const AudioContextCtor =
    typeof window !== 'undefined'
      ? window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;

  if (AudioContextCtor && volumeScale > 0) {
    try {
      ctx = new AudioContextCtor();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const now = ctx.currentTime;
      const durationSec = durationMs / 1000;
      const synthLevel = Math.min(0.42, Math.max(0.18, volumeScale * 0.42));

      masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.exponentialRampToValueAtTime(synthLevel, now + 0.08);
      masterGain.gain.setValueAtTime(synthLevel, Math.max(now + 0.1, now + durationSec - 0.6));
      masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
      masterGain.connect(ctx.destination);

      // Sub-bass beating ominous drone
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.setValueAtTime(110, now);
      droneFilter.frequency.exponentialRampToValueAtTime(290, now + durationSec * 0.35);
      droneFilter.frequency.exponentialRampToValueAtTime(85, now + durationSec * 0.65);
      droneFilter.frequency.exponentialRampToValueAtTime(340, now + durationSec * 0.9);
      droneFilter.Q.value = 6.5;
      droneFilter.connect(masterGain);

      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.42, now);
      droneGain.connect(droneFilter);

      const droneOscA = ctx.createOscillator();
      droneOscA.type = 'sawtooth';
      droneOscA.frequency.setValueAtTime(39, now);
      droneOscA.frequency.linearRampToValueAtTime(35.5, now + durationSec);
      droneOscA.connect(droneGain);
      droneOscA.start(now);
      droneOscA.stop(now + durationSec + 0.05);
      activeNodes.push(droneOscA);

      const droneOscB = ctx.createOscillator();
      droneOscB.type = 'triangle';
      droneOscB.frequency.setValueAtTime(42.2, now);
      droneOscB.frequency.linearRampToValueAtTime(46.5, now + durationSec * 0.5);
      droneOscB.frequency.linearRampToValueAtTime(38, now + durationSec);
      droneOscB.connect(droneGain);
      droneOscB.start(now);
      droneOscB.stop(now + durationSec + 0.05);
      activeNodes.push(droneOscB);

      // Eerie dissonant metallic whine (FM-modulated carrier)
      const whineFilter = ctx.createBiquadFilter();
      whineFilter.type = 'bandpass';
      whineFilter.frequency.setValueAtTime(920, now);
      whineFilter.frequency.exponentialRampToValueAtTime(1480, now + durationSec * 0.45);
      whineFilter.frequency.exponentialRampToValueAtTime(520, now + durationSec);
      whineFilter.Q.value = 11;
      whineFilter.connect(masterGain);

      const whineGain = ctx.createGain();
      whineGain.gain.setValueAtTime(0.08, now);
      whineGain.connect(whineFilter);

      const whineCarrier = ctx.createOscillator();
      whineCarrier.type = 'sawtooth';
      whineCarrier.frequency.setValueAtTime(610, now);
      whineCarrier.frequency.linearRampToValueAtTime(790, now + durationSec * 0.32);
      whineCarrier.frequency.linearRampToValueAtTime(545, now + durationSec * 0.68);
      whineCarrier.frequency.linearRampToValueAtTime(910, now + durationSec);

      const whineLfo = ctx.createOscillator();
      whineLfo.type = 'sine';
      whineLfo.frequency.setValueAtTime(3.7, now);
      const whineLfoDepth = ctx.createGain();
      whineLfoDepth.gain.setValueAtTime(58, now);
      whineLfo.connect(whineLfoDepth);
      whineLfoDepth.connect(whineCarrier.frequency);

      whineCarrier.connect(whineGain);
      whineCarrier.start(now);
      whineLfo.start(now);
      whineCarrier.stop(now + durationSec + 0.05);
      whineLfo.stop(now + durationSec + 0.05);
      activeNodes.push(whineCarrier, whineLfo);

      // Reusable noise buffer for static bursts and scrapes
      const noiseBuffer = createNoiseBuffer(ctx, 2.0);

      // Immediate opening shock burst
      const triggerNoiseBurst = (gainLevel: number, burstDuration: number, freq: number, q: number) => {
        if (stopped || !ctx || !masterGain) return;
        const t = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(freq, t);
        filter.frequency.exponentialRampToValueAtTime(Math.max(120, freq * (0.4 + Math.random() * 1.4)), t + burstDuration);
        filter.Q.value = q;

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(gainLevel, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t + burstDuration);

        src.connect(filter);
        filter.connect(g);
        g.connect(masterGain);

        src.start(t, Math.random() * 1.2);
        src.stop(t + burstDuration + 0.04);
      };

      const triggerGlitchTone = () => {
        if (stopped || !ctx || !masterGain) return;
        const t = ctx.currentTime;
        const dur = 0.07 + Math.random() * 0.24;
        const osc = ctx.createOscillator();
        osc.type = Math.random() > 0.45 ? 'square' : 'sawtooth';
        const baseFreq = 90 + Math.random() * 1650;
        osc.frequency.setValueAtTime(baseFreq, t);
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, baseFreq * (0.25 + Math.random() * 2.2)), t + dur);

        const filter = ctx.createBiquadFilter();
        filter.type = Math.random() > 0.5 ? 'highpass' : 'bandpass';
        filter.frequency.value = 300 + Math.random() * 2400;
        filter.Q.value = 4 + Math.random() * 8;

        const g = ctx.createGain();
        const peak = 0.12 + Math.random() * 0.2;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

        osc.connect(filter);
        filter.connect(g);
        g.connect(masterGain);

        osc.start(t);
        osc.stop(t + dur + 0.02);
      };

      // Opening glitch hit
      triggerNoiseBurst(0.65, 0.42, 1600, 1.4);
      triggerGlitchTone();

      // Schedule random eerie bursts/scrapes throughout the 23 seconds
      const scheduleNextBurst = () => {
        if (stopped) return;
        const delay = 360 + Math.random() * 1150;
        const id = window.setTimeout(() => {
          if (stopped) return;
          const roll = Math.random();
          if (roll < 0.45) {
            triggerNoiseBurst(0.28 + Math.random() * 0.34, 0.08 + Math.random() * 0.32, 420 + Math.random() * 3400, 1.8 + Math.random() * 6);
          } else if (roll < 0.8) {
            triggerGlitchTone();
          } else {
            // Double stutter scare hit
            triggerNoiseBurst(0.5, 0.14, 2100, 2.5);
            triggerGlitchTone();
            const echoId = window.setTimeout(() => {
              if (!stopped) {
                triggerNoiseBurst(0.38, 0.12, 950, 3.2);
              }
            }, 95);
            timers.push(echoId);
          }
          scheduleNextBurst();
        }, delay);
        timers.push(id);
      };

      scheduleNextBurst();
    } catch {
      // Ignore Web Audio errors gracefully
    }
  }

  return () => {
    if (stopped) return;
    stopped = true;

    for (const id of timers) {
      window.clearTimeout(id);
    }
    timers.length = 0;

    try {
      mp3Audio.pause();
      mp3Audio.currentTime = 0;
      mp3Audio.src = '';
    } catch {
      // Ignore audio cleanup errors
    }

    if (ctx) {
      try {
        if (masterGain) {
          masterGain.gain.cancelScheduledValues(ctx.currentTime);
          masterGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        }
        for (const node of activeNodes) {
          try {
            node.stop?.();
          } catch {
            // Already stopped
          }
          try {
            node.disconnect?.();
          } catch {
            // Already disconnected
          }
        }
        ctx.close().catch(() => {});
      } catch {
        // Ignore AudioContext close errors
      }
      ctx = null;
      masterGain = null;
    }
  };
}

/**
 * Self-contained 7-second procedural horror & glitch soundscape for the
 * Ramrey02 Instagram raven easter egg (tritone drone, shuddering metallic whine,
 * static scrapes, and eerie data-pulse ticks aligned with the appearing numbers).
 * Returns a cleanup function that stops and releases all audio immediately.
 */
export function startRavenHorrorAudio(
  durationMs = RAVEN_SCARE_DURATION_MS,
  systemVolume = 68,
): () => void {
  let stopped = false;
  const timers: number[] = [];
  const activeNodes: Array<{ stop?: (when?: number) => void; disconnect?: () => void }> = [];

  const volumeScale = Math.max(0, Math.min(1, systemVolume / 100));
  if (volumeScale <= 0) {
    return () => {
      stopped = true;
    };
  }

  const AudioContextCtor =
    typeof window !== 'undefined'
      ? window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;

  if (!AudioContextCtor) {
    return () => {
      stopped = true;
    };
  }

  let ctx: AudioContext | null = null;
  let masterGain: GainNode | null = null;

  try {
    ctx = new AudioContextCtor();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const durationSec = durationMs / 1000;
    const synthLevel = Math.min(0.55, Math.max(0.24, volumeScale * 0.52));

    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(synthLevel, now + 0.04);
    masterGain.gain.setValueAtTime(synthLevel, Math.max(now + 0.08, now + durationSec - 0.18));
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    masterGain.connect(ctx.destination);

    // 1. Sub-bass tritone horror drone
    const droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.setValueAtTime(140, now);
    droneFilter.frequency.exponentialRampToValueAtTime(420, now + durationSec * 0.5);
    droneFilter.frequency.exponentialRampToValueAtTime(110, now + durationSec);
    droneFilter.Q.value = 7;
    droneFilter.connect(masterGain);

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.5, now);
    droneGain.connect(droneFilter);

    const freqs = [36.7, 51.9, 38.2]; // Low D + tritone G# + detuned beating edge
    for (let i = 0; i < freqs.length; i += 1) {
      const osc = ctx.createOscillator();
      osc.type = i === 1 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freqs[i], now);
      osc.frequency.linearRampToValueAtTime(freqs[i] * (i === 1 ? 0.92 : 1.07), now + durationSec);
      osc.connect(droneGain);
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
      activeNodes.push(osc);
    }

    // 2. Shuddering dissonant metallic shriek
    const shriekFilter = ctx.createBiquadFilter();
    shriekFilter.type = 'bandpass';
    shriekFilter.frequency.setValueAtTime(1250, now);
    shriekFilter.frequency.exponentialRampToValueAtTime(2400, now + durationSec * 0.42);
    shriekFilter.frequency.exponentialRampToValueAtTime(760, now + durationSec * 0.78);
    shriekFilter.frequency.exponentialRampToValueAtTime(1950, now + durationSec);
    shriekFilter.Q.value = 12;
    shriekFilter.connect(masterGain);

    const shriekGain = ctx.createGain();
    shriekGain.gain.setValueAtTime(0.14, now);
    shriekGain.connect(shriekFilter);

    const shriekCarrier = ctx.createOscillator();
    shriekCarrier.type = 'sawtooth';
    shriekCarrier.frequency.setValueAtTime(740, now);
    shriekCarrier.frequency.linearRampToValueAtTime(1080, now + durationSec * 0.55);
    shriekCarrier.frequency.linearRampToValueAtTime(640, now + durationSec);

    const shriekLfo = ctx.createOscillator();
    shriekLfo.type = 'square';
    shriekLfo.frequency.setValueAtTime(7.5, now);
    const shriekLfoDepth = ctx.createGain();
    shriekLfoDepth.gain.setValueAtTime(130, now);
    shriekLfo.connect(shriekLfoDepth);
    shriekLfoDepth.connect(shriekCarrier.frequency);

    shriekCarrier.connect(shriekGain);
    shriekCarrier.start(now);
    shriekLfo.start(now);
    shriekCarrier.stop(now + durationSec + 0.05);
    shriekLfo.stop(now + durationSec + 0.05);
    activeNodes.push(shriekCarrier, shriekLfo);

    // 3. Static noise bursts, warped ticks, and glitch hits across the 7 seconds
    const noiseBuffer = createNoiseBuffer(ctx, 1.5);

    const triggerNoiseHit = (level: number, dur: number, freq: number, q: number) => {
      if (stopped || !ctx || !masterGain) return;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, t);
      filter.frequency.exponentialRampToValueAtTime(Math.max(150, freq * (0.35 + Math.random() * 1.6)), t + dur);
      filter.Q.value = q;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(level, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      src.connect(filter);
      filter.connect(g);
      g.connect(masterGain);

      src.start(t, Math.random() * 0.9);
      src.stop(t + dur + 0.03);
    };

    const triggerTickTone = (idx: number) => {
      if (stopped || !ctx || !masterGain) return;
      const t = ctx.currentTime;
      const dur = 0.055 + (idx % 3) * 0.025;
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'square' : 'sawtooth';
      const f = 190 + ((idx * 173) % 1350);
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(Math.max(55, f * 0.45), t + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    };

    // Immediate opening scare sting
    triggerNoiseHit(0.75, 0.36, 1850, 1.3);
    triggerTickTone(0);

    // Sync subtle eerie pulses with the 26 revealed numbers (~180ms apart)
    for (let i = 1; i < 26; i += 1) {
      const id = window.setTimeout(() => {
        if (stopped) return;
        triggerTickTone(i);
        if (i % 5 === 0) {
          triggerNoiseHit(0.45, 0.14, 700 + Math.random() * 2400, 2.2 + Math.random() * 3.5);
        }
      }, i * 180);
      timers.push(id);
    }

    // Final sustained distorted tension burst before cutting off at 7s
    const finaleId = window.setTimeout(() => {
      if (!stopped) {
        triggerNoiseHit(0.58, 0.65, 1100, 1.6);
      }
    }, 5200);
    timers.push(finaleId);
  } catch {
    // Ignore Web Audio errors gracefully
  }

  return () => {
    if (stopped) return;
    stopped = true;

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
        for (const node of activeNodes) {
          try {
            node.stop?.();
          } catch {
            // Already stopped
          }
          try {
            node.disconnect?.();
          } catch {
            // Already disconnected
          }
        }
        ctx.close().catch(() => {});
      } catch {
        // Ignore AudioContext close errors
      }
      ctx = null;
      masterGain = null;
    }
  };
}
