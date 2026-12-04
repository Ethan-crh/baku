/**
 * Loader de marque : le B de Baku se peint trait par trait au pinceau, puis
 * le soleil rouge apparaît. Les tracés sont ceux de public/logo.svg.
 * Chaque forme est révélée par un masque dont le trait avance
 * (stroke-dashoffset) ; les animations sont dans globals.css, section
 * « Loader Baku », et s'arrêtent si l'utilisateur réduit les animations.
 */
export default function BakuLoader({ className = "" }: { className?: string }) {
  return (
    <div
      role="status"
      className={`flex min-h-[60svh] items-center justify-center ${className}`}
    >
      <svg viewBox="0 0 100 100" width="72" height="72" aria-hidden="true" className="baku-loader">
        <defs>
          <filter id="baku-ink" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="3" seed="3" />
            <feDisplacementMap in="SourceGraphic" scale="2" />
          </filter>
          <mask id="baku-m1" maskUnits="userSpaceOnUse">
            <path d="M36 15 V86" pathLength="1" className="baku-stroke baku-stroke-1" stroke="#fff" strokeWidth="22" fill="none" />
          </mask>
          <mask id="baku-m2" maskUnits="userSpaceOnUse">
            <path d="M36 25 C54 17 67 20 66 32 C65 43 55 47 41 50" pathLength="1" className="baku-stroke baku-stroke-2" stroke="#fff" strokeWidth="14" fill="none" />
          </mask>
          <mask id="baku-m3" maskUnits="userSpaceOnUse">
            <path d="M39 53.5 C62 49 75 56 74 66 C73 79 56 83 25 82" pathLength="1" className="baku-stroke baku-stroke-3" stroke="#fff" strokeWidth="15" fill="none" />
          </mask>
        </defs>
        <g className="baku-loader-mark">
          <g filter="url(#baku-ink)" fill="#1a1a1a" transform="translate(-4 0)">
            <path mask="url(#baku-m1)" d="M28 21 C31 17 40 15 44 19 C45 21 44 24 43.5 27 C43 44 43 61 44 76 C44.5 80 41 83 36 82 C33 81.5 31 80 30.5 78 C32 60 32 42 28 21 Z" />
            <path mask="url(#baku-m2)" d="M40 23 C54 15 72 17 71 32 C70.5 43 59 49 45 50 C55 46 61 40 61 33 C61 25 52 22 41 27 Z" />
            <path mask="url(#baku-m3)" d="M43 51 C62 46 80 53 79 66 C78 81 58 86 30 82 C50 78 68 75 68 65 C68 56 58 53 43 56 Z" />
          </g>
          <circle cx="78" cy="23" r="6.5" fill="#c8361d" className="baku-sun" />
        </g>
      </svg>
      <span className="sr-only">Chargement…</span>
    </div>
  );
}
