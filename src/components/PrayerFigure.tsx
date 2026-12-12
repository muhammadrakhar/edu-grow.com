import { useEffect, useId, useRef, useState } from 'react';
import type { Pose } from '../data/shalat';

export type Outfit = 'koko' | 'mukena';

type J = 'head' | 'neck' | 'hip' | 'knee' | 'foot' | 'elbow' | 'hand';
type Skel = Record<J, [number, number]>;

// Proportioned for Chibi Muslim child standing/sitting on the golden-green sajadah
const base: Skel = {
  head: [132, 86],
  neck: [132, 114],
  hip: [132, 158],
  knee: [133, 184],
  foot: [134, 206],
  elbow: [134, 136],
  hand: [136, 156],
};

const duduk: Skel = {
  head: [122, 120],
  neck: [120, 148],
  hip: [114, 190],
  knee: [146, 202],
  foot: [100, 204],
  elbow: [132, 172],
  hand: [148, 176],
};

const POSES: Record<Pose, Skel> = {
  berdiri: base,
  takbir: { ...base, elbow: [154, 122], hand: [152, 88] },
  sedekap: { ...base, elbow: [148, 140], hand: [146, 128] },
  rukuk: {
    head: [184, 138],
    neck: [160, 144],
    hip: [112, 148],
    knee: [114, 180],
    foot: [116, 206],
    elbow: [142, 164],
    hand: [120, 176],
  },
  sujud: {
    head: [178, 194],
    neck: [154, 188],
    hip: [108, 174],
    knee: [136, 202],
    foot: [96, 204],
    elbow: [162, 198],
    hand: [180, 204],
  },
  duduk,
  salamKanan: duduk,
  salamKiri: duduk,
};

const SKY_BY_TIME: Record<string, { bg: string; orb: 'dawn' | 'sun' | 'sunset' | 'night' }> = {
  subuh: { bg: '#3B4C88', orb: 'dawn' },
  dzuhur: { bg: '#6CC7FF', orb: 'sun' },
  ashar: { bg: '#78B9F2', orb: 'sun' },
  maghrib: { bg: '#5B3E85', orb: 'sunset' },
  isya: { bg: '#18243E', orb: 'night' },
};

const easeBack = (t: number) => {
  const c1 = 1.12;
  const c3 = c1 + 1;
  return t < 1 ? 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2) : 1;
};

function useTween(pose: Pose) {
  const [sk, setSk] = useState<Skel>(POSES[pose]);
  const from = useRef<Skel>(POSES[pose]);
  useEffect(() => {
    const target = POSES[pose];
    const start = from.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = target;
      setSk(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const raw = Math.min(1, (t - t0) / 650);
      const k = easeBack(raw);
      const cur = Object.fromEntries(
        (Object.keys(target) as J[]).map((j) => [
          j,
          [start[j][0] + (target[j][0] - start[j][0]) * k, start[j][1] + (target[j][1] - start[j][1]) * k],
        ]),
      ) as Skel;
      from.current = cur;
      setSk(cur);
      if (raw < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pose]);
  return sk;
}

function ChibiLimb({ pts, w, color, trim }: { pts: [number, number][]; w: number; color: string; trim?: string }) {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  return (
    <>
      <path d={d} stroke="rgba(45,35,66,0.14)" strokeWidth={w + 2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {trim && <circle cx={last[0]} cy={last[1]} r={w * 0.48} fill={trim} />}
    </>
  );
}

/**
 * Cozy Home Mushola Scene + Adorable Chibi Muslim Child Animation
 * (Curtained sky window, Islamic calligraphy frame, hanging lantern, bookshelf, potted plants, wood floor, green-gold sajadah)
 */
export function PrayerFigure({
  pose,
  size = 285,
  outfit = 'koko',
  timeId = 'subuh',
}: {
  pose: Pose;
  size?: number;
  outfit?: Outfit;
  timeId?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const s = useTween(pose);
  const [hx, hy] = s.head;
  const front = pose === 'salamKanan';
  const away = pose === 'salamKiri';
  const sky = SKY_BY_TIME[timeId] ?? SKY_BY_TIME.isya;
  const headTilt = pose === 'sujud' ? 74 : pose === 'rukuk' ? 58 : 0;

  return (
    <svg
      className={`prayer-scene pose-${pose}`}
      width={size}
      height={size * 0.92}
      viewBox="0 0 280 256"
      role="img"
      aria-label={`Ilustrasi gerakan ${pose}`}
    >
      <defs>
        <clipPath id={`room-clip-${uid}`}>
          <rect x="4" y="4" width="272" height="248" rx="24" />
        </clipPath>
        <radialGradient id={`chibi-blush-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF7588" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#FF7588" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`wall-grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B8DCFA" />
          <stop offset="100%" stopColor="#DDF0FD" />
        </linearGradient>
        <linearGradient id={`light-beam-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDE7" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#FFFDE7" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`floor-grad-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E3A563" />
          <stop offset="100%" stopColor="#C98541" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#room-clip-${uid})`}>
        {/* Upper Soft Sky-Blue Bedroom/Mushola Wall + Warm Window Sunbeam/Moonbeam */}
        <rect x="0" y="0" width="280" height="128" fill={`url(#wall-grad-${uid})`} />
        <polygon points="38,14 96,14 214,186 84,186" fill={`url(#light-beam-${uid})`} />

        {/* Cute Round Mushola Wall Clock */}
        <g transform="translate(148 34)">
          <circle cx="0" cy="0" r="13" fill="#FFFDF8" stroke="#E5B96E" strokeWidth="2.4" />
          <line x1="0" y1="0" x2="0" y2="-7" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="0" y1="0" x2="5" y2="2" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="0" cy="0" r="1.5" fill="#0F766E" />
        </g>

        {/* Hanging Golden Mushola Fanous Lantern (Top Right) */}
        <g className="art-swing" transform="translate(248 4)">
          <line x1="0" y1="0" x2="0" y2="14" stroke="#D97706" strokeWidth="1.5" />
          <path d="M-6 18c0-3.5 2.6-6 6-6s6 2.5 6 6z" fill="#F59E0B" />
          <rect x="-7" y="18" width="14" height="16" rx="3.5" fill="#FEF08A" stroke="#D97706" strokeWidth="1.4" />
          <circle cx="0" cy="26" r="3" fill="#FFFFFF" />
          <rect x="-5" y="34" width="10" height="3" rx="1.2" fill="#B45309" />
        </g>

        {/* Framed Islamic Mosque & Calligraphy Wall Medallion */}
        <g transform="translate(184 22)">
          <rect x="0" y="0" width="42" height="50" rx="8" fill="#FFFDF8" stroke="#E5B96E" strokeWidth="2.5" />
          <path d="M7 42V25c0-8 6-14 14-16 8 2 14 8 14 16v17z" fill="#ECFDF5" />
          <path d="M12 28c0-6 4-10 9-12 5 2 9 6 9 12z" fill="#34D399" opacity="0.65" />
          <text x="21" y="37" textAnchor="middle" fontFamily="Scheherazade New" fontWeight="700" fontSize="13" fill="#0F766E">
            اللّٰه
          </text>
        </g>

        {/* Lower Wainscoting Paneling Wall (matching Reference Image 2!) */}
        <rect x="0" y="128" width="280" height="58" fill="#EAE3F2" />
        <line x1="0" y1="128" x2="280" y2="128" stroke="#D8CFE5" strokeWidth="3" />
        {[24, 52, 80, 108, 136, 164, 192, 220, 248].map((x) => (
          <line key={x} x1={x} y1="130" x2={x} y2="186" stroke="#DDD4EA" strokeWidth="1.5" />
        ))}

        {/* 4-Pane Window with Sky, Moon/Sun, Rod & Purple Draped Curtains */}
        <g transform="translate(24 10)">
          <rect x="-4" y="-2" width="94" height="3.5" rx="1.7" fill="#A46B3E" />
          <rect x="15" y="4" width="56" height="78" rx="3" fill="#FFF5EA" />
          <rect x="19" y="8" width="48" height="70" fill={sky.bg} />
          {/* Sky Orb inside Window */}
          {sky.orb === 'night' || sky.orb === 'dawn' ? (
            <g>
              <circle cx="31" cy="24" r="9" fill="#FFB800" />
              <circle cx="55" cy="20" r="1.4" fill="#FFFFFF" />
              <circle cx="57" cy="54" r="1.4" fill="#FFFFFF" />
              <circle cx="34" cy="60" r="1.3" fill="#FFFFFF" />
            </g>
          ) : (
            <g>
              <circle cx="49" cy={sky.orb === 'sunset' ? 58 : 24} r="10" fill="#FFD43B" />
              <rect x="23" y="34" width="22" height="7" rx="3.5" fill="#FFFFFF" opacity="0.85" />
            </g>
          )}
          {/* Window Mullion Crossbars */}
          <rect x="41" y="8" width="4" height="70" fill="#FFF5EA" />
          <rect x="19" y="41" width="48" height="4" fill="#FFF5EA" />
          {/* Purple Draped Curtains Left & Right with Golden Tie-backs */}
          <rect x="1" y="1" width="20" height="87" rx="3" fill="#8B5F9E" />
          <path d="M6 4v80M13 4v80" stroke="#734886" strokeWidth="2" opacity="0.55" />
          <rect x="0" y="54" width="21" height="3.5" rx="1.7" fill="#FACC15" />
          <rect x="65" y="1" width="20" height="87" rx="3" fill="#8B5F9E" />
          <path d="M71 4v80M78 4v80" stroke="#734886" strokeWidth="2" opacity="0.55" />
          <rect x="65" y="54" width="21" height="3.5" rx="1.7" fill="#FACC15" />
        </g>

        {/* Mini Wall Bookshelf with Islamic Books & Small Plants */}
        <g transform="translate(174 88)">
          <rect x="6" y="10" width="4" height="14" rx="1" fill="#F9A8D4" />
          <rect x="11" y="8" width="4" height="16" rx="1" fill="#93C5FD" />
          <rect x="16" y="11" width="5" height="13" rx="1" fill="#86EFAC" />
          <rect x="22" y="15" width="11" height="3" rx="1" fill="#A78BFA" />
          <rect x="22" y="19" width="11" height="4" rx="1" fill="#FCA5A5" />
          <rect x="42" y="16" width="8" height="8" rx="1.5" fill="#FBBF24" />
          <circle cx="46" cy="13" r="5" fill="#34D399" />
          <rect x="58" y="17" width="8" height="7" rx="1.5" fill="#38BDF8" />
          <path d="M62 17c-4-4-4-9 0-11 4 2 4 7 0 11z" fill="#22C55E" />
          <rect x="0" y="24" width="74" height="3.8" rx="1.9" fill="#D99B66" />
        </g>

        {/* Warm Wooden Tiled Floor with Perspective Lines */}
        <rect x="0" y="186" width="280" height="70" fill={`url(#floor-grad-${uid})`} />
        <line x1="0" y1="186" x2="280" y2="186" stroke="#C68443" strokeWidth="2" />
        <line x1="0" y1="216" x2="280" y2="216" stroke="#F4C992" strokeOpacity="0.45" strokeWidth="1" />
        <path d="M45 186L10 256M105 186L85 256M175 186l20 70M235 186l35 70" stroke="#EEC08B" strokeWidth="1.2" opacity="0.68" />

        {/* Potted Leafy Indoor Plants Left & Right */}
        <g transform="translate(22 140)">
          <path d="M12 40C2 28 2 14 9 6c6 8 7 20 5 34z" fill="#7CB342" />
          <path d="M14 40c-2-16 5-29 14-34 2 10-4 23-12 34z" fill="#8BC34A" />
          <path d="M15 40c6-10 15-14 22-11-4 7-12 11-20 12z" fill="#689F38" />
          <path d="M6 38h16l-2 16H8z" fill="#8D5524" />
          <rect x="5" y="36" width="18" height="4" rx="2" fill="#A66832" />
        </g>
        <g transform="translate(230 140)">
          <path d="M12 40C2 28 2 14 9 6c6 8 7 20 5 34z" fill="#7CB342" />
          <path d="M14 40c-2-16 5-29 14-34 2 10-4 23-12 34z" fill="#8BC34A" />
          <path d="M11 40C3 30-4 26-10 29c4 7 12 11 20 12z" fill="#689F38" />
          <path d="M6 38h16l-2 16H8z" fill="#8D5524" />
          <rect x="5" y="36" width="18" height="4" rx="2" fill="#A66832" />
        </g>

        {/* Green & Golden-Mihrab Patterned Sajadah (Prayer Mat — Reference Image 2!) */}
        <g>
          <polygon points="80,194 200,194 226,235 54,235" fill="#558B1E" />
          <polygon points="90,197 190,197 210,230 70,230" fill="#F7BA34" />
          <polygon points="95,200 185,200 202,227 78,227" fill="none" stroke="#4D8018" strokeWidth="1.2" opacity="0.55" />
          {/* Mihrab Dome Cutout inside Sajadah */}
          <path d="M168 203c12 3 18 7 22 10.5-4 3.5-10 7.5-22 10.5H98v-21z" fill="#FFE48F" opacity="0.65" />
          {/* Golden Sajadah Fringes */}
          <path d="M76 195l-5 2M71 202l-5 2M66 210l-5 2M61 218l-6 2M56 227l-6 2" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" />
          <path d="M204 195l5 2M210 203l5 2M216 212l5 2M221 221l6 2M225 230l6 2" stroke="#EAB308" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Soft Character Shadow on Sajadah */}
        <ellipse
          cx={(s.hip[0] + s.head[0]) / 2}
          cy="211"
          rx={pose === 'sujud' ? 48 : 28}
          ry="5"
          fill="#3E6314"
          opacity="0.24"
        />

        {/* Bare Feet */}
        <ellipse cx={s.foot[0] + 2} cy={s.foot[1]} rx="8.5" ry="4.8" fill="#F5B895" />

        {/* Legs / Trousers or Mukena Skirt */}
        {outfit === 'koko' ? (
          <ChibiLimb pts={[s.hip, s.knee, s.foot]} w={22} color="#684894" />
        ) : (
          <ChibiLimb pts={[s.hip, s.knee, s.foot]} w={26} color="#FFF7FB" />
        )}

        {/* Chibi Torso — Crisp White Baju Koko with Purple Collar Trim OR Flowing Mukena */}
        <ChibiLimb pts={[s.neck, s.hip]} w={outfit === 'mukena' ? 35 : 30} color="#FFFFFF" />
        {outfit === 'koko' && <circle cx={s.neck[0] + 3} cy={s.neck[1] + 5} r="7" fill="#7452A2" opacity="0.85" />}

        {/* Adorable Large Chibi Head + Embroidered Kopiah / Mukena */}
        <g transform={headTilt ? `rotate(${headTilt} ${hx} ${hy})` : undefined}>
          <circle cx={hx} cy={hy} r="23" fill="#FAD2B6" />

          {outfit === 'koko' ? (
            <>
              <path
                d={`M${hx - 22} ${hy - 4}c1-13 10-20 22-20s21 7 22 20c-4-4-8-3-11 0-4-4-9-4-12 0-4-4-8-4-11 0-3-3-7-3-10 0z`}
                fill="#3A271D"
              />
              <path
                d={`M${hx - 22} ${hy - 9}c2-14 11-21 22-21s20 7 22 21c-8-3-15-4-22-4s-14 1-22 4z`}
                fill="#FFFFFF"
              />
              <path d={`M${hx - 20} ${hy - 11}q22-5 40 0`} fill="none" stroke="#7653A6" strokeWidth="2.8" />
              <path
                d={`M${hx - 18} ${hy - 14}l3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3`}
                fill="none"
                stroke="#7653A6"
                strokeWidth="1.4"
              />
            </>
          ) : (
            <>
              <path
                d={`M${hx - 24} ${hy + 7}c-1-21 10-33 24-33s25 12 24 33c-6 8-13 12-24 12s-18-4-24-12z`}
                fill="#FFFFFF"
              />
              <path
                d={`M${hx - 21} ${hy + 12}q21 8 42 0`}
                fill="none"
                stroke="#F48FB1"
                strokeWidth="2.2"
                strokeDasharray="3 3"
              />
              <circle cx={hx + 3} cy={hy + 1} r="16.5" fill="#FAD2B6" />
              <path d={`M${hx - 11} ${hy - 8}q14-6 28 0`} fill="none" stroke="#F8BBD0" strokeWidth="2.5" />
            </>
          )}

          {/* Expressive Chibi Eyes & Rosy Blush Cheeks */}
          {!away &&
            (front ? (
              <g>
                <circle cx={hx - 7} cy={hy + 2} r="2.9" fill="#2A1E1A" />
                <circle cx={hx + 7} cy={hy + 2} r="2.9" fill="#2A1E1A" />
                <circle cx={hx - 6.1} cy={hy + 0.9} r="1.1" fill="#FFFFFF" />
                <circle cx={hx + 7.9} cy={hy + 0.9} r="1.1" fill="#FFFFFF" />
                <circle cx={hx - 12} cy={hy + 7} r="5.8" fill={`url(#chibi-blush-${uid})`} />
                <circle cx={hx + 12} cy={hy + 7} r="5.8" fill={`url(#chibi-blush-${uid})`} />
                <path d={`M${hx - 5} ${hy + 9}q5 4 10 0`} stroke="#5A3327" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              </g>
            ) : pose === 'duduk' || pose === 'sujud' || pose === 'rukuk' ? (
              <g>
                <path d={`M${hx + 3} ${hy + 2}q4.5 3.5 9 0`} stroke="#2A1E1A" strokeWidth="2.3" fill="none" strokeLinecap="round" />
                <circle cx={hx + 9} cy={hy + 8} r="6.2" fill={`url(#chibi-blush-${uid})`} />
                <ellipse cx={hx + 10} cy={hy + 11} rx="2.3" ry="2.8" fill="#A6343E" />
              </g>
            ) : (
              <g className="mascot-eyes">
                <ellipse cx={hx + 9} cy={hy + 2} rx="2.9" ry="3.4" fill="#2A1E1A" />
                <circle cx={hx + 9.9} cy={hy + 0.7} r="1.2" fill="#FFFFFF" />
                <circle cx={hx + 12} cy={hy + 8} r="5.8" fill={`url(#chibi-blush-${uid})`} />
                <path d={`M${hx + 6} ${hy + 9}q4 3.5 7.5 0`} stroke="#5A3327" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              </g>
            ))}
        </g>

        {/* Chibi Sleeve with Cuff Trim & Cute Hand */}
        <ChibiLimb
          pts={[[s.neck[0], s.neck[1] + 5], s.elbow, s.hand]}
          w={13}
          color="#FFFFFF"
          trim={outfit === 'koko' ? '#7452A2' : '#F8BBD0'}
        />
        <circle cx={s.hand[0]} cy={s.hand[1]} r="6.2" fill="#FAD2B6" />

        {/* Salam Direction Floating Pill */}
        {(front || away) && (
          <g className="salam-cue">
            <rect x={front ? 172 : 18} y="18" width="90" height="28" rx="14" fill="#FFD147" />
            <text x={front ? 217 : 63} y="36" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="13" fill="#23324A">
              {front ? 'Salam Kanan →' : '← Salam Kiri'}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
}
