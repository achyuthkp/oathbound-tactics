import { memo, useEffect, useRef, useState } from 'react';
import { CHAPTERS } from '../game/data/chapters';
import { buildFor, lookFor } from '../game/data/characters';
import { CLASSES } from '../game/data/classes';
import type { Unit } from '../game/types';
import { Figure } from './figure';
import { overrideFor } from '../overrides';

const W = 1280;
const H = 720;
const INK = '#3a2a1c';

export const PLACES = {
  caer: { x: 1040, y: 338, name: 'Caer Valen' },
  ashfield: { x: 238, y: 560, name: 'Ashfield' },
  ironvale: { x: 506, y: 452, name: 'Ironvale Bridge' },
  wood: { x: 700, y: 318, name: 'Whispering Wood' },
  highmoor: { x: 868, y: 168, name: 'Highmoor' },
  saltmere: { x: 1100, y: 478, name: 'Saltmere' },
  archive: { x: 1128, y: 572, name: 'The Drowned Archive' },
  deepforge: { x: 992, y: 190, name: 'Deepforge' },
  solenne: { x: 830, y: 596, name: 'Solenne' },
  galewatch: { x: 470, y: 150, name: 'Galewatch' },
  harrow: { x: 400, y: 292, name: 'Harrow Ford' },
  emberhold: { x: 860, y: 430, name: 'Emberhold' },
  ashmark: { x: 975, y: 392, name: 'Ashmark' },
  kingsmile: { x: 1145, y: 296, name: 'The King\'s Mile' },
} as const;
type PlaceId = keyof typeof PLACES;

/** Where each chapter's march starts and ends, and the road between them. One per entry in CHAPTERS, in order. */
export const ROUTES: { from: PlaceId; to: PlaceId; d: string }[] = [
  { from: 'caer', to: 'ashfield', d: 'M1040 338 C 960 420, 820 520, 660 540 S 360 600, 238 560' },
  { from: 'ashfield', to: 'ironvale', d: 'M238 560 C 300 520, 380 500, 440 470 S 490 456, 506 452' },
  { from: 'ironvale', to: 'wood', d: 'M506 452 C 560 430, 600 360, 640 340 S 690 320, 700 318' },
  { from: 'wood', to: 'highmoor', d: 'M700 318 C 740 280, 780 250, 810 220 S 850 180, 868 168' },
  { from: 'highmoor', to: 'caer', d: 'M868 168 C 920 200, 960 230, 990 270 S 1030 320, 1040 338' },
  { from: 'caer', to: 'saltmere', d: 'M1040 338 C 1075 370, 1070 430, 1100 478' },
  { from: 'saltmere', to: 'archive', d: 'M1100 478 C 1080 520, 1100 555, 1128 572' },
  { from: 'saltmere', to: 'deepforge', d: 'M1100 478 C 980 460, 925 380, 945 300 S 980 220, 992 190' },
  { from: 'deepforge', to: 'solenne', d: 'M992 190 C 930 260, 905 380, 885 450 S 850 560, 830 596' },
  { from: 'solenne', to: 'galewatch', d: 'M830 596 C 760 520, 690 430, 640 350 S 520 220, 470 150' },
  { from: 'galewatch', to: 'harrow', d: 'M470 150 C 440 190, 410 240, 400 292' },
  { from: 'harrow', to: 'emberhold', d: 'M400 292 C 480 360, 600 420, 700 425 S 820 430, 860 430' },
  { from: 'emberhold', to: 'ashmark', d: 'M860 430 C 900 425, 940 410, 975 392' },
  { from: 'ashmark', to: 'kingsmile', d: 'M975 392 C 1020 425, 1110 420, 1145 296' },
];

/** Always on the map. The later places appear once the march has reached them. */
const OLD_REALM: PlaceId[] = ['caer', 'ashfield', 'ironvale', 'wood', 'highmoor'];

function Mountain({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-34 0 L0 -46 L34 0 Z" fill="#cdb98e" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M0 -46 L34 0 L10 0 Z" fill="#a8946a" />
      <path d="M0 -46 L-9 -33 L-3 -35 L2 -29 L8 -35 Z" fill="#f6f1e4" stroke={INK} strokeWidth="1" />
      <path d="M-20 -6 l6 -8 M-12 -4 l5 -7 M14 -6 l-4 -6" stroke={INK} strokeWidth=".8" opacity=".5" />
    </g>
  );
}

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -22 L10 -2 L4 -2 L12 10 L-12 10 L-4 -2 L-10 -2 Z" fill="#6f8f5a" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M0 -22 L10 -2 L4 -2 L12 10 L2 10 Z" fill="#587a48" />
      <rect x="-1.5" y="10" width="3" height="5" fill={INK} />
    </g>
  );
}

export const MapArt = memo(function MapArt({ cleared, routeD, routeRef, routes = ROUTES }: { cleared: PlaceId[]; routeD: string; routeRef: React.RefObject<SVGPathElement>; routes?: typeof ROUTES }) {
  const shown = new Set<PlaceId>([...OLD_REALM, ...routes.flatMap(r => [r.from, r.to])]);
  const trees: [number, number, number][] = [];
  for (let i = 0; i < 46; i++) {
    const a = (i * 137.5 * Math.PI) / 180, r = 14 + (i % 9) * 9;
    trees.push([700 + Math.cos(a) * r * 1.5, 318 + Math.sin(a) * r * 0.75 + 8, 0.8 + (i % 3) * 0.12]);
  }
  for (let i = 0; i < 14; i++) trees.push([140 + (i % 7) * 30, 470 + Math.floor(i / 7) * 34 + (i % 2) * 8, 0.85]);
  for (let i = 0; i < 10; i++) trees.push([380 + (i % 5) * 26, 600 + Math.floor(i / 5) * 28, 0.8]);
  const bg = overrideFor('world-map');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="wm-svg" aria-hidden="true">
      <defs>
        <radialGradient id="wm-vig" cx="50%" cy="50%" r="70%">
          <stop offset="60%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#4a3014" stopOpacity=".45" />
        </radialGradient>
        <pattern id="wm-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="8" stroke={INK} strokeWidth="1" opacity=".35" />
        </pattern>
      </defs>
      {bg ? <image href={bg} width={W} height={H} preserveAspectRatio="xMidYMid slice" /> : <>
      <rect width={W} height={H} fill="#e8d9b4" />
      {/* sea */}
      <path d="M1130 0 Q1100 120 1160 220 Q1200 300 1150 400 Q1110 470 1180 560 Q1220 640 1170 720 L1280 720 L1280 0 Z" fill="#a9c3c8" stroke={INK} strokeWidth="2" />
      {[120, 260, 420, 600].map(y => <path key={y} d={`M${1200} ${y} q10 -6 20 0 t20 0`} stroke="#5a7a84" strokeWidth="1.4" fill="none" />)}
      <path d="M0 640 Q120 690 260 720 L0 720 Z" fill="#a9c3c8" stroke={INK} strokeWidth="2" />
      {/* northern empire */}
      <path d="M0 0 L1130 0 Q1120 50 1060 70 Q900 40 760 70 Q560 40 360 70 Q180 50 0 80 Z" fill="url(#wm-hatch)" stroke={INK} strokeWidth="1.6" />
      <text x="560" y="40" className="wm-label empire">The Ashen Empire</text>
      {/* mountains */}
      {Array.from({ length: 16 }).map((_, i) => <Mountain key={i} x={60 + i * 68 + (i % 2) * 18} y={128 + (i % 3) * 12} s={0.9 + (i % 4) * 0.08} />)}
      <Mountain x={820} y={200} s={1.1} /><Mountain x={920} y={196} s={1} /><Mountain x={780} y={160} s={.9} />
      {/* river Ironvale */}
      <path d="M470 120 C 500 220, 460 300, 500 380 S 520 470, 498 540 S 520 650, 540 720" stroke="#7fa3b0" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M470 120 C 500 220, 460 300, 500 380 S 520 470, 498 540 S 520 650, 540 720" stroke={INK} strokeWidth="1" fill="none" opacity=".5" />
      {trees.map(([x, y, s], i) => <Tree key={i} x={x} y={y} s={s} />)}
      {/* roads */}
      {ROUTES.filter((r, i) => i < OLD_REALM.length || routes.includes(r)).map((r, i) => <path key={i} d={r.d} stroke="#9a7a4a" strokeWidth="3" strokeDasharray="8 7" fill="none" opacity=".55" />)}
      </>}
      <path ref={routeRef} d={routeD} stroke="#b8373f" strokeWidth="4" strokeDasharray="10 8" fill="none" className="wm-route" />
      {/* places */}
      {!bg && <>
      <g transform={`translate(${PLACES.ashfield.x} ${PLACES.ashfield.y})`}>
        {[[-18, 4], [2, -6], [18, 6]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}><rect x="-8" y="-6" width="16" height="12" fill="#d8c4a0" stroke={INK} strokeWidth="1.2" /><path d="M-10 -6 L0 -15 L10 -6 Z" fill="#a8463a" stroke={INK} strokeWidth="1.2" /></g>
        ))}
      </g>
      <g transform={`translate(${PLACES.ironvale.x} ${PLACES.ironvale.y})`}>
        <path d="M-26 4 Q0 -14 26 4" stroke={INK} strokeWidth="9" fill="none" /><path d="M-26 4 Q0 -14 26 4" stroke="#c9b48a" strokeWidth="6" fill="none" />
        <path d="M-14 -2 v8 M0 -5 v9 M14 -2 v8" stroke={INK} strokeWidth="1.5" />
      </g>
      <g transform={`translate(${PLACES.highmoor.x} ${PLACES.highmoor.y})`}>
        <rect x="-20" y="-16" width="40" height="22" fill="#c9b99a" stroke={INK} strokeWidth="1.5" />
        <rect x="-26" y="-30" width="12" height="36" fill="#c9b99a" stroke={INK} strokeWidth="1.5" /><rect x="14" y="-30" width="12" height="36" fill="#c9b99a" stroke={INK} strokeWidth="1.5" />
        <path d="M-26 -30 h3 v-4 h3 v4 h3 v-4 h3 v4 M14 -30 h3 v-4 h3 v4 h3 v-4 h3 v4" stroke={INK} fill="none" />
        <path d="M-6 6 v-10 q6 -6 12 0 v10" fill={INK} />
      </g>
      <g transform={`translate(${PLACES.caer.x} ${PLACES.caer.y})`}>
        <path d="M-40 10 L-40 -14 L40 -14 L40 10 Z" fill="#d4c6a6" stroke={INK} strokeWidth="1.6" />
        {[-34, -12, 10, 30].map((x, i) => <g key={i}><rect x={x - 5} y={-34 - (i % 2) * 10} width="10" height={22 + (i % 2) * 10} fill="#e2d6ba" stroke={INK} strokeWidth="1.3" /><path d={`M${x - 6} ${-34 - (i % 2) * 10} L${x} ${-44 - (i % 2) * 10} L${x + 6} ${-34 - (i % 2) * 10} Z`} fill="#3d5a9a" stroke={INK} strokeWidth="1.2" /></g>)}
        <g className="wm-smoke"><circle cx="-8" cy="-58" r="10" fill="#6a6260" opacity=".45" /><circle cx="6" cy="-74" r="14" fill="#6a6260" opacity=".35" /><circle cx="-4" cy="-94" r="18" fill="#6a6260" opacity=".25" /></g>
        <path className="wm-flame" d="M-20 -14 Q-14 -32 -8 -14 Z M14 -14 Q20 -30 26 -14 Z" fill="#e0662a" />
      </g>
      {/* Saltmere: harbour houses and a pier out to a boat */}
      {shown.has('saltmere') && <g transform={`translate(${PLACES.saltmere.x} ${PLACES.saltmere.y})`}>
        <path d="M14 8 H62" stroke={INK} strokeWidth="5" /><path d="M14 8 H62" stroke="#b89a68" strokeWidth="3" />
        <path d="M58 -2 h20 l-4 8 h-12 Z" fill="#8a5a3a" stroke={INK} strokeWidth="1.2" /><path d="M68 -2 v-16 l9 12 Z" fill="#f6f1e4" stroke={INK} strokeWidth="1" />
        {[[-20, 4], [-2, -6], [12, 6]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}><rect x="-8" y="-6" width="16" height="12" fill="#d8c4a0" stroke={INK} strokeWidth="1.2" /><path d="M-10 -6 L0 -15 L10 -6 Z" fill="#3d7a8a" stroke={INK} strokeWidth="1.2" /></g>
        ))}
      </g>}
      {/* The Drowned Archive: a sea cave */}
      {shown.has('archive') && <g transform={`translate(${PLACES.archive.x} ${PLACES.archive.y})`}>
        <path d="M-26 10 Q-28 -16 -6 -22 Q18 -26 26 10 Z" fill="#a8a08c" stroke={INK} strokeWidth="1.5" />
        <path d="M-10 10 v-10 q10 -12 20 0 v10 Z" fill={INK} />
        <path d="M-22 12 q6 -4 12 0 t12 0 t12 0 t10 0" stroke="#5a7a84" strokeWidth="1.6" fill="none" />
      </g>}
      {/* Solenne: the white temple and its gold dome */}
      {shown.has('solenne') && <g transform={`translate(${PLACES.solenne.x} ${PLACES.solenne.y})`}>
        <path d="M-30 10 H30 V4 H-30 Z" fill="#e2d6ba" stroke={INK} strokeWidth="1.4" />
        <rect x="-24" y="-12" width="48" height="16" fill="#f6f1e4" stroke={INK} strokeWidth="1.5" />
        <path d="M-16 4 v-14 M-8 4 v-14 M8 4 v-14 M16 4 v-14" stroke={INK} strokeWidth="1.2" />
        <path d="M-14 -12 Q-14 -32 0 -34 Q14 -32 14 -12 Z" fill="#e2b23c" stroke={INK} strokeWidth="1.5" />
        <path d="M0 -34 v-9" stroke={INK} strokeWidth="1.5" /><circle cy="-45" r="2.5" fill="#e2b23c" stroke={INK} strokeWidth="1" />
        <path d="M-4 4 v-8 q4 -5 8 0 v8 Z" fill={INK} />
      </g>}
      {/* Galewatch: a watchtower on a crag, pennant flying */}
      {shown.has('galewatch') && <g transform={`translate(${PLACES.galewatch.x} ${PLACES.galewatch.y})`}>
        <path d="M-26 10 L-10 -8 L0 -2 L12 -12 L26 10 Z" fill="#a8a08c" stroke={INK} strokeWidth="1.5" />
        <path d="M-7 -4 V-34 H7 V-6 Z" fill="#d8d0bc" stroke={INK} strokeWidth="1.5" />
        <path d="M-10 -34 h20 v-5 h-5 v3 h-5 v-3 h-5 v3 h-5 Z" fill="#d8d0bc" stroke={INK} strokeWidth="1.2" />
        <path d="M0 -39 v-14 l12 4 l-12 4" fill="#3d7fd1" stroke={INK} strokeWidth="1.2" />
        <path d="M-2 -18 h4 v6 h-4 Z" fill={INK} />
      </g>}
      {/* Harrow Ford: tents around a campfire */}
      {shown.has('harrow') && <g transform={`translate(${PLACES.harrow.x} ${PLACES.harrow.y})`}>
        <path d="M-26 8 L-14 -12 L-2 8 Z" fill="#d8c4a0" stroke={INK} strokeWidth="1.4" /><path d="M-14 -12 V8" stroke={INK} strokeWidth="1" />
        <path d="M6 8 L16 -8 L26 8 Z" fill="#c9b48a" stroke={INK} strokeWidth="1.4" /><path d="M16 -8 V8" stroke={INK} strokeWidth="1" />
        <path d="M0 9 q-4 -8 2 -13 q5 6 2 13 Z" fill="#e2843c" stroke={INK} strokeWidth="1" />
      </g>}
      {/* Ashmark: stockade pens under the capital's wall */}
      {shown.has('ashmark') && <g transform={`translate(${PLACES.ashmark.x} ${PLACES.ashmark.y})`}>
        <path d="M-20 8 V-6 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 V8 Z" fill="#4a3a2e" stroke={INK} strokeWidth="1.4" />
        <path d="M-20 0 H20" stroke={INK} strokeWidth="1.2" />
      </g>}
      {/* The King's Mile: a ruined toll-house on the capital road, under the Imperial eagle's banner */}
      {shown.has('kingsmile') && <g transform={`translate(${PLACES.kingsmile.x} ${PLACES.kingsmile.y})`}>
        <path d="M-16 10 V-6 h6 v-5 h5 v5 h8 v6 h7 v-3 h6 V10 Z" fill="#b8a98a" stroke={INK} strokeWidth="1.4" />
        <path d="M-4 10 v-7 q4 -5 8 0 v7 Z" fill={INK} />
        <path d="M-13 -11 v-18 l13 4 l-13 4" fill="#e8e2d0" stroke={INK} strokeWidth="1.2" /><path d="M-10 -25 l5 1.500 l-5 1.500" stroke="#b8943c" strokeWidth="1.6" fill="none" />
      </g>}
      {/* Emberhold: a squat dark keep under an ember banner */}
      {shown.has('emberhold') && <g transform={`translate(${PLACES.emberhold.x} ${PLACES.emberhold.y})`}>
        <path d="M-26 10 V-10 h8 v-5 h6 v5 h8 v-5 h8 v5 h8 v-5 h6 v5 h8 V10 Z" fill="#5a5560" stroke={INK} strokeWidth="1.5" />
        <path d="M-5 10 v-9 q5 -6 10 0 v9 Z" fill={INK} />
        <path d="M0 -15 v-16 l12 4 l-12 4" fill="#c46a2a" stroke={INK} strokeWidth="1.2" />
      </g>}
      {/* Deepforge: a timbered mine mouth */}
      {shown.has('deepforge') && <g transform={`translate(${PLACES.deepforge.x} ${PLACES.deepforge.y})`}>
        <path d="M-28 8 Q-22 -20 0 -24 Q22 -20 28 8 Z" fill="#a8946a" stroke={INK} strokeWidth="1.5" />
        <path d="M-10 8 V-8 H10 V8 Z" fill={INK} />
        <path d="M-12 8 V-10 H12 V8" stroke="#8a5a3a" strokeWidth="3.5" fill="none" /><path d="M-15 -10 H15" stroke="#8a5a3a" strokeWidth="4" />
        <path d="M-4 8 v-6 M4 8 v-6" stroke="#c9b48a" strokeWidth="1.2" />
      </g>}
      </>}
      {(Object.keys(PLACES) as PlaceId[]).filter(id => shown.has(id)).map(id => (
        <g key={id}>
          {cleared.includes(id) && <path d={`M${PLACES[id].x + 18} ${PLACES[id].y - 30} v-24 l14 5 l-14 5`} fill="#3d6fd1" stroke={INK} strokeWidth="1.2" />}
          <text x={PLACES[id].x} y={PLACES[id].y + 36} className="wm-label">{PLACES[id].name}</text>
        </g>
      ))}
      {/* cartouche & compass */}
      {!bg && <>
      <g transform="translate(36 34)">
        <rect width="300" height="68" rx="6" fill="#efe3c4" stroke={INK} strokeWidth="2" />
        <rect x="6" y="6" width="288" height="56" rx="4" fill="none" stroke={INK} strokeWidth=".8" />
        <text x="150" y="32" className="wm-title">The Kingdom of Aldmere</text>
        <text x="150" y="52" className="wm-sub">as it stood in the year of ash</text>
      </g>
      <g transform="translate(110 640)">
        <circle r="34" fill="#efe3c4" stroke={INK} strokeWidth="1.6" />
        <path d="M0 -30 L6 0 L0 30 L-6 0 Z" fill={INK} /><path d="M-30 0 L0 -6 L30 0 L0 6 Z" fill="#8a7a5a" stroke={INK} strokeWidth=".8" />
        <text y="-38" className="wm-compass">N</text>
      </g>
      </>}
      <rect width={W} height={H} fill="url(#wm-vig)" pointerEvents="none" />
    </svg>
  );
});

interface Props {
  chapterIndex: number;
  roster: Unit[];
  /** Campaign flags, so a side chapter that was never opened gets no flag on the map. */
  flags?: string[];
  onDone: () => void;
}

const TRAVEL_MS = 4200;
const GAP = 40;

export function WorldMap({ chapterIndex, roster, flags = [], onDone }: Props) {
  const route = ROUTES[Math.min(chapterIndex, ROUTES.length - 1)];
  const chapter = CHAPTERS[chapterIndex];
  const areaRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const [scale, setScale] = useState(1);
  const [party, setParty] = useState<{ x: number; y: number; facing: 'left' | 'right' }[]>([]);
  const [arrived, setArrived] = useState(false);
  const done = useRef(false);
  const lord = roster.find(u => u.isLord) ?? roster[0];
  // Chapter 1 opens with only Kael and Lyra fleeing the capital.
  const others = chapterIndex === 0 ? roster.filter(u => u.id === 'lyra') : roster.filter(u => u !== lord).slice(0, 3);
  const walkers = [lord, ...others].filter(Boolean) as Unit[];
  // Roads walked so far, this one included. A side chapter that never opened leaves no trace.
  const walked = ROUTES.slice(0, chapterIndex + 1).filter((_, i) => { const need = CHAPTERS[i]?.requires; return i === chapterIndex || !need || flags.includes(need); });
  const cleared = walked.slice(0, -1).map(r => r.to).filter(p => p !== 'caer') as PlaceId[];

  const finish = () => { if (!done.current) { done.current = true; onDone(); } };

  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const fit = () => setScale(Math.min(el.clientWidth / W, el.clientHeight / H));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const path = routeRef.current;
    if (!path) return;
    const L = path.getTotalLength();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf = 0;
    const place = (t: number) => {
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const head = eased * L;
      setParty(walkers.map((_, i) => {
        const d = Math.max(0, head - i * GAP);
        const p = path.getPointAtLength(d);
        const ahead = path.getPointAtLength(Math.min(L, d + 4));
        return { x: p.x, y: p.y, facing: ahead.x < p.x - 0.1 ? 'left' : 'right' };
      }));
    };
    const tick = (now: number) => {
      const t = reduce ? 1 : Math.min(1, (now - start) / TRAVEL_MS);
      place(t);
      if (t < 1) raf = requestAnimationFrame(tick);
      else setArrived(true);
    };
    raf = requestAnimationFrame(tick);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); finish(); } };
    window.addEventListener('keydown', onKey);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const FIG = 62;
  const footY = (158 / 170) * (FIG * 170 / 160);

  return (
    <div className="worldmap">
      <div className="wm-area" ref={areaRef}>
        <div className="wm-frame" style={{ width: W * scale, height: H * scale }}>
          <div className="wm-world" style={{ width: W, height: H, transform: `scale(${scale})` }}>
            <MapArt cleared={cleared} routeD={route.d} routeRef={routeRef} routes={walked} />
            <div className={`wm-dest ${arrived ? 'on' : ''}`} style={{ left: PLACES[route.to].x, top: PLACES[route.to].y }} />
            {party.map((p, i) => {
              const u = walkers[i];
              return (
                <div key={u.id} className="wm-walker" style={{ left: p.x - FIG / 2, top: p.y - footY, zIndex: Math.round(p.y) + (walkers.length - i) }}>
                  <Figure look={lookFor(u)} build={buildFor(u, { dismount: true })} weapon={CLASSES[u.classId].weapons[0]} weaponId={u.weapons[u.equipped]?.defId} pose={arrived ? 'idle' : 'walk'} facing={p.facing} size={FIG} />
                </div>
              );
            })}
            {/* place names again, over the walkers, so the party never hides where it has arrived */}
            <svg viewBox={`0 0 ${W} ${H}`} className="wm-svg" style={{ zIndex: 9999, pointerEvents: 'none' }} aria-hidden="true">
              {[...new Set<PlaceId>([...OLD_REALM, ...walked.flatMap(r => [r.from, r.to])])].map(id => <text key={id} x={PLACES[id].x} y={PLACES[id].y + 36} className="wm-label">{PLACES[id].name}</text>)}
            </svg>
          </div>
        </div>
      </div>
      <footer className="wm-bar">
        <div>
          <span className="wm-from">{PLACES[route.from].name} to {PLACES[route.to].name}</span>
          <strong>{chapter.requires ? 'Side chapter' : `Chapter ${chapter.number}`}: {chapter.title}</strong>
          <span>{chapter.objectiveText}</span>
        </div>
        <button className={arrived ? 'primary' : 'ghost'} onClick={finish}>{arrived ? 'Continue' : 'Skip'}</button>
      </footer>
    </div>
  );
}
