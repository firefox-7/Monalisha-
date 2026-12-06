import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import {
  Clock,
  Download,
  Mail,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { IMAGES, resume } from '../data/resume';
import { AmbientNatureAudio } from '../utils/ambientNatureAudio';
import { resolveVisibleText } from '../utils/resumeHelpers';

type DeskObjectId = 'lamp' | 'tea' | 'pen' | 'notebook' | 'plant' | 'books';

interface FallingLeaf {
  id: number;
  x: number;
  y: number;
  midX: number;
  endX: number;
  midRot: number;
  endRot: number;
  dur: number;
  delay: number;
  scale: number;
}

interface DeskHeroProps {
  onDownloadResume: () => void;
  onContactForHiring: () => void;
  onOpenQuickView: () => void;
  onOpenStories: () => void;
}

/**
 * Closely traced clip paths in the original 1672x941 hero artwork coordinates.
 * Moving an object overlays its clipped copy and scales it 1.04 with a soft shadow.
 */
const CLIP_PATHS: Record<DeskObjectId, string> = {
  lamp: 'M1182 4 L1254 14 L1270 68 L1422 126 L1436 154 L1426 184 L1360 374 L1366 398 L1424 428 L1422 468 L1338 486 L1256 474 L1234 446 L1256 414 L1312 396 L1320 356 L1386 180 L1246 118 L1274 176 L1284 256 L1256 284 L1128 286 L1010 256 L984 218 L1026 146 L1122 92 L1150 22 Z',
  plant:
    'M846 122 L916 128 L930 224 L1006 258 L1008 306 L958 328 L972 362 L974 466 L944 488 L860 488 L822 468 L822 366 L836 330 L744 316 L742 274 L776 238 L752 204 L814 188 Z',
  tea: 'M1386 434 L1476 416 L1560 436 L1568 460 L1604 466 L1610 504 L1586 536 L1596 562 L1560 594 L1474 606 L1380 592 L1346 558 L1362 522 L1390 512 L1384 460 Z',
  pen: 'M1346 604 L1386 622 L1562 794 L1564 822 L1532 824 L1368 652 Z',
  notebook:
    'M642 540 L786 496 L918 486 L972 514 L1030 472 L1162 462 L1248 480 L1398 766 L1402 788 L1260 800 L1126 808 L1096 826 L1128 886 L1088 892 L1062 822 L972 820 L722 858 L702 850 L610 596 L618 568 Z',
  books:
    'M1558 174 L1672 142 L1672 514 L1624 514 L1606 462 L1558 434 L1514 422 L1514 224 L1556 212 Z',
};

const DUST_MOTES = [
  { cx: 1038, cy: 294, r: 2.1, dur: '7.4s', delay: '0.2s', dx: '12px', op: 0.5 },
  { cx: 1094, cy: 338, r: 1.8, dur: '6.8s', delay: '1.1s', dx: '-10px', op: 0.44 },
  { cx: 1142, cy: 290, r: 2.4, dur: '8.2s', delay: '2.4s', dx: '14px', op: 0.56 },
  { cx: 1184, cy: 360, r: 1.7, dur: '6.6s', delay: '0.9s', dx: '-12px', op: 0.44 },
  { cx: 1228, cy: 316, r: 2.0, dur: '7.8s', delay: '3.0s', dx: '10px', op: 0.5 },
  { cx: 1072, cy: 416, r: 2.2, dur: '8.4s', delay: '1.7s', dx: '12px', op: 0.48 },
  { cx: 1138, cy: 432, r: 1.7, dur: '7.1s', delay: '3.9s', dx: '-11px', op: 0.45 },
  { cx: 1204, cy: 422, r: 2.2, dur: '8.8s', delay: '2.6s', dx: '13px', op: 0.52 },
  { cx: 1098, cy: 486, r: 2.0, dur: '9.0s', delay: '2.1s', dx: '-10px', op: 0.46 },
  { cx: 1172, cy: 492, r: 1.8, dur: '7.6s', delay: '4.5s', dx: '11px', op: 0.42 },
];

export function DeskHero({
  onDownloadResume,
  onContactForHiring,
  onOpenQuickView,
  onOpenStories,
}: DeskHeroProps) {
  const uid = useId().replace(/:/g, '');
  const sectionRef = useRef<HTMLElement | null>(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);

  // Interactive desk states
  const [hoveredObj, setHoveredObj] = useState<DeskObjectId | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [isEvening, setIsEvening] = useState(false);

  // Cup: stronger steam
  const [teaBoosted, setTeaBoosted] = useState(false);
  const teaTimerRef = useRef<number | null>(null);

  // Pen: ink line writes across notebook
  const [penStrokeKey, setPenStrokeKey] = useState(0);
  const [penLifted, setPenLifted] = useState(false);
  const penTimerRef = useRef<number | null>(null);

  // Notebook: handwrites "Open to full-time roles"
  const [notebookTypedLen, setNotebookTypedLen] = useState(0);
  const [notebookTriggered, setNotebookTriggered] = useState(false);
  const typingTimerRef = useRef<number | null>(null);

  // Plant: bounce + falling terracotta leaves
  const [plantBounceKey, setPlantBounceKey] = useState(0);
  const [fallingLeaves, setFallingLeaves] = useState<FallingLeaf[]>([]);
  const leafIdRef = useRef(0);

  // Muted-by-default ambient garden soundscape
  const [isAudioMuted, setIsAudioMuted] = useState(true);
  const [isAmbientTriggered, setIsAmbientTriggered] = useState(false);
  const audioRef = useRef<AmbientNatureAudio | null>(null);

  const isPaused = !isInView || !isTabVisible || prefersReducedMotion;

  useEffect(() => {
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    setPrefersReducedMotion(mqMotion.matches);
    mqMotion.addEventListener('change', onMotionChange);
    return () => mqMotion.removeEventListener('change', onMotionChange);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.05 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisChange = () => setIsTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new AmbientNatureAudio();
    }
    audioRef.current.sync({
      isMuted: isAudioMuted,
      isTriggered: isAmbientTriggered,
      isInView,
      isTabVisible,
      isEvening,
    });
  }, [isAudioMuted, isAmbientTriggered, isInView, isTabVisible, isEvening]);

  useEffect(() => {
    return () => {
      if (teaTimerRef.current) window.clearTimeout(teaTimerRef.current);
      if (penTimerRef.current) window.clearTimeout(penTimerRef.current);
      if (typingTimerRef.current) window.clearInterval(typingTimerRef.current);
      audioRef.current?.dispose();
    };
  }, []);

  const markInteracted = useCallback(() => {
    setHasInteracted(true);
    setIsAmbientTriggered(true);
    if (!isAudioMuted) {
      if (!audioRef.current) audioRef.current = new AmbientNatureAudio();
      audioRef.current.sync({
        isMuted: false,
        isTriggered: true,
        isInView,
        isTabVisible,
        isEvening,
      });
    }
  }, [isAudioMuted, isInView, isTabVisible, isEvening]);

  const handleToggleAudio = useCallback(() => {
    const nextMuted = !isAudioMuted;
    setIsAudioMuted(nextMuted);
    if (!nextMuted) setIsAmbientTriggered(true);
    if (!audioRef.current) audioRef.current = new AmbientNatureAudio();
    audioRef.current.sync({
      isMuted: nextMuted,
      isTriggered: !nextMuted ? true : isAmbientTriggered,
      isInView,
      isTabVisible,
      isEvening,
    });
  }, [isAudioMuted, isAmbientTriggered, isInView, isTabVisible, isEvening]);

  // 1. Lamp: day / evening toggle
  const triggerLamp = useCallback(() => {
    markInteracted();
    setIsEvening((prev) => !prev);
  }, [markInteracted]);

  // 2. Cup: stronger steam
  const triggerTea = useCallback(() => {
    markInteracted();
    setTeaBoosted(true);
    if (teaTimerRef.current) window.clearTimeout(teaTimerRef.current);
    teaTimerRef.current = window.setTimeout(() => {
      setTeaBoosted(false);
    }, 3200);
  }, [markInteracted]);

  // 3. Pen: ink line writes across notebook
  const triggerPen = useCallback(() => {
    markInteracted();
    setPenStrokeKey((prev) => prev + 1);
    setPenLifted(true);
    if (penTimerRef.current) window.clearTimeout(penTimerRef.current);
    penTimerRef.current = window.setTimeout(() => {
      setPenLifted(false);
    }, 1500);
  }, [markInteracted]);

  // 4. Notebook: handwrites "Open to full-time roles"
  const triggerNotebook = useCallback(() => {
    markInteracted();
    if (typingTimerRef.current) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }

    const message = resume.hero.notebookMessage;
    setNotebookTriggered(true);

    if (prefersReducedMotion) {
      setNotebookTypedLen(message.length);
      return;
    }

    setNotebookTypedLen(0);
    let pos = 0;
    typingTimerRef.current = window.setInterval(() => {
      pos += 1;
      setNotebookTypedLen(Math.min(pos, message.length));
      if (pos >= message.length && typingTimerRef.current) {
        window.clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
      }
    }, 45);
  }, [markInteracted, prefersReducedMotion]);

  // 5. Plant: falling leaves
  const triggerPlant = useCallback(() => {
    markInteracted();
    setPlantBounceKey((prev) => prev + 1);
    if (prefersReducedMotion) return;

    const batch: FallingLeaf[] = [
      {
        id: ++leafIdRef.current,
        x: 822,
        y: 238,
        midX: -26,
        endX: 16,
        midRot: -26,
        endRot: 30,
        dur: 2300,
        delay: 0,
        scale: 0.96,
      },
      {
        id: ++leafIdRef.current,
        x: 884,
        y: 204,
        midX: 24,
        endX: -16,
        midRot: 28,
        endRot: -28,
        dur: 2500,
        delay: 140,
        scale: 1.04,
      },
      {
        id: ++leafIdRef.current,
        x: 938,
        y: 266,
        midX: 30,
        endX: 6,
        midRot: 34,
        endRot: -20,
        dur: 2250,
        delay: 260,
        scale: 0.88,
      },
      {
        id: ++leafIdRef.current,
        x: 856,
        y: 286,
        midX: -18,
        endX: -30,
        midRot: -20,
        endRot: 24,
        dur: 2400,
        delay: 360,
        scale: 0.92,
      },
    ];

    setFallingLeaves((prev) => [...prev.slice(-8), ...batch]);
    const ids = new Set(batch.map((l) => l.id));
    window.setTimeout(() => {
      setFallingLeaves((prev) => prev.filter((l) => !ids.has(l.id)));
    }, 3000);
  }, [markInteracted, prefersReducedMotion]);

  // 6. Books: jump to Work with Stories filter
  const triggerBooks = useCallback(() => {
    markInteracted();
    onOpenStories();
  }, [markInteracted, onOpenStories]);

  const handleHotspotKeyDown = (
    event: KeyboardEvent<SVGGElement>,
    action: () => void,
  ) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  };

  // Recruiter snapshot fields honoring showPlaceholders
  const snapshotItems = [
    {
      label: 'Experience',
      value: resolveVisibleText(resume.snapshot.experience, resume.showPlaceholders),
    },
    {
      label: 'Current Role',
      value: resolveVisibleText(resume.snapshot.currentRole, resume.showPlaceholders),
    },
    {
      label: 'Focus',
      value: resolveVisibleText(resume.snapshot.focus, resume.showPlaceholders),
    },
    {
      label: 'Availability',
      value: resolveVisibleText(
        resume.snapshot.availability,
        resume.showPlaceholders,
      ),
    },
  ].filter((item): item is { label: string; value: string } => Boolean(item.value));

  const liftFilter = `url(#${uid}-lift-shadow)`;
  const notebookVisibleText = resume.hero.notebookMessage.slice(
    0,
    notebookTypedLen,
  );

  return (
    <section
      id="top"
      ref={sectionRef}
      className={`border-b border-[rgba(26,38,57,0.1)] py-8 sm:py-12 lg:py-16 ${
        isPaused ? 'hero-paused' : ''
      }`}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Column 1: Recruiter-first pitch (3-second scan, zero delay) */}
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-md border border-[rgba(200,90,50,0.3)] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold tracking-wide text-[#1A2639] sm:text-[13px]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[#C85A32]"
            />
            <span>{resume.statusBadge}</span>
          </div>

          <h1 className="font-display mt-3.5 text-4xl font-semibold tracking-tight text-[#1A2639] sm:text-5xl">
            {resume.name}
          </h1>

          <p className="mt-2 text-base font-semibold text-[#C85A32] sm:text-lg">
            {resume.subtitle}
          </p>

          <p className="mt-3.5 max-w-xl text-[15px] leading-relaxed text-[#4E5B6E] sm:text-base">
            {resume.summary}
          </p>

          {/* Primary Hiring Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onDownloadResume}
              className="inline-flex items-center gap-2 rounded-md bg-[#C85A32] px-4 py-2.5 text-sm font-medium text-[#FFFDF9] shadow-xs transition-colors hover:bg-[#A94622] sm:px-5"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {resume.hero.primaryCta}
            </button>

            <button
              type="button"
              onClick={onContactForHiring}
              className="inline-flex items-center gap-2 rounded-md border border-[rgba(26,38,57,0.22)] bg-[#FFFDF9] px-4 py-2.5 text-sm font-medium text-[#1A2639] transition-colors hover:border-[#C85A32] hover:text-[#C85A32] sm:px-5"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {resume.hero.secondaryCta}
            </button>

            <button
              type="button"
              onClick={onOpenQuickView}
              className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(26,38,57,0.14)] bg-[#FAF6F0] px-3.5 py-2.5 text-sm font-medium text-[#4E5B6E] transition-colors hover:border-[#1A2639] hover:text-[#1A2639]"
            >
              <Clock className="h-4 w-4 text-[#C85A32]" aria-hidden="true" />
              {resume.hero.quickViewCta}
            </button>
          </div>

          {/* 4-field Recruiter Snapshot */}
          {snapshotItems.length > 0 && (
            <dl className="mt-6 grid grid-cols-1 gap-2.5 rounded-lg border border-[rgba(26,38,57,0.12)] bg-[#FFFDF9] p-3.5 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-3 sm:p-4">
              {snapshotItems.map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.11em] text-[#4E5B6E]">
                    {item.label}
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-[#1A2639]">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Column 2: Interactive Living Desk (original 1672x941 SVG coordinate space) */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-[rgba(26,38,57,0.12)] bg-[#FAF6F0] shadow-[0_8px_28px_-18px_rgba(26,38,57,0.28)]">
            <div className="relative aspect-[1122/941] w-full overflow-hidden">
              <svg
                viewBox="550 0 1122 941"
                preserveAspectRatio="xMidYMid slice"
                className="block h-full w-full select-none"
                style={{ touchAction: 'pan-y' }}
                role="img"
                aria-label="Interactive writer's desk with clickable lamp, teacup, fountain pen, notebook, potted plant, and stack of books"
              >
                <defs>
                  <filter
                    id={`${uid}-lift-shadow`}
                    x="-12%"
                    y="-12%"
                    width="124%"
                    height="128%"
                  >
                    <feDropShadow
                      dx="0"
                      dy="8"
                      stdDeviation="8"
                      floodColor="#1A2639"
                      floodOpacity="0.24"
                    />
                  </filter>

                  <radialGradient id={`${uid}-bulb-grad`} cx="50%" cy="50%" r="50%">
                    <stop
                      offset="0%"
                      stopColor="#FFE8B0"
                      stopOpacity={isEvening ? 0.92 : 0.58}
                    />
                    <stop
                      offset="48%"
                      stopColor="#FFC674"
                      stopOpacity={isEvening ? 0.54 : 0.22}
                    />
                    <stop offset="100%" stopColor="#FFC674" stopOpacity="0" />
                  </radialGradient>

                  <linearGradient
                    id={`${uid}-cone-grad`}
                    x1="50%"
                    y1="0%"
                    x2="48%"
                    y2="100%"
                  >
                    <stop
                      offset="0%"
                      stopColor="#FFE1A4"
                      stopOpacity={isEvening ? 0.56 : 0.18}
                    />
                    <stop
                      offset="64%"
                      stopColor="#FFCE82"
                      stopOpacity={isEvening ? 0.24 : 0.06}
                    />
                    <stop offset="100%" stopColor="#FFCE82" stopOpacity="0" />
                  </linearGradient>

                  <filter
                    id={`${uid}-cone-blur`}
                    x="-25%"
                    y="-25%"
                    width="150%"
                    height="150%"
                  >
                    <feGaussianBlur stdDeviation="34" />
                  </filter>

                  <mask id={`${uid}-evening-mask`}>
                    <rect x="0" y="0" width="1672" height="941" fill="white" />
                    <g filter={`url(#${uid}-cone-blur)`}>
                      <circle cx="1140" cy="232" r="108" fill="black" />
                      <polygon
                        points="1032,250 1254,254 1412,835 675,855"
                        fill="black"
                        opacity="0.92"
                      />
                    </g>
                  </mask>

                  {(Object.keys(CLIP_PATHS) as DeskObjectId[]).map((key) => (
                    <clipPath key={key} id={`${uid}-clip-${key}`}>
                      <path d={CLIP_PATHS[key]} />
                    </clipPath>
                  ))}
                </defs>

                {/* Base desk artwork in native 1672x941 coordinates */}
                <image
                  href={IMAGES.heroDesk}
                  x="0"
                  y="0"
                  width="1672"
                  height="941"
                  preserveAspectRatio="none"
                />

                {/* Evening reading light atmosphere */}
                <rect
                  x="0"
                  y="0"
                  width="1672"
                  height="941"
                  fill="#142038"
                  mask={`url(#${uid}-evening-mask)`}
                  opacity={isEvening ? 0.56 : 0}
                  style={{
                    pointerEvents: 'none',
                    transition: 'opacity 480ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                />

                {/* Warm lamp cone */}
                <polygon
                  points="1018,242 1262,250 1396,812 694,832"
                  fill={`url(#${uid}-cone-grad)`}
                  style={{
                    mixBlendMode: 'screen',
                    pointerEvents: 'none',
                    transition: 'opacity 420ms ease',
                  }}
                  opacity={isEvening ? 1 : 0.6}
                />

                {/* Warm bulb glow */}
                <circle
                  cx="1140"
                  cy="228"
                  r={isEvening ? 124 : 90}
                  fill={`url(#${uid}-bulb-grad)`}
                  className="desk-bulb-glow"
                  style={{ mixBlendMode: 'screen', pointerEvents: 'none' }}
                />

                {/* Subtle dust motes in lamp light */}
                <g style={{ pointerEvents: 'none' }} aria-hidden="true">
                  {DUST_MOTES.map((mote, index) => (
                    <circle
                      key={index}
                      cx={mote.cx}
                      cy={mote.cy}
                      r={mote.r}
                      fill="#FFE4A8"
                      className="desk-dust-mote"
                      style={
                        {
                          '--dust-dur': mote.dur,
                          '--dust-delay': mote.delay,
                          '--dust-dx': mote.dx,
                          '--dust-op': isEvening
                            ? Math.min(0.82, mote.op + 0.24)
                            : mote.op,
                        } as CSSProperties
                      }
                    />
                  ))}
                </g>

                {/* 1. BOOKS -> jump to Work with Stories filter */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label="Books — jump to Writing Samples filtered by Stories"
                  className="cursor-pointer focus:outline-none"
                  onMouseEnter={() => setHoveredObj('books')}
                  onMouseLeave={() =>
                    setHoveredObj((c) => (c === 'books' ? null : c))
                  }
                  onClick={triggerBooks}
                  onKeyDown={(e) => handleHotspotKeyDown(e, triggerBooks)}
                >
                  <g
                    className={`desk-obj ${
                      hoveredObj === 'books' ? 'desk-obj-lifted' : ''
                    }`}
                    filter={hoveredObj === 'books' ? liftFilter : undefined}
                  >
                    <image
                      href={IMAGES.heroDesk}
                      x="0"
                      y="0"
                      width="1672"
                      height="941"
                      clipPath={`url(#${uid}-clip-books)`}
                      preserveAspectRatio="none"
                    />
                  </g>
                  <rect
                    x="1515"
                    y="145"
                    width="157"
                    height="370"
                    fill="transparent"
                  />
                </g>

                {/* 2. PLANT -> bounce + falling leaves */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label="Plant jar — tap to release falling leaves"
                  className="cursor-pointer focus:outline-none"
                  onMouseEnter={() => setHoveredObj('plant')}
                  onMouseLeave={() =>
                    setHoveredObj((c) => (c === 'plant' ? null : c))
                  }
                  onClick={triggerPlant}
                  onKeyDown={(e) => handleHotspotKeyDown(e, triggerPlant)}
                >
                  <g
                    key={plantBounceKey}
                    className={`desk-obj ${
                      plantBounceKey > 0 ? 'desk-plant-bounce' : ''
                    } ${hoveredObj === 'plant' ? 'desk-obj-lifted' : ''}`}
                    filter={
                      hoveredObj === 'plant' || plantBounceKey > 0
                        ? liftFilter
                        : undefined
                    }
                  >
                    <image
                      href={IMAGES.heroDesk}
                      x="0"
                      y="0"
                      width="1672"
                      height="941"
                      clipPath={`url(#${uid}-clip-plant)`}
                      preserveAspectRatio="none"
                    />
                  </g>
                  <rect
                    x="742"
                    y="122"
                    width="266"
                    height="366"
                    fill="transparent"
                  />
                </g>

                {/* 3. LAMP -> toggle day / evening */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label={
                    isEvening
                      ? 'Desk lamp — switch to day mode'
                      : 'Desk lamp — switch to evening mode'
                  }
                  aria-pressed={isEvening}
                  className="cursor-pointer focus:outline-none"
                  onMouseEnter={() => setHoveredObj('lamp')}
                  onMouseLeave={() =>
                    setHoveredObj((c) => (c === 'lamp' ? null : c))
                  }
                  onClick={triggerLamp}
                  onKeyDown={(e) => handleHotspotKeyDown(e, triggerLamp)}
                >
                  <g
                    className={`desk-obj ${
                      hoveredObj === 'lamp' ? 'desk-obj-lifted' : ''
                    }`}
                    filter={hoveredObj === 'lamp' ? liftFilter : undefined}
                  >
                    <image
                      href={IMAGES.heroDesk}
                      x="0"
                      y="0"
                      width="1672"
                      height="941"
                      clipPath={`url(#${uid}-clip-lamp)`}
                      preserveAspectRatio="none"
                    />
                  </g>
                  <rect
                    x="983"
                    y="0"
                    width="449"
                    height="480"
                    fill="transparent"
                  />
                </g>

                {/* 4. NOTEBOOK -> handwrites "Open to full-time roles" */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label="Open notebook — tap to handwrite availability note"
                  className="cursor-pointer focus:outline-none"
                  onMouseEnter={() => setHoveredObj('notebook')}
                  onMouseLeave={() =>
                    setHoveredObj((c) => (c === 'notebook' ? null : c))
                  }
                  onClick={triggerNotebook}
                  onKeyDown={(e) => handleHotspotKeyDown(e, triggerNotebook)}
                >
                  <g
                    className={`desk-obj ${
                      hoveredObj === 'notebook' ? 'desk-obj-lifted' : ''
                    }`}
                    filter={hoveredObj === 'notebook' ? liftFilter : undefined}
                  >
                    <image
                      href={IMAGES.heroDesk}
                      x="0"
                      y="0"
                      width="1672"
                      height="941"
                      clipPath={`url(#${uid}-clip-notebook)`}
                      preserveAspectRatio="none"
                    />
                  </g>
                  <rect
                    x="610"
                    y="462"
                    width="792"
                    height="426"
                    fill="transparent"
                  />
                </g>

                {/* Handwritten availability message on left page */}
                {notebookTriggered && (
                  <g
                    transform="rotate(-9.5 852 648)"
                    style={{ pointerEvents: 'none' }}
                    aria-live="polite"
                  >
                    <text
                      x="714"
                      y="642"
                      fill="#1A2639"
                      fillOpacity="0.92"
                      fontFamily="Caveat, cursive"
                      fontSize="36"
                      fontWeight="600"
                    >
                      {notebookVisibleText}
                    </text>
                  </g>
                )}

                {/* Ink line written across right notebook page when pen tapped */}
                {penStrokeKey > 0 && (
                  <g
                    key={penStrokeKey}
                    transform="rotate(-6.5 1165 650)"
                    style={{ pointerEvents: 'none' }}
                    aria-hidden="true"
                  >
                    <path
                      d="M1046 618 C1066 602, 1084 628, 1106 614 C1128 600, 1146 626, 1170 612 C1194 598, 1214 622, 1240 608 C1256 600, 1268 614, 1286 606"
                      fill="none"
                      stroke="#1A2639"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      className="desk-pen-stroke"
                    />
                    <path
                      d="M1060 660 C1084 646, 1108 668, 1134 654 C1158 640, 1184 666, 1212 652 C1232 642, 1252 658, 1272 648"
                      fill="none"
                      stroke="#C85A32"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      className="desk-pen-stroke"
                      style={{ animationDelay: '300ms' }}
                    />
                  </g>
                )}

                {/* 5. TEA CUP -> stronger steam */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label="Teacup — tap for stronger steam"
                  className="cursor-pointer focus:outline-none"
                  onMouseEnter={() => {
                    setHoveredObj('tea');
                    triggerTea();
                  }}
                  onMouseLeave={() =>
                    setHoveredObj((c) => (c === 'tea' ? null : c))
                  }
                  onClick={triggerTea}
                  onKeyDown={(e) => handleHotspotKeyDown(e, triggerTea)}
                >
                  <g
                    className={`desk-obj ${
                      hoveredObj === 'tea' || teaBoosted ? 'desk-obj-lifted' : ''
                    }`}
                    filter={
                      hoveredObj === 'tea' || teaBoosted ? liftFilter : undefined
                    }
                  >
                    <image
                      href={IMAGES.heroDesk}
                      x="0"
                      y="0"
                      width="1672"
                      height="941"
                      clipPath={`url(#${uid}-clip-tea)`}
                      preserveAspectRatio="none"
                    />
                  </g>
                  <rect
                    x="1346"
                    y="416"
                    width="260"
                    height="184"
                    fill="transparent"
                  />
                </g>

                {/* Ambient + boosted teacup steam */}
                <g
                  className={teaBoosted ? 'desk-steam-strong' : ''}
                  style={{ pointerEvents: 'none' }}
                  aria-hidden="true"
                >
                  <path
                    d="M1456 420 C1434 374, 1482 328, 1458 278 C1448 258, 1464 242, 1474 226"
                    fill="none"
                    stroke="#FFF8EB"
                    strokeWidth={teaBoosted ? 8.5 : 5.5}
                    strokeLinecap="round"
                    className="desk-steam-path"
                    style={
                      {
                        '--steam-dur': '6.4s',
                        '--steam-delay': '0s',
                        '--steam-peak': teaBoosted ? 0.78 : 0.42,
                      } as CSSProperties
                    }
                  />
                  <path
                    d="M1484 416 C1508 370, 1462 326, 1488 274 C1498 252, 1482 238, 1472 222"
                    fill="none"
                    stroke="#FFF8EB"
                    strokeWidth={teaBoosted ? 7.5 : 4.5}
                    strokeLinecap="round"
                    className="desk-steam-path"
                    style={
                      {
                        '--steam-dur': '5.8s',
                        '--steam-delay': '1.9s',
                        '--steam-peak': teaBoosted ? 0.72 : 0.36,
                      } as CSSProperties
                    }
                  />
                </g>

                {/* 6. FOUNTAIN PEN -> lifts + writes ink line */}
                <g
                  role="button"
                  tabIndex={0}
                  aria-label="Fountain pen — tap to draw an ink line"
                  className="cursor-pointer focus:outline-none"
                  onMouseEnter={() => {
                    setHoveredObj('pen');
                    triggerPen();
                  }}
                  onMouseLeave={() =>
                    setHoveredObj((c) => (c === 'pen' ? null : c))
                  }
                  onClick={triggerPen}
                  onKeyDown={(e) => handleHotspotKeyDown(e, triggerPen)}
                >
                  <g
                    className={`desk-obj ${
                      hoveredObj === 'pen' || penLifted ? 'desk-obj-lifted' : ''
                    }`}
                    filter={
                      hoveredObj === 'pen' || penLifted ? liftFilter : undefined
                    }
                  >
                    <image
                      href={IMAGES.heroDesk}
                      x="0"
                      y="0"
                      width="1672"
                      height="941"
                      clipPath={`url(#${uid}-clip-pen)`}
                      preserveAspectRatio="none"
                    />
                  </g>
                  <rect
                    x="1348"
                    y="606"
                    width="214"
                    height="216"
                    fill="transparent"
                  />
                </g>

                {/* Falling terracotta leaves */}
                {fallingLeaves.map((leaf) => (
                  <g
                    key={leaf.id}
                    transform={`translate(${leaf.x}, ${leaf.y}) scale(${leaf.scale})`}
                    style={{ pointerEvents: 'none' }}
                    aria-hidden="true"
                  >
                    <g
                      className="desk-falling-leaf"
                      style={
                        {
                          '--leaf-mid-x': `${leaf.midX}px`,
                          '--leaf-end-x': `${leaf.endX}px`,
                          '--leaf-mid-rot': `${leaf.midRot}deg`,
                          '--leaf-end-rot': `${leaf.endRot}deg`,
                          '--leaf-dur': `${leaf.dur}ms`,
                          '--leaf-delay': `${leaf.delay}ms`,
                        } as CSSProperties
                      }
                    >
                      <path
                        d="M0 0 C10 -6, 22 -4, 28 5 C20 14, 8 14, 0 0 Z"
                        fill="#C85A32"
                        stroke="#1A2639"
                        strokeWidth="1.5"
                      />
                    </g>
                  </g>
                ))}
              </svg>
            </div>

            {/* Compact interactive desk bar: Lamp toggle, Garden sound toggle, "Tap the desk" hint */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(26,38,57,0.1)] bg-[#FFFDF9] px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={triggerLamp}
                  aria-pressed={isEvening}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[rgba(26,38,57,0.16)] bg-[#FAF6F0] px-2.5 py-1 text-xs font-medium text-[#1A2639] transition-colors hover:border-[#C85A32] hover:text-[#C85A32]"
                >
                  {isEvening ? (
                    <Sun className="h-3.5 w-3.5 text-[#C85A32]" aria-hidden="true" />
                  ) : (
                    <Moon className="h-3.5 w-3.5 text-[#1A2639]" aria-hidden="true" />
                  )}
                  <span>{isEvening ? 'Evening lamp' : 'Day lamp'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleAudio}
                  aria-pressed={!isAudioMuted}
                  aria-label={
                    isAudioMuted
                      ? 'Unmute soft distant garden ambience'
                      : 'Mute soft distant garden ambience'
                  }
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    !isAudioMuted
                      ? 'border-[rgba(200,90,50,0.42)] bg-[#FAF6F0] text-[#C85A32]'
                      : 'border-[rgba(26,38,57,0.14)] bg-[#FAF6F0] text-[#4E5B6E] hover:border-[#C85A32] hover:text-[#1A2639]'
                  }`}
                >
                  {isAudioMuted ? (
                    <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{isAudioMuted ? 'Ambience off' : 'Ambience on'}</span>
                </button>
              </div>

              {!hasInteracted && (
                <span className="font-note text-lg font-semibold text-[#C85A32]">
                  {resume.hero.deskHint}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
