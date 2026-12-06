import { IMAGES } from '../data/resume';

export type DoodleName =
  | 'penNib'
  | 'quill'
  | 'speechBubble'
  | 'openBook'
  | 'paperPlane'
  | 'stars';

interface DoodleRegion {
  x1: number;
  x2: number;
  y1: number;
  y2: number;
  clipPath?: string;
}

const DOODLE_REGIONS: Record<DoodleName, DoodleRegion> = {
  penNib: {
    x1: 8.5,
    x2: 27.5,
    y1: 4.0,
    y2: 39.2,
  },
  quill: {
    x1: 27.0,
    x2: 67.2,
    y1: 4.2,
    y2: 55.5,
    clipPath:
      'polygon(0% 0%, 100% 0%, 100% 21%, 83% 31%, 78% 50%, 62% 70%, 33% 100%, 0% 100%)',
  },
  speechBubble: {
    x1: 61.0,
    x2: 98.0,
    y1: 16.0,
    y2: 47.6,
  },
  openBook: {
    x1: 2.5,
    x2: 68.4,
    y1: 55.6,
    y2: 95.2,
    clipPath:
      'polygon(0% 0%, 90% 0%, 94% 46%, 100% 67%, 100% 100%, 0% 100%)',
  },
  paperPlane: {
    x1: 65.8,
    x2: 97.4,
    y1: 49.2,
    y2: 79.8,
    clipPath:
      'polygon(0% 0%, 100% 0%, 100% 87%, 38% 87%, 38% 100%, 0% 100%)',
  },
  stars: {
    x1: 74.8,
    x2: 92.4,
    y1: 77.2,
    y2: 93.4,
  },
};

interface DoodleSpriteProps {
  name: DoodleName;
  /** Target height in pixels; width scales proportionally to the cropped doodle */
  height?: number;
  className?: string;
  alt?: string;
}

export function DoodleSprite({
  name,
  height = 56,
  className = '',
  alt = '',
}: DoodleSpriteProps) {
  const region = DOODLE_REGIONS[name];
  const rw = region.x2 - region.x1;
  const rh = region.y2 - region.y1;
  const width = Math.round(height * (rw / rh));

  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden select-none align-middle ${className}`}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        mixBlendMode: 'multiply',
        clipPath: region.clipPath,
      }}
      aria-hidden={alt === '' ? true : undefined}
    >
      <img
        src={IMAGES.doodles}
        alt={alt}
        referrerPolicy="no-referrer"
        draggable={false}
        className="pointer-events-none absolute max-w-none"
        style={{
          width: `${(100 / rw) * 100}%`,
          height: `${(100 / rh) * 100}%`,
          left: `${-(region.x1 / rw) * 100}%`,
          top: `${-(region.y1 / rh) * 100}%`,
        }}
      />
    </span>
  );
}
