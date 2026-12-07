import { useEffect, useRef, useState } from 'react';
import type { Pose } from '../data/shalat';

type J = 'head' | 'neck' | 'hip' | 'knee' | 'foot' | 'elbow' | 'hand';
type Skel = Record<J, [number, number]>;

const base: Skel = { head: [110, 44], neck: [110, 70], hip: [110, 128], knee: [111, 162], foot: [112, 194], elbow: [112, 100], hand: [114, 128] };
const duduk: Skel = { head: [98, 94], neck: [96, 120], hip: [90, 178], knee: [124, 190], foot: [82, 194], elbow: [108, 150], hand: [122, 176] };
const POSES: Record<Pose, Skel> = {
  berdiri: base,
  takbir: { ...base, elbow: [130, 88], hand: [124, 52] },
  sedekap: { ...base, elbow: [126, 106], hand: [124, 92] },
  rukuk: { head: [172, 116], neck: [150, 122], hip: [98, 124], knee: [100, 160], foot: [102, 194], elbow: [130, 144], hand: [106, 156] },
  sujud: { head: [164, 180], neck: [142, 176], hip: [92, 168], knee: [118, 190], foot: [78, 194], elbow: [152, 186], hand: [164, 194] },
  duduk,
  salamKanan: duduk,
  salamKiri: duduk,
};

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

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
      const k = ease(Math.min(1, (t - t0) / 700));
      const cur = Object.fromEntries(
        (Object.keys(target) as J[]).map((j) => [j, [start[j][0] + (target[j][0] - start[j][0]) * k, start[j][1] + (target[j][1] - start[j][1]) * k]]),
      ) as Skel;
      from.current = cur;
      setSk(cur);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pose]);
  return sk;
}

function Limb({ pts, w, color }: { pts: [number, number][]; w: number; color: string }) {
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  return (
    <>
      <path d={d} stroke="var(--ink)" strokeWidth={w + 7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

export function PrayerFigure({ pose, size = 260, small = false }: { pose: Pose; size?: number; small?: boolean }) {
  const s = useTween(pose);
  const [hx, hy] = s.head;
  const front = pose === 'salamKanan';
  const away = pose === 'salamKiri';
  return (
    <svg className={`prayer ${small ? 'is-small' : ''}`} width={size} height={size} viewBox="0 0 220 220" role="img" aria-label={`Gerakan ${pose}`}>
      <rect x="40" y="194" width="150" height="12" rx="4" fill="#E9546B" stroke="var(--ink)" strokeWidth="3" />
      <path d="M52 200h126" stroke="#FFD3DC" strokeWidth="2" strokeDasharray="6 5" />
      <Limb pts={[s.hip, s.knee, s.foot]} w={22} color="#3E6FD8" />
      <Limb pts={[s.neck, s.hip]} w={30} color="#FFFFFF" />
      <circle cx={hx} cy={hy} r="17" fill="#F6C9A0" stroke="var(--ink)" strokeWidth="3.5" />
      {/* peci */}
      <path d={`M${hx - 15} ${hy - 6}a15 13 0 0 1 30 0z`} fill="#2B3A55" stroke="var(--ink)" strokeWidth="3" transform={pose === 'sujud' ? `rotate(70 ${hx} ${hy})` : pose === 'rukuk' ? `rotate(60 ${hx} ${hy})` : undefined} />
      {!away && pose !== 'sujud' && (
        front ? (
          <>
            <circle cx={hx - 6} cy={hy + 3} r="2.4" fill="var(--ink)" />
            <circle cx={hx + 6} cy={hy + 3} r="2.4" fill="var(--ink)" />
            <path d={`M${hx - 5} ${hy + 9}q5 4 10 0`} stroke="var(--ink)" strokeWidth="2" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <circle cx={hx + 8} cy={hy + (pose === 'rukuk' ? 6 : 2)} r="2.4" fill="var(--ink)" />
        )
      )}
      <Limb pts={[[s.neck[0], s.neck[1] + 6], s.elbow, s.hand]} w={12} color="#FFFFFF" />
      <circle cx={s.hand[0]} cy={s.hand[1]} r="6" fill="#F6C9A0" stroke="var(--ink)" strokeWidth="3" />
      {(front || away) && !small && (
        <g className="salam-cue">
          <path d={front ? 'M150 60h40m-10-10 10 10-10 10' : 'M70 60H30m10-10-10 10 10 10'} stroke="var(--sun-deep)" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={front ? 170 : 50} y="44" textAnchor="middle" fontFamily="Fredoka" fontSize="16" fill="var(--ink)">{front ? 'kanan' : 'kiri'}</text>
        </g>
      )}
    </svg>
  );
}
