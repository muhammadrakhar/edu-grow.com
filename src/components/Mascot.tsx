/** Kak Tunas — expressive storybook sprout character with animated arms, blinking eyes, and mood poses. */
export type Mood = 'happy' | 'think' | 'cheer' | 'calm';

export function Mascot({ mood = 'happy', talking = false, size = 140, className = '' }: { mood?: Mood; talking?: boolean; size?: number; className?: string }) {
  const eyes =
    mood === 'cheer' ? (
      <g stroke="var(--ink)" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d="M46 77q7-9 14 0" />
        <path d="M76 77q7-9 14 0" />
      </g>
    ) : mood === 'calm' ? (
      <g stroke="var(--ink)" strokeWidth="3.8" fill="none" strokeLinecap="round">
        <path d="M47 79q7 5 14 0" />
        <path d="M75 79q7 5 14 0" />
      </g>
    ) : (
      <g className="mascot-eyes">
        <ellipse cx="53" cy={mood === 'think' ? 74 : 77} rx="6" ry="6.8" fill="var(--ink)" />
        <ellipse cx="83" cy={mood === 'think' ? 74 : 77} rx="6" ry="6.8" fill="var(--ink)" />
        <circle cx="55.2" cy={mood === 'think' ? 71.5 : 74.5} r="2.3" fill="#FFFFFF" />
        <circle cx="85.2" cy={mood === 'think' ? 71.5 : 74.5} r="2.3" fill="#FFFFFF" />
        {mood === 'think' && (
          <path d="M46 64q7-4 13 0M77 62q7-6 13 1" stroke="var(--ink)" strokeWidth="3" fill="none" strokeLinecap="round" />
        )}
      </g>
    );

  return (
    <svg
      className={`mascot ${talking ? 'is-talking' : ''} mood-${mood} ${className}`}
      width={size}
      height={size * 1.1}
      viewBox="0 0 136 150"
      role="img"
      aria-label="Kak Tunas"
    >
      <ellipse className="mascot-shadow" cx="68" cy="141" rx="36" ry="6.5" fill="#1F2A44" opacity="0.14" />

      <g className="mascot-float">
        <g stroke="var(--ink)" strokeWidth="3.6" strokeLinejoin="round">
          <ellipse cx="52" cy="132" rx="11" ry="6.5" fill="#E09B00" />
          <ellipse cx="84" cy="132" rx="11" ry="6.5" fill="#E09B00" />
        </g>

        <g stroke="var(--ink)" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
          {mood === 'cheer' ? (
            <>
              <path className="mascot-arm-l" d="M25 88C11 76 10 58 19 52c5-3 10 3 9 11" fill="#FFC83D" />
              <path className="mascot-arm-r" d="M111 88c14-12 15-30 6-36-5-3-10 3-9 11" fill="#FFC83D" />
            </>
          ) : mood === 'calm' ? (
            <>
              <path d="M26 94c6 12 20 16 34 13" fill="none" strokeWidth="8" />
              <path d="M26 94c6 12 20 16 34 13" fill="none" stroke="#FFC83D" strokeWidth="4" />
              <path d="M110 94c-6 12-20 16-34 13" fill="none" strokeWidth="8" />
              <path d="M110 94c-6 12-20 16-34 13" fill="none" stroke="#FFC83D" strokeWidth="4" />
            </>
          ) : (
            <>
              <path className="mascot-arm-l" d="M24 92c-11 4-14 15-7 20 5 4 12-1 14-7" fill="#FFC83D" />
              <path className="mascot-arm-r" d={mood === 'think' ? 'M110 94c10-6 8-18-4-16-8 1-14 14-20 20' : 'M112 92c11 4 14 15 7 20-5 4-12-1-14-7'} fill="#FFC83D" />
            </>
          )}
        </g>

        <g className="mascot-leaves" stroke="var(--ink)" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M68 42C48 42 31 29 29 9c20 0 36 13 39 33z" fill="#2DB36B" />
          <path d="M42 21c9 4 17 11 23 19" stroke="#187944" strokeWidth="2.5" fill="none" />
          <path d="M68 42c3-22 18-35 39-35-2 21-17 35-39 35z" fill="#65DF96" />
          <path d="M94 19c-9 5-17 12-23 20" stroke="#2DB36B" strokeWidth="2.5" fill="none" />
          <circle cx="92" cy="18" r="3" fill="#E6FBFF" stroke="none" />
          <path d="M68 41v10" />
        </g>

        <g stroke="var(--ink)" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 91c0-28 20-43 46-43s46 15 46 43-19 43-46 43-46-16-46-43z" fill="#FFC83D" />
          <path d="M38 61c9-6 22-8 34-6" stroke="#FFE89E" strokeWidth="5" fill="none" />
          <ellipse cx="68" cy="109" rx="26" ry="18" fill="#FFE38E" stroke="none" />
          <path d="M51 122q17 10 34 0" stroke="#2DB36B" strokeWidth="4" fill="none" opacity="0.55" />
        </g>

        <ellipse cx="39" cy="92" rx="8" ry="5" fill="#FF7E9D" opacity="0.72" />
        <ellipse cx="97" cy="92" rx="8" ry="5" fill="#FF7E9D" opacity="0.72" />

        {eyes}

        <g stroke="var(--ink)" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round">
          {mood === 'think' ? (
            <path className="mascot-mouth" d="M61 98q7-3 14 1" fill="none" />
          ) : mood === 'cheer' || talking ? (
            <path className="mascot-mouth" d="M55 93q13 18 26 0z" fill="#FF6B81" />
          ) : (
            <path className="mascot-mouth" d="M56 94q12 12 24 0" fill="none" />
          )}
        </g>

        {mood === 'cheer' && (
          <g fill="#FFF59D" stroke="var(--ink)" strokeWidth="2.2">
            <path className="sparkle-1" d="M14 28l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" />
            <path className="sparkle-2" d="M121 26l2.5 5 5 2.5-5 2.5-2.5 5-2.5-5-5-2.5 5-2.5z" />
          </g>
        )}
      </g>
    </svg>
  );
}
