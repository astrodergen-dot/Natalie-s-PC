import { assetUrl } from '../utils/assetUrl';

const JEB_GRAVESTONE_SRC = assetUrl('/assets/aistudio/image__2__72ad7370.png');

export function JebMemorialOverlay() {
  return (
    <div
      className="fixed inset-0 z-[99999] bg-black overflow-hidden select-none"
      role="img"
      aria-label="Jeb Whistleflare memorial gravestone"
      onPointerDown={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      <img
        src={JEB_GRAVESTONE_SRC}
        alt=""
        draggable={false}
        className="w-full h-full object-cover object-center pointer-events-none"
      />
    </div>
  );
}
