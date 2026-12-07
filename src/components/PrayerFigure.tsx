import { useEffect, useRef, useState } from 'react';
import type { Pose } from '../data/shalat';

export type Outfit = 'koko' | 'mukena';

type J = 'head' | 'neck' | 'hip' | 'knee' | 'foot' | 'elbow' | 'hand';
type Skel = Record<J, [number, number]>;

const base: Skel = { head: [122, 62], neck: [122, 90], hip: [122, 148], knee: [123, 180], foot: [124, 210], elbow: [124, 118], hand: [126, 146] };
const duduk: Skel = { head: [108, 108], neck: [106, 136], hip: [98, 192], knee: [136, 204], foot: [86, 210], elbow: [120, 166], hand: [136, 190] };

const POSES: Record<Pose, Skel> = {
  berdiri: base,
  takbir: { ...base, elbow: [144, 104], hand: [138, 66] },
  sedekap: { ...base, elbow: [140, 124], hand: [138, 108] },
  rukuk: { head: [184, 130], neck: [160, 136], hip: [104, 138], knee: [106, 176], foot: [108, 210], elbow: [140, 158], hand: [114, 170] },
  sujud: { head: [176, 195], neck: [152, 190], hip: [98, 178], knee: [128, 204], foot: [84, 210], elbow: [162, 200], hand: [178, 209] },
  duduk,
  salamKanan: duduk,
  salamKiri: duduk,
};

const SKY_BY_TIME: Record<string, { top: string; bot: string; orb: 'dawn' | 'sun' | 'sunset' | 'night' }> = {
  subuh: { top: '#4C64A8', bot: '#FFBE9F', orb: 'dawn' },
  dzuhur: { top: '#6FD0FF', bot: '#E4F7FF', orb: 'sun' },
  ashar: { top: '#78C2FA', bot: '#FFE6A3', orb: 'sun' },
  maghrib: { top: '#6D4C9E', bot: '#FF9E7D', orb: 'sunset' },
  isya: { top: '#242D5C', bot: '#46549C', orb: 'night' },
};

const easeBack = (t: number) => {
  const c1 = 1.15;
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
      const raw = Math.min(1, (t - t0) / 680);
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

function SoftCapsule({ pts, w, color, shade }: { pts: [number, number][]; w: number; color: string; shade: string }) {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <>
      <path d={d} stroke={shade} strokeWidth={w + 3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** Clean modern lineless Shalat character & mihrab scene */
export function PrayerFigure({
  pose,
  size = 270,
  outfit = 'koko',
  timeId = 'subuh',
}: {
  pose: Pose;
  size?: number;
  outfit?: Outfit;
  timeId?: string;
}) {
  const s = useTween(pose);
  const [hx, hy] = s.head;
  const front = pose === 'salamKanan';
  const away = pose === 'salamKiri';
  const sky = SKY_BY_TIME[timeId] ?? SKY_BY_TIME.subuh;
  const headTilt = pose === 'sujud' ? 74 : pose === 'rukuk' ? 62 : 0;

  return (
    <svg className={`prayer-scene pose-${pose}`} width={size} height={size} viewBox="0 0 260 245" role="img" aria-label={`Ilustrasi gerakan ${pose}`}>
      <defs>
        <linearGradient id={`sky-${timeId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky.top} />
          <stop offset="100%" stopColor={sky.bot} />
        </linearGradient>
      </defs>

      {/* Soft rounded room backdrop */}
      <rect x="6" y="6" width="248" height="232" rx="28" fill="#F4FAF8" />
      <path d="M6 188h248v22c0 15-13 28-28 28H34c-15 0-28-13-28-28z" fill="#E1F0EB" />

      {/* Lineless Mihrab Arch Window */}
      <path d="M44 188V86c0-32 22-54 48-62 26 8 48 30 48 62v102z" fill={`url(#sky-${timeId})`} />
      <path d="M51 188V88c0-27 18-45 41-52 23 7 41 25 41 52v100" fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.4" />

      {sky.orb === 'night' || sky.orb === 'dawn' ? (
        <g>
          <path d="M78 56a10 10 0 1 0 9 14 8 8 0 1 1-9-14z" fill="#FFE680" />
          <circle cx="110" cy="60" r="2" fill="#FFF9CC" />
          <circle cx="68" cy="84" r="1.8" fill="#FFF9CC" />
          <circle cx="116" cy="86" r="1.6" fill="#FFF9CC" />
        </g>
      ) : (
        <g>
          <circle cx="92" cy={sky.orb === 'sunset' ? 132 : 66} r="14" fill="#FFE066" opacity="0.95" />
          <path d="M62 96h34a7 7 0 0 0 0-14 10 10 0 0 0-19-3 8 8 0 0 0-15 17z" fill="#FFFFFF" opacity="0.82" />
        </g>
      )}

      {/* Swaying Golden Lantern */}
      <g className="art-swing">
        <rect x="201" y="6" width="2" height="32" fill="#D4A340" />
        <path d="M193 38h18l4 20h-26z" fill="#FFD15C" />
        <circle cx="202" cy="48" r="5" fill="#FFF9DC" />
        <path d="M195 58h14l-3 6h-8z" fill="#25B5A5" />
      </g>

      {/* Soft Sajadah Mat */}
      <path d="M38 214l15-16h166l9 16z" fill={outfit === 'mukena' ? '#FF7E9D' : '#26B8A7'} />
      <path d="M54 211l9-10h138l6 10z" fill={outfit === 'mukena' ? '#FFD6E2' : '#BFF5EE'} />

      <ellipse cx={(s.hip[0] + s.head[0]) / 2} cy="212" rx={pose === 'sujud' ? 52 : 28} ry="4" fill="#17403B" opacity="0.14" />

      {/* Feet */}
      <ellipse cx={s.foot[0] + 3} cy={s.foot[1]} rx="8.5" ry="4.8" fill="#F2B890" />

      {/* Legs / Sarung or Mukena */}
      {outfit === 'koko' ? (
        <SoftCapsule pts={[s.hip, s.knee, s.foot]} w={23} color="#3A82F6" shade="#2563EB" />
      ) : (
        <SoftCapsule pts={[s.hip, s.knee, s.foot]} w={26} color="#EFE5FF" shade="#D5C2FA" />
      )}

      {/* Torso */}
      <SoftCapsule
        pts={[s.neck, s.hip]}
        w={outfit === 'mukena' ? 35 : 31}
        color="#FFFFFF"
        shade={outfit === 'mukena' ? '#F3D6E6' : '#D5E2F0'}
      />

      {/* Head & Peci / Mukena */}
      <g transform={headTilt ? `rotate(${headTilt} ${hx} ${hy})` : undefined}>
        <circle cx={hx} cy={hy} r="19" fill="#F6C5A0" />
        {outfit === 'koko' ? (
          <>
            <path d={`M${hx - 18} ${hy - 5}c1-13 10-18 18-18s17 5 18 18z`} fill="#2C3E5E" />
            <rect x={hx - 16} y={hy - 8} width="32" height="3" rx="1.5" fill="#FFD15C" />
          </>
        ) : (
          <>
            <path d={`M${hx - 20} ${hy + 6}c-1-18 9-28 20-28s21 10 20 28c-5 7-11 11-20 11s-15-4-20-11z`} fill="#FFDCEB" />
            <circle cx={hx + 3} cy={hy + 1} r="14" fill="#F6C5A0" />
          </>
        )}

        {!away &&
          (front ? (
            <g>
              <circle cx={hx - 6} cy={hy + 2} r="2.3" fill="#23324A" />
              <circle cx={hx + 6} cy={hy + 2} r="2.3" fill="#23324A" />
              <path d={`M${hx - 4.5} ${hy + 8}q4.5 3.5 9 0`} stroke="#23324A" strokeWidth="2.1" fill="none" strokeLinecap="round" />
            </g>
          ) : (
            <g className="mascot-eyes">
              <circle cx={hx + 8} cy={hy + 1} r="2.4" fill="#23324A" />
              <path d={`M${hx + 5} ${hy + 8}q3.5 3 6.5 0`} stroke="#23324A" strokeWidth="2.1" fill="none" strokeLinecap="round" />
            </g>
          ))}
      </g>

      {/* Arm & Hand */}
      <SoftCapsule
        pts={[[s.neck[0], s.neck[1] + 5], s.elbow, s.hand]}
        w={13}
        color="#FFFFFF"
        shade="#D5E2F0"
      />
      <circle cx={s.hand[0]} cy={s.hand[1]} r="6.2" fill="#F6C5A0" />

      {(front || away) && (
        <g className="salam-cue">
          <rect x={front ? 156 : 22} y="28" width="84" height="28" rx="14" fill="#FFD147" />
          <text x={front ? 198 : 64} y="46" textAnchor="middle" fontFamily="Fredoka" fontWeight="600" fontSize="13.5" fill="#23324A">
            {front ? 'Toleh Kanan →' : '← Toleh Kiri'}
          </text>
        </g>
      )}
    </svg>
  );
}
