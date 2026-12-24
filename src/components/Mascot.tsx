/**
 * Animated Chibi Muslim Kid Guides — Kak Zidan (kopiah motif, baju koko, sarung kotak & buku Iqro)
 * and Kak Aisyah (hijab hangat, jepit manis & gamis), crafted in a rich painterly Islamic storybook style.
 */
import { useId } from 'react';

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
  const uid = useId().replace(/:/g, '');
  const isGirl = character === 'aisyah';

  const eyes =
    mood === 'calm' ? (
      <g stroke="#2C221E" strokeWidth="2.8" fill="none" strokeLinecap="round">
        <path d="M51 66q5 4.5 10 0" />
        <path d="M75 66q5 4.5 10 0" />
      </g>
    ) : mood === 'cheer' ? (
      <g stroke="#2C221E" strokeWidth="3" fill="none" strokeLinecap="round">
        <path d="M50 65q5.5-6.5 11 0" />
        <path d="M75 65q5.5-6.5 11 0" />
      </g>
    ) : (
      <g className="mascot-eyes">
        {/* Expressive Storybook Double-Catchlight Eyes */}
        <ellipse cx="56" cy="65" rx="5" ry="5.8" fill="#2A1E1A" />
        <ellipse cx="80" cy="65" rx="5" ry="5.8" fill="#2A1E1A" />
        <ellipse cx="56" cy="66.5" rx="3.3" ry="2.2" fill="#5B3A29" opacity="0.55" />
        <ellipse cx="80" cy="66.5" rx="3.3" ry="2.2" fill="#5B3A29" opacity="0.55" />
        <circle cx="57.8" cy="62.8" r="2.1" fill="#FFFFFF" />
        <circle cx="81.8" cy="62.8" r="2.1" fill="#FFFFFF" />
        <circle cx="54.3" cy="67.5" r="0.95" fill="#FFFFFF" opacity="0.85" />
        <circle cx="78.3" cy="67.5" r="0.95" fill="#FFFFFF" opacity="0.85" />
        <path d="M50 55.5q6-3.2 11.5 0M74.5 55.5q6-3.2 11.5 0" stroke="#4A3323" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </g>
    );

  return (
    <svg
      className={`mascot ${talking ? 'is-talking' : ''} mood-${mood} ${className}`}
      width={size}
      height={size * 1.14}
      viewBox="-4 0 144 156"
      role="img"
      aria-label={isGirl ? 'Karakter Santriwati EduGrow' : 'Karakter Santri EduGrow'}
    >
      <defs>
        <radialGradient id={`cheek-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF6B81" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#FF6B81" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`skin-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE5CF" />
          <stop offset="100%" stopColor="#F5C09A" />
        </linearGradient>
        <linearGradient id={`koko-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EEF4FA" />
        </linearGradient>
        <linearGradient id={`hijab-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C8A292" />
          <stop offset="100%" stopColor="#9C7364" />
        </linearGradient>
        <linearGradient id={`gamis-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#855E52" />
          <stop offset="100%" stopColor="#65453B" />
        </linearGradient>
        <pattern id={`sarung-${uid}`} width="10" height="10" patternUnits="userSpaceOnUse">
          <rect width="10" height="10" fill="#5D923B" />
          <path d="M0 5h10M5 0v10" stroke="#355B1E" strokeWidth="1.6" />
          <path d="M0 2h10M2 0v10" stroke="#B6E289" strokeWidth="0.95" opacity="0.78" />
        </pattern>
      </defs>

      <ellipse className="mascot-shadow" cx="68" cy="148" rx="33" ry="5.5" fill="#1E3A2F" opacity="0.15" />

      <g className="mascot-float">
        {!isGirl ? (
          /* ========== CHIBI MUSLIM BOY (KAK ZIDAN — Kopiah Motif, Baju Koko, Sarung Kotak & Iqro) ========== */
          <g>
            {/* White trousers & leather strap sandals */}
            <rect x="50" y="128" width="13" height="14" rx="5" fill="#F1F5F9" />
            <rect x="73" y="128" width="13" height="14" rx="5" fill="#F1F5F9" />
            <ellipse cx="56" cy="143" rx="9.2" ry="4.6" fill="#C4824E" />
            <path d="M51 141q5-3 10 0" stroke="#8C5226" strokeWidth="1.8" fill="none" />
            <ellipse cx="80" cy="143" rx="9.2" ry="4.6" fill="#C4824E" />
            <path d="M75 141q5-3 10 0" stroke="#8C5226" strokeWidth="1.8" fill="none" />

            {/* Plaid Green Sarung with Waist Fold */}
            <rect x="46" y="107" width="44" height="25" rx="6" fill={`url(#sarung-${uid})`} stroke="#33531E" strokeWidth="1.5" />
            <rect x="46" y="106" width="44" height="4.5" rx="2" fill="#3E6B24" />

            {/* Crisp White Baju Koko Torso with Emerald Mandarin Collar & Gold Buttons */}
            <path d="M44 86c0-6.5 10-10.5 24-10.5s24 4 24 10.5v23H44z" fill={`url(#koko-${uid})`} stroke="#D8E3EE" strokeWidth="1.5" />
            <path d="M60 77l8 7 8-7" fill="none" stroke="#2F855A" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="68" y1="84" x2="68" y2="108" stroke="#38A169" strokeWidth="2.4" />
            <circle cx="68" cy="90" r="1.4" fill="#F6AD55" />
            <circle cx="68" cy="97" r="1.4" fill="#F6AD55" />

            {/* Left & Right Chibi Arms (with subtle soft sleeve contour so white sleeves stay crisp on any background) */}
            {mood === 'calm' ? (
              <g>
                <path d="M45 88c-6 8-2 18 12 14" fill="none" stroke="#CBD5E1" strokeWidth="13" strokeLinecap="round" />
                <path d="M45 88c-6 8-2 18 12 14" fill="none" stroke="#FFFFFF" strokeWidth="10.5" strokeLinecap="round" />
                <path d="M91 88c6 8 2 18-12 14" fill="none" stroke="#CBD5E1" strokeWidth="13" strokeLinecap="round" />
                <path d="M91 88c6 8 2 18-12 14" fill="none" stroke="#FFFFFF" strokeWidth="10.5" strokeLinecap="round" />
                <circle cx="60" cy="99" r="6" fill={`url(#skin-${uid})`} stroke="#E6A982" strokeWidth="1" />
                <circle cx="76" cy="99" r="6" fill={`url(#skin-${uid})`} stroke="#E6A982" strokeWidth="1" />
              </g>
            ) : (
              <g>
                {/* Left arm hugging golden-embossed green Iqro / Mushaf book */}
                <path d="M44 88c-9 6-9 18 4 20" fill="none" stroke="#CBD5E1" strokeWidth="13" strokeLinecap="round" />
                <path d="M44 88c-9 6-9 18 4 20" fill="none" stroke="#FFFFFF" strokeWidth="10.5" strokeLinecap="round" />
                <rect x="47" y="89" width="19" height="23" rx="3.8" fill="#2F855A" stroke="#1E563B" strokeWidth="1.5" />
                <rect x="50" y="92" width="13" height="17" rx="2" fill="none" stroke="#FACC15" strokeWidth="1.1" opacity="0.9" />
                <circle cx="56.5" cy="100.5" r="3" fill="#FDE047" />
                <circle cx="50" cy="104" r="5.6" fill={`url(#skin-${uid})`} stroke="#E6A982" strokeWidth="1" />

                {/* Right arm waving cheerfully (cleanly separated from ear/head silhouette) */}
                <g className="mascot-arm-r">
                  <path
                    d={mood === 'cheer' ? 'M89 84c13-5 21-14 23-24' : 'M91 86c11 4 16 11 18 18'}
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="12.5"
                    strokeLinecap="round"
                  />
                  <path
                    d={mood === 'cheer' ? 'M89 84c13-5 21-14 23-24' : 'M91 86c11 4 16 11 18 18'}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={mood === 'cheer' ? 112 : 109}
                    cy={mood === 'cheer' ? 58 : 105}
                    r="5.8"
                    fill={`url(#skin-${uid})`}
                    stroke="#E6A982"
                    strokeWidth="1"
                  />
                </g>
              </g>
            )}

            {/* Ears & Chibi Head */}
            <circle cx="38" cy="66" r="6" fill="#F3BA95" />
            <circle cx="98" cy="66" r="6" fill="#F3BA95" />
            <ellipse cx="68" cy="63" rx="30" ry="27" fill={`url(#skin-${uid})`} />

            {/* Soft Dark Brown Hair Bangs + Warm Gloss Highlight */}
            <path
              d="M38 56c2-14 14-22 30-22s28 8 30 22c-5-5-10-4-14-1-4-5-11-5-16 0-5-5-12-5-16 0-4-3-9-4-14 1z"
              fill="#3B261A"
            />
            <path d="M48 49q10-4 20-1" stroke="#6B4835" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.65" />

            {/* White Embroidered Kopiah / Peci with Emerald & Gold Geometric Trim */}
            <path d="M39 49c2-17 14-26 29-26s27 9 29 26c-10-4-20-6-29-6s-19 2-29 6z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <path d="M41 47q27-5 54 0" fill="none" stroke="#EAB308" strokeWidth="1.5" opacity="0.85" />
            <path
              d="M42 44l4-4 4 4 4-4 4 4 4-4 5 4 5-4 4 4 4-4 4 4 4-4 4 4"
              fill="none"
              stroke="#389E54"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ) : (
          /* ========== CHIBI MUSLIM GIRL (KAK AISYAH — Hijab Hangat, Jepit Bintang & Gamis) ========== */
          <g>
            <ellipse cx="58" cy="143" rx="8.2" ry="4.2" fill="#8D5B4C" />
            <ellipse cx="78" cy="143" rx="8.2" ry="4.2" fill="#8D5B4C" />

            {/* Warm Mocha/Rose Overall Gamis Dress with Pleat Shading */}
            <path d="M46 88h44l8.5 52H37.5z" fill={`url(#gamis-${uid})`} />
            <path d="M55 92h26l4.5 48h-35z" fill="#9A7265" opacity="0.38" />

            {/* Crisp White Long Sleeves with Soft Contour + Waving Arm (cleanly separated from hijab) */}
            <g className="mascot-arm-l">
              <path d="M46 85c-13-5-21-14-23-23" fill="none" stroke="#CBD5E1" strokeWidth="12" strokeLinecap="round" />
              <path d="M46 85c-13-5-21-14-23-23" fill="none" stroke="#FFFFFF" strokeWidth="9.6" strokeLinecap="round" />
              <circle cx="23" cy="60" r="5.6" fill={`url(#skin-${uid})`} stroke="#E6A982" strokeWidth="1" />
            </g>
            <path d="M91 86c10 5 14 13 15 21" fill="none" stroke="#CBD5E1" strokeWidth="12" strokeLinecap="round" />
            <path d="M91 86c10 5 14 13 15 21" fill="none" stroke="#FFFFFF" strokeWidth="9.6" strokeLinecap="round" />
            <circle cx="106" cy="108" r="5.6" fill={`url(#skin-${uid})`} stroke="#E6A982" strokeWidth="1" />

            {/* Flowing Hijab Drape & Hood with Soft Folds */}
            <path d="M33.5 62c0-24.5 15-38.5 34.5-38.5S102.5 37.5 102.5 62c0 22.5-10 35.5-34.5 35.5S33.5 84.5 33.5 62z" fill={`url(#hijab-${uid})`} />
            <path d="M40 90c8 10.5 18 14.5 28 14.5S88 100.5 96 90" fill="#8F6758" />
            <path d="M48 93q20 9 40 0" fill="none" stroke="#D8B8A9" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
            {/* Cute Side Hairclip / Hijab Pin (inspired by Reference Image 3!) */}
            <rect x="89" y="53" width="9.5" height="3.4" rx="1.7" fill="#5D4037" transform="rotate(-12 93 55)" />
            <circle cx="90" cy="55" r="2.2" fill="#FACC15" />
            {/* Crisp White Inner Ciput Headband */}
            <path d="M43 53c6-11 15-16 25-16s19 5 25 16" fill="#FFFFFF" />

            {/* Sweet Chibi Face */}
            <ellipse cx="68" cy="65" rx="25" ry="23" fill={`url(#skin-${uid})`} />
          </g>
        )}

        {/* Warm Rosy Watercolor Cheeks */}
        <circle cx="46" cy="72" r="7.8" fill={`url(#cheek-${uid})`} />
        <circle cx="90" cy="72" r="7.8" fill={`url(#cheek-${uid})`} />

        {eyes}

        {/* Tiny Nose & Expressive Smiling Mouth */}
        <path d="M66.8 69q1.5 2 3 0" fill="none" stroke="#D08E6B" strokeWidth="1.8" strokeLinecap="round" />
        {mood === 'think' ? (
          <path className="mascot-mouth" d="M63 77q5-2 10 1" fill="none" stroke="#5A3327" strokeWidth="2.6" strokeLinecap="round" />
        ) : mood === 'calm' && !talking ? (
          <ellipse className="mascot-mouth" cx="68" cy="77" rx="3.2" ry="3.8" fill="#B83B48" />
        ) : mood === 'cheer' || talking ? (
          <g className="mascot-mouth">
            <path d="M58.5 73.5q9.5 13.5 19 0z" fill="#C93B4E" />
            <path d="M61 74h14" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            <ellipse cx="68" cy="79" rx="5" ry="2.5" fill="#FF8FA3" />
          </g>
        ) : (
          <path className="mascot-mouth" d="M60 75q8 7.5 16 0" fill="none" stroke="#5A3327" strokeWidth="2.7" strokeLinecap="round" />
        )}

        {/* Islamic Golden 8-Point Star Sparkle */}
        <g className="art-twinkle" transform="translate(106 18)">
          <path d="M8 0l2.2 5.8L16 8l-5.8 2.2L8 16l-2.2-5.8L0 8l5.8-2.2z" fill="#FFD43B" />
        </g>

        {/* Cheerful Speaking Soundwave & Musical Note Aura when talking! */}
        {talking && (
          <g className="mascot-voice-aura">
            <path d="M108 54a12 12 0 0 1 0 16" fill="none" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M114 49a19 19 0 0 1 0 26" fill="none" stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
            <circle cx="22" cy="34" r="4" fill="#FACC15" />
            <path d="M25 34V22l7-2v4l-7 2" fill="none" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </g>
    </svg>
  );
}
