/**
 * Animated Chibi Muslim Kid Guides — Kak Zidan (kopiah motif, baju koko, sarung kotak & buku Iqro)
 * and Kak Aisyah (hijab hangat & gamis), inspired directly by the client's Islamic storybook style.
 */
export type Mood = 'happy' | 'think' | 'cheer' | 'calm';

export function Mascot({
  mood = 'happy',
  talking = false,
  size = 132,
  character = 'zidan',
  className = '',
}: {
  mood?: Mood;
  talking?: boolean;
  size?: number;
  character?: 'zidan' | 'aisyah';
  className?: string;
}) {
  const isGirl = character === 'aisyah';

  const eyes =
    mood === 'calm' ? (
      <g stroke="#2C221E" strokeWidth="2.8" fill="none" strokeLinecap="round">
        <path d="M51 66q5 4.5 10 0" />
        <path d="M75 66q5 4.5 10 0" />
      </g>
    ) : mood === 'cheer' ? (
      <g stroke="#2C221E" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M51 65q5-6 10 0" />
        <path d="M75 65q5-6 10 0" />
      </g>
    ) : (
      <g className="mascot-eyes">
        <ellipse cx="56" cy="65" rx="4.8" ry="5.6" fill="#2C221E" />
        <ellipse cx="80" cy="65" rx="4.8" ry="5.6" fill="#2C221E" />
        <circle cx="57.6" cy="63" r="1.9" fill="#FFFFFF" />
        <circle cx="81.6" cy="63" r="1.9" fill="#FFFFFF" />
        <path d="M50 56q6-3 11 0M75 56q6-3 11 0" stroke="#4A3525" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </g>
    );

  return (
    <svg
      className={`mascot ${talking ? 'is-talking' : ''} mood-${mood} ${className}`}
      width={size}
      height={size * 1.14}
      viewBox="0 0 136 156"
      role="img"
      aria-label={isGirl ? 'Kak Aisyah' : 'Kak Zidan'}
    >
      <defs>
        <radialGradient id="cheek-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF7B8B" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FF7B8B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="skin-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE0C8" />
          <stop offset="100%" stopColor="#F7C5A3" />
        </linearGradient>
        <pattern id="sarung-plaid" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#5D8C3E" />
          <path d="M0 5h10M5 0v10" stroke="#365920" strokeWidth="1.6" />
          <path d="M0 2h10M2 0v10" stroke="#A3D177" strokeWidth="0.9" opacity="0.7" />
        </pattern>
      </defs>

      <ellipse className="mascot-shadow" cx="68" cy="148" rx="32" ry="5.5" fill="#1E3A2F" opacity="0.14" />

      <g className="mascot-float">
        {!isGirl ? (
          /* ========== CHIBI MUSLIM BOY (KAK ZIDAN — Kopiah Motif, Baju Koko, Sarung Kotak) ========== */
          <g>
            {/* White trousers & cute sandals */}
            <rect x="50" y="128" width="13" height="14" rx="5" fill="#F1F5F9" />
            <rect x="73" y="128" width="13" height="14" rx="5" fill="#F1F5F9" />
            <ellipse cx="56" cy="143" rx="9" ry="4.5" fill="#C68652" />
            <ellipse cx="80" cy="143" rx="9" ry="4.5" fill="#C68652" />

            {/* Plaid Green Sarung */}
            <rect x="46" y="108" width="44" height="24" rx="6" fill="url(#sarung-plaid)" stroke="#33531E" strokeWidth="1.5" />

            {/* Crisp White Baju Koko Torso with Emerald Trim */}
            <path d="M44 86c0-6 10-10 24-10s24 4 24 10v25H44z" fill="#FFFFFF" stroke="#DCE5EE" strokeWidth="1.5" />
            <path d="M60 77l8 7 8-7" fill="none" stroke="#3B8754" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="68" y1="84" x2="68" y2="108" stroke="#4CA368" strokeWidth="2.4" />

            {/* Left & Right Chibi Arms */}
            {mood === 'calm' ? (
              /* Praying / Du'a hands raised together in front of chest (like Reference Image 2!) */
              <g>
                <path d="M45 88c-6 8-2 18 12 14" fill="none" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
                <path d="M91 88c6 8 2 18-12 14" fill="none" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
                <circle cx="60" cy="99" r="6" fill="url(#skin-grad)" />
                <circle cx="76" cy="99" r="6" fill="url(#skin-grad)" />
              </g>
            ) : (
              <g>
                {/* Left arm holding green Iqro/Qur'an book against chest */}
                <path d="M44 88c-9 6-9 18 4 20" fill="none" stroke="#FFFFFF" strokeWidth="11" strokeLinecap="round" />
                <rect x="47" y="90" width="18" height="22" rx="3.5" fill="#4E8A3B" stroke="#2F5B21" strokeWidth="1.5" />
                <rect x="51" y="94" width="10" height="14" rx="1.5" fill="#DCEFC8" opacity="0.6" />
                <circle cx="50" cy="104" r="5.5" fill="url(#skin-grad)" />

                {/* Right arm waving cheerfully! */}
                <g className="mascot-arm-r">
                  <path
                    d={mood === 'cheer' ? 'M92 88c11-8 16-20 13-26' : 'M92 88c10 3 15 10 17 16'}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="11"
                    strokeLinecap="round"
                  />
                  <circle cx={mood === 'cheer' ? 105 : 109} cy={mood === 'cheer' ? 60 : 105} r="6" fill="url(#skin-grad)" />
                </g>
              </g>
            )}

            {/* Ears & Chibi Head */}
            <circle cx="38" cy="66" r="6" fill="#F5BE9B" />
            <circle cx="98" cy="66" r="6" fill="#F5BE9B" />
            <ellipse cx="68" cy="63" rx="30" ry="27" fill="url(#skin-grad)" />

            {/* Soft Dark Brown Hair Bangs under Kopiah */}
            <path
              d="M38 56c2-14 14-22 30-22s28 8 30 22c-5-5-10-4-14-1-4-5-11-5-16 0-5-5-12-5-16 0-4-3-9-4-14 1z"
              fill="#3E2A1E"
            />

            {/* White Embroidered Kopiah / Peci with Green Geometric Motif (like Reference 2 & 3!) */}
            <path d="M39 49c2-17 14-26 29-26s27 9 29 26c-10-4-20-6-29-6s-19 2-29 6z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <path
              d="M42 45l4-4 4 4 4-4 4 4 4-4 5 4 5-4 4 4 4-4 4 4 4-4 4 4"
              fill="none"
              stroke="#4C9A52"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : (
          /* ========== CHIBI MUSLIM GIRL (KAK AISYAH — Hijab Hangat & Gamis Pastel) ========== */
          <g>
            <ellipse cx="58" cy="143" rx="8" ry="4" fill="#8D5B4C" />
            <ellipse cx="78" cy="143" rx="8" ry="4" fill="#8D5B4C" />

            {/* Warm Mocha/Rose Gamis Dress */}
            <path d="M46 88h44l8 52H38z" fill="#7D5A50" />
            <path d="M54 90h28l5 50H49z" fill="#926C60" opacity="0.45" />

            {/* White Long Sleeves + Waving Arm */}
            <g className="mascot-arm-l">
              <path d="M44 88c-11-6-16-16-14-23" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
              <circle cx="30" cy="63" r="5.8" fill="url(#skin-grad)" />
            </g>
            <path d="M92 88c9 5 12 14 12 21" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" />
            <circle cx="104" cy="110" r="5.8" fill="url(#skin-grad)" />

            {/* Flowing Hijab Drape & Hood */}
            <path d="M34 62c0-24 15-38 34-38s34 14 34 38c0 22-10 35-34 35S34 84 34 62z" fill="#B48E7E" />
            <path d="M40 90c8 10 18 14 28 14s20-4 28-14" fill="#9C7667" />
            {/* White inner ciput headband */}
            <path d="M43 53c6-11 15-16 25-16s19 5 25 16" fill="#FFFFFF" />

            {/* Sweet Chibi Face */}
            <ellipse cx="68" cy="65" rx="25" ry="23" fill="url(#skin-grad)" />
          </g>
        )}

        {/* Warm Rosy Watercolor Cheeks */}
        <circle cx="46" cy="72" r="7.5" fill="url(#cheek-glow)" />
        <circle cx="90" cy="72" r="7.5" fill="url(#cheek-glow)" />

        {eyes}

        {/* Tiny Nose & Expressive Mouth */}
        <path d="M67 69q1.5 2 3 0" fill="none" stroke="#D49572" strokeWidth="1.8" strokeLinecap="round" />
        {mood === 'think' ? (
          <path className="mascot-mouth" d="M63 77q5-2 10 1" fill="none" stroke="#5A3327" strokeWidth="2.6" strokeLinecap="round" />
        ) : mood === 'calm' && !talking ? (
          <ellipse className="mascot-mouth" cx="68" cy="77" rx="3.2" ry="3.8" fill="#B83B48" />
        ) : mood === 'cheer' || talking ? (
          <g className="mascot-mouth">
            <path d="M59 74q9 13 18 0z" fill="#C93B4E" />
            <ellipse cx="68" cy="79" rx="4.8" ry="2.4" fill="#FF8FA3" />
          </g>
        ) : (
          <path className="mascot-mouth" d="M60 75q8 7 16 0" fill="none" stroke="#5A3327" strokeWidth="2.7" strokeLinecap="round" />
        )}

        {/* Islamic Golden Crescent & 8-Point Star Sparkle */}
        <g className="art-twinkle" transform="translate(106 18)">
          <path d="M8 0l2.2 5.8L16 8l-5.8 2.2L8 16l-2.2-5.8L0 8l5.8-2.2z" fill="#FFD43B" />
        </g>
      </g>
    </svg>
  );
}
