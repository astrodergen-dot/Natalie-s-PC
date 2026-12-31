import { assetUrl } from '../utils/assetUrl';

const WHAT_YOU_WANT_IMAGE_SRC = assetUrl(
  '/assets/aistudio/26d7e55a-f229-4144-a507-086937eceb09_852b9261.webp',
);

export function WhatYouWantOverlay() {
  return (
    <div
      className="fixed inset-0 z-[99999] bg-black overflow-hidden select-none"
      role="img"
      aria-label="Framed picture"
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      <img
        src={WHAT_YOU_WANT_IMAGE_SRC}
        alt=""
        draggable={false}
        className="w-full h-full object-cover object-center pointer-events-none"
      />
    </div>
  );
}
