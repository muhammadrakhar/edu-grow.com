/** Kak Tunas — the sprout mascot. Mood changes the face; `talking` animates the mouth. */
export type Mood = 'happy' | 'think' | 'cheer' | 'calm';

export function Mascot({ mood = 'happy', talking = false, size = 140, className = '' }: { mood?: Mood; talking?: boolean; size?: number; className?: string }) {
  const eyes =
    mood === 'cheer' ? (
      <>
        <path d="M44 74q6-7 12 0M74 74q6-7 12 0" />
      </>
    ) : mood === 'calm' ? (
      <>
        <path d="M44 76q6 4 12 0M74 76q6 4 12 0" />
      </>
    ) : (
      <>
        <circle cx="50" cy={mood === 'think' ? 72 : 75} r="5.5" fill="var(--ink)" stroke="none" />
        <circle cx="80" cy={mood === 'think' ? 72 : 75} r="5.5" fill="var(--ink)" stroke="none" />
        <circle cx="52" cy={mood === 'think' ? 70 : 73} r="1.8" fill="#fff" stroke="none" />
        <circle cx="82" cy={mood === 'think' ? 70 : 73} r="1.8" fill="#fff" stroke="none" />
      </>
    );
  return (
    <svg className={`mascot ${talking ? 'is-talking' : ''} mood-${mood} ${className}`} width={size} height={size * 1.08} viewBox="0 0 130 140" role="img" aria-label="Kak Tunas">
      <g stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <g className="mascot-leaves">
          <path d="M65 40C48 40 34 28 32 10c18 0 31 12 33 30z" fill="#2DB36B" />
          <path d="M65 40c2-20 16-32 34-32-1 19-15 32-34 32z" fill="#5FD38D" />
          <path d="M65 40v10" />
        </g>
        <path d="M18 88c0-26 21-40 47-40s47 14 47 40-20 44-47 44-47-18-47-44z" fill="#FFC83D" />
        <ellipse cx="38" cy="92" rx="7" ry="4.5" fill="#FF8FAB" stroke="none" opacity=".7" />
        <ellipse cx="92" cy="92" rx="7" ry="4.5" fill="#FF8FAB" stroke="none" opacity=".7" />
        {eyes}
        <path className="mascot-mouth" d={mood === 'think' ? 'M58 98h14' : 'M54 94q11 12 22 0'} />
      </g>
    </svg>
  );
}
