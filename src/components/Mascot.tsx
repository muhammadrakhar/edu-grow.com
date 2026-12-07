/** Kak Tunas — modern lineless soft-3D character (clean, friendly, Duolingo/Khan-inspired vector style). */
export type Mood = 'happy' | 'think' | 'cheer' | 'calm';

export function Mascot({ mood = 'happy', talking = false, size = 132, className = '' }: { mood?: Mood; talking?: boolean; size?: number; className?: string }) {
  const eyes =
    mood === 'cheer' ? (
      <g stroke="#24324A" strokeWidth="3.4" fill="none" strokeLinecap="round">
        <path d="M47 76q6.5-8 13 0" />
        <path d="M76 76q6.5-8 13 0" />
      </g>
    ) : mood === 'calm' ? (
      <g stroke="#24324A" strokeWidth="3.2" fill="none" strokeLinecap="round">
        <path d="M48 78q6.5 4.5 13 0" />
        <path d="M75 78q6.5 4.5 13 0" />
      </g>
    ) : (
      <g className="mascot-eyes">
        <ellipse cx="53.5" cy={mood === 'think' ? 73 : 76} rx="5.4" ry="6.2" fill="#24324A" />
        <ellipse cx="82.5" cy={mood === 'think' ? 73 : 76} rx="5.4" ry="6.2" fill="#24324A" />
        <circle cx="55.5" cy={mood === 'think' ? 70.8 : 73.8} r="2.1" fill="#FFFFFF" />
        <circle cx="84.5" cy={mood === 'think' ? 70.8 : 73.8} r="2.1" fill="#FFFFFF" />
      </g>
    );

  return (
    <svg
      className={`mascot ${talking ? 'is-talking' : ''} mood-${mood} ${className}`}
      width={size}
      height={size * 1.08}
      viewBox="0 0 136 148"
      role="img"
      aria-label="Kak Tunas"
    >
      <ellipse className="mascot-shadow" cx="68" cy="140" rx="33" ry="5.5" fill="#1B3A5C" opacity="0.12" />

      <g className="mascot-float">
        {/* Soft 3D feet */}
        <ellipse cx="53" cy="132" rx="10.5" ry="6" fill="#E68A1E" />
        <ellipse cx="83" cy="132" rx="10.5" ry="6" fill="#E68A1E" />

        {/* Expressive lineless arms */}
        {mood === 'cheer' ? (
          <>
            <path className="mascot-arm-l" d="M28 89C14 78 12 58 20 53c5-3 11 2 10 12l2 14z" fill="#F59E0B" />
            <path className="mascot-arm-r" d="M108 89c14-11 16-31 8-36-5-3-11 2-10 12l-2 14z" fill="#F59E0B" />
          </>
        ) : (
          <>
            <ellipse className="mascot-arm-l" cx="23" cy="96" rx="9" ry="13" transform="rotate(24 23 96)" fill="#F59E0B" />
            <ellipse className="mascot-arm-r" cx="113" cy={mood === 'think' ? 88 : 96} rx="9" ry="13" transform={mood === 'think' ? 'rotate(-35 113 88)' : 'rotate(-24 113 96)'} fill="#F59E0B" />
          </>
        )}

        {/* Sprout Leaves — smooth layered flat-3D */}
        <g className="mascot-leaves">
          <path d="M68 44C49 44 33 31 31 11c19 0 34 13 37 33z" fill="#34B755" />
          <path d="M68 44C54 44 41 35 37 20c14 2 25 10 31 24z" fill="#4CD06D" />
          <path d="M68 44c3-21 18-34 38-34-2 20-17 34-38 34z" fill="#5CE07B" />
          <path d="M68 44c3-14 13-24 28-27-3 14-13 24-28 27z" fill="#85F09D" />
          <rect x="65" y="39" width="6" height="12" rx="3" fill="#2A9A47" />
        </g>

        {/* Plump Soft-3D Body (bottom shadow layer + main bright layer + soft belly) */}
        <path d="M24 93c0-28 19-43 44-43s44 15 44 43-18 42-44 42-44-15-44-42z" fill="#F59E0B" />
        <path d="M25 89c0-27 19-41 43-41s43 14 43 41-18 40-43 40-43-14-43-40z" fill="#FFC63A" />
        <ellipse cx="68" cy="105" rx="26" ry="18" fill="#FFE38E" />
        <ellipse cx="54" cy="61" rx="13" ry="4.5" transform="rotate(-14 54 61)" fill="#FFF2B8" opacity="0.75" />

        {/* Soft cheeks */}
        <ellipse cx="40" cy="90" rx="7.5" ry="4.5" fill="#FF85A1" opacity="0.6" />
        <ellipse cx="96" cy="90" rx="7.5" ry="4.5" fill="#FF85A1" opacity="0.6" />

        {eyes}

        {/* Mouth */}
        {mood === 'think' ? (
          <path className="mascot-mouth" d="M62 96q6-2.5 12 1" fill="none" stroke="#24324A" strokeWidth="3.2" strokeLinecap="round" />
        ) : mood === 'cheer' || talking ? (
          <g className="mascot-mouth">
            <path d="M56 91q12 17 24 0z" fill="#E04F67" />
            <ellipse cx="68" cy="98" rx="6" ry="3" fill="#FF8FA3" />
          </g>
        ) : (
          <path className="mascot-mouth" d="M58 92q10 10 20 0" fill="none" stroke="#24324A" strokeWidth="3.3" strokeLinecap="round" />
        )}
      </g>
    </svg>
  );
}
