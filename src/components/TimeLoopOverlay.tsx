const TIME_LOOP_MESSAGE =
  'WW91IHNob3VsZG4ndCBiZSBoZXJlLCB0aGlzIHRpbWVsaW5lIGlzIGEgbWlzdGFrZS4=';

export function TimeLoopOverlay() {
  return (
    <div
      className="fixed inset-0 z-[99999] bg-black overflow-hidden select-none flex items-center justify-center p-6 sm:p-10"
      role="alert"
      aria-live="assertive"
      aria-label={TIME_LOOP_MESSAGE}
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      <p className="font-mono text-center text-[#f4f4f5] text-[16px] sm:text-[22px] md:text-[26px] font-semibold tracking-[0.06em] leading-relaxed break-all max-w-[92vw] animate-scary-shake drop-shadow-[0_0_18px_rgba(255,255,255,0.45)]">
        {TIME_LOOP_MESSAGE}
      </p>
    </div>
  );
}
