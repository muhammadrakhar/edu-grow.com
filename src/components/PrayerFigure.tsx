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
  subuh: { top: '#3B4C88', bot: '#F8B195', orb: 'dawn' },
  dzuhur: { top: '#63C5FF', bot: '#D9F4FF', orb: 'sun' },
  ashar: { top: '#68B6F3', bot: '#FFE29A', orb: 'sun' },
  maghrib: { top: '#5D3F87', bot: '#FF9472', orb: 'sunset' },
  isya: { top: '#1E254B', bot: '#3E4A89', orb: 'night' },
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

function Capsule({ pts, w, color, stripe }: { pts: [number, number][]; w: number; color: string; stripe?: string }) {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <>
      <path d={d} stroke="#1F2A44" strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {stripe && <path d={d} stroke={stripe} strokeWidth={w * 0.35} strokeDasharray="5 7" fill="none" strokeLinecap="round" />}
    </>
  );
}

/**
 * Illustrated Shalat Scene: Mihrab Arch Window (adapts sky to prayer time!), swaying brass lantern,
 * patterned fringed sajadah, and smooth cartoon child character (Koko & Peci or Pastel Mukena).
 */
export function PrayerFigure({
  pose,
  size = 280,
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
    <svg
      className={`prayer-scene pose-${pose}`}
      width={size}
      height={size}
      viewBox="0 0 260 245"
      role="img"
      aria-label={`Ilustrasi gerakan ${pose}`}
    >
      <defs>
        <linearGradient id={`sky-${timeId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky.top} />
          <stop offset="100%" stopColor={sky.bot} />
        </linearGradient>
      </defs>

      {/* Cozy Mosque Interior Backdrop & Arched Mihrab Window */}
      <rect x="8" y="8" width="244" height="228" rx="28" fill="#F6FBF9" stroke="#1F2A44" strokeWidth="3.2" />
      <path d="M8 188h244v20c0 15-13 28-28 28H36c-15 0-28-13-28-28z" fill="#E3EFEA" />
      <line x1="10" y1="188" x2="250" y2="188" stroke="#1F2A44" strokeWidth="2.8" />

      {/* Mihrab Arch Window showing prayer time sky */}
      <path d="M44 176V86c0-32 22-54 48-62 26 8 48 30 48 62v90z" fill={`url(#sky-${timeId})`} stroke="#1F2A44" strokeWidth="3.2" />
      <path d="M52 176V88c0-27 18-45 40-52 22 7 40 25 40 52v88" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.45" />

      {sky.orb === 'night' || sky.orb === 'dawn' ? (
        <g>
          <path d="M78 56a10 10 0 1 0 9 14 8 8 0 1 1-9-14z" fill="#FFE680" />
          <circle cx="110" cy="60" r="2" fill="#FFF9CC" />
          <circle cx="68" cy="84" r="1.8" fill="#FFF9CC" />
          <circle cx="116" cy="86" r="1.6" fill="#FFF9CC" />
        </g>
      ) : (
        <g>
          <circle cx="92" cy={sky.orb === 'sunset' ? 132 : 66} r="14" fill="#FFE066" opacity="0.92" />
          <path d="M62 96h34a7 7 0 0 0 0-14 10 10 0 0 0-19-3 8 8 0 0 0-15 17z" fill="#FFFFFF" opacity="0.75" />
        </g>
      )}

      {/* Swaying Brass Mosque Lantern */}
      <g className="art-swing" stroke="#1F2A44" strokeWidth="2.4">
        <line x1="202" y1="10" x2="202" y2="40" />
        <path d="M193 40h18l4 20h-26z" fill="#FFD166" />
        <circle cx="202" cy="50" r="5" fill="#FFF8D6" stroke="none" />
        <path d="M195 60h14l-3 6h-8z" fill="#2BB3A3" />
      </g>

      {/* Ornate Sajadah (Prayer Mat) with Mihrab Pattern & Fringes */}
      <g stroke="#1F2A44" strokeWidth="3" strokeLinejoin="round">
        <path d="M40 212l14-16h164l10 16z" fill={outfit === 'mukena' ? '#FF7E9D' : '#2BB3A3'} />
        <path d="M56 209l9-10h136l7 10z" fill={outfit === 'mukena' ? '#FFD6E2' : '#BFF3EC'} strokeWidth="2" />
        <path d="M35 212h6M33 207h6M226 212h7M223 207h7" stroke="#E09B00" strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Character Shadow on Sajadah */}
      <ellipse cx={(s.hip[0] + s.head[0]) / 2} cy="211" rx={pose === 'sujud' ? 52 : 30} ry="4.5" fill="#1F2A44" opacity="0.18" />

      {/* Bare Feet */}
      <ellipse cx={s.foot[0] + 3} cy={s.foot[1]} rx="9" ry="5" fill="#F6C59F" stroke="#1F2A44" strokeWidth="3" />

      {/* Legs / Sarung or Mukena Skirt */}
      {outfit === 'koko' ? (
        <Capsule pts={[s.hip, s.knee, s.foot]} w={23} color="#3B6FD8" stripe="#6A98F0" />
      ) : (
        <Capsule pts={[s.hip, s.knee, s.foot]} w={26} color="#F3E8FF" stripe="#D7C3FF" />
      )}

      {/* Torso / Baju Koko or Mukena Top */}
      <Capsule
        pts={[s.neck, s.hip]}
        w={outfit === 'mukena' ? 35 : 31}
        color={outfit === 'mukena' ? '#FFF5FA' : '#FFFFFF'}
      />

      {/* Head & Hair/Peci/Mukena Hood */}
      <g transform={headTilt ? `rotate(${headTilt} ${hx} ${hy})` : undefined}>
        <circle cx={hx} cy={hy} r="19" fill="#F7C7A3" stroke="#1F2A44" strokeWidth="3.4" />
        {outfit === 'koko' ? (
          <>
            <path d={`M${hx - 18} ${hy - 5}c1-13 10-18 18-18s17 5 18 18z`} fill="#273654" stroke="#1F2A44" strokeWidth="3.2" />
            <path d={`M${hx - 15} ${hy - 7}h30`} stroke="#FFC83D" strokeWidth="2.4" />
          </>
        ) : (
          <>
            <path
              d={`M${hx - 20} ${hy + 6}c-1-18 9-28 20-28s21 10 20 28c-5 7-11 11-20 11s-15-4-20-11z`}
              fill="#FFE3EE"
              stroke="#1F2A44"
              strokeWidth="3.2"
            />
            <circle cx={hx + 3} cy={hy + 1} r="14" fill="#F7C7A3" stroke="#1F2A44" strokeWidth="2.8" />
          </>
        )}

        {/* Facial Expression */}
        {!away && (
          front ? (
            <g>
              <circle cx={hx - 6} cy={hy + 2} r="2.3" fill="#1F2A44" />
              <circle cx={hx + 6} cy={hy + 2} r="2.3" fill="#1F2A44" />
              <ellipse cx={hx - 10} cy={hy + 6} rx="3" ry="1.8" fill="#FF8FAB" opacity="0.65" />
              <ellipse cx={hx + 10} cy={hy + 6} rx="3" ry="1.8" fill="#FF8FAB" opacity="0.65" />
              <path d={`M${hx - 5} ${hy + 8}q5 4 10 0`} stroke="#1F2A44" strokeWidth="2.3" fill="none" strokeLinecap="round" />
            </g>
          ) : (
            <g className="mascot-eyes">
              <circle cx={hx + 8} cy={hy + 1} r="2.5" fill="#1F2A44" />
              <ellipse cx={hx + 11} cy={hy + 6} rx="3.2" ry="2" fill="#FF8FAB" opacity="0.65" />
              <path d={`M${hx + 5} ${hy + 8}q4 3 7 0`} stroke="#1F2A44" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            </g>
          )
        )}
      </g>

      {/* Arm & Hand */}
      <Capsule
        pts={[[s.neck[0], s.neck[1] + 5], s.elbow, s.hand]}
        w={13}
        color={outfit === 'mukena' ? '#FFF5FA' : '#FFFFFF'}
      />
      <circle cx={s.hand[0]} cy={s.hand[1]} r="6.5" fill="#F7C7A3" stroke="#1F2A44" strokeWidth="3" />

      {/* Salam Direction Cue */}
      {(front || away) && (
        <g className="salam-cue">
          <rect x={front ? 156 : 22} y="30" width="82" height="30" rx="15" fill="#FFC83D" stroke="#1F2A44" strokeWidth="2.8" />
          <text x={front ? 197 : 63} y="50" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="14" fill="#1F2A44">
            {front ? 'Toleh Kanan →' : '← Toleh Kiri'}
          </text>
        </g>
      )}
    </svg>
  );
}
