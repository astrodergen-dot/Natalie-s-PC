let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startOffset: number,
  duration: number,
  volume: number,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + startOffset);

  const start = ctx.currentTime + startOffset;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/**
 * Plays a subtle Windows-inspired ascending chime when the USB drive connects.
 */
export function playUsbConnectSound(systemVolume = 68): void {
  const ctx = getAudioContext();
  if (!ctx || systemVolume <= 0) return;
  const v = Math.min(0.14, (systemVolume / 100) * 0.14);
  playTone(ctx, 523.25, 0, 0.18, v); // C5
  playTone(ctx, 783.99, 0.09, 0.28, v * 0.9); // G5
}

/**
 * Plays a subtle descending chime when the USB drive is safely ejected.
 */
export function playUsbDisconnectSound(systemVolume = 68): void {
  const ctx = getAudioContext();
  if (!ctx || systemVolume <= 0) return;
  const v = Math.min(0.13, (systemVolume / 100) * 0.13);
  playTone(ctx, 698.46, 0, 0.16, v * 0.9); // F5
  playTone(ctx, 440.0, 0.09, 0.26, v * 0.85); // A4
}
