/**
 * Reusable Islamic Storybook Ornaments:
 * - FestiveGarland: Hanging golden lanterns (fanous), crescent moons, 8-point Rub el Hizb stars, and emerald ketupat charms.
 * - SoundWaveBars: Animated 3-bar equalizer indicator when Kak Zidan / Kak Aisyah is speaking.
 */

export function FestiveGarland({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`festive-garland ${className}`}
      viewBox="0 0 600 54"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      {/* Delicate Golden Drape Cords */}
      <path
        d="M0 2 Q 75 26, 150 4 Q 225 28, 300 4 Q 375 28, 450 4 Q 525 26, 600 2"
        fill="none"
        stroke="#F5B82E"
        strokeWidth="1.6"
        strokeDasharray="3 3"
        opacity="0.65"
      />

      {/* Hanging Charm 1: Golden Crescent Moon */}
      <g className="art-swing" transform="translate(75 13)">
        <line x1="0" y1="0" x2="0" y2="11" stroke="#EAB308" strokeWidth="1.4" />
        <path d="M2 11a8 8 0 1 0 6.5 11.5A6.2 6.2 0 1 1 2 11z" fill="#FACC15" />
      </g>

      {/* Hanging Charm 2: Mini Glowing Fanous Lantern */}
      <g className="art-swing-alt" transform="translate(150 4)">
        <line x1="0" y1="0" x2="0" y2="10" stroke="#EAB308" strokeWidth="1.5" />
        <path d="M-5 13c0-3 2.2-5 5-5s5 2 5 5z" fill="#D97706" />
        <rect x="-6" y="13" width="12" height="14" rx="3" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.4" />
        <circle cx="0" cy="20" r="2.6" fill="#FFFFFF" />
        <rect x="-4" y="27" width="8" height="2.5" rx="1" fill="#B45309" />
      </g>

      {/* Hanging Charm 3: Rub el Hizb 8-Point Islamic Star */}
      <g className="art-swing" transform="translate(225 14)">
        <line x1="0" y1="0" x2="0" y2="10" stroke="#10B981" strokeWidth="1.4" />
        <g transform="translate(0 18)">
          <rect x="-5.5" y="-5.5" width="11" height="11" rx="1.5" fill="#34D399" />
          <rect x="-5.5" y="-5.5" width="11" height="11" rx="1.5" fill="#10B981" transform="rotate(45)" />
          <circle r="2.5" fill="#FEF9C3" />
        </g>
      </g>

      {/* Center Charm: Woven Emerald Ketupat Diamond */}
      <g className="art-swing-alt" transform="translate(300 4)">
        <line x1="0" y1="0" x2="0" y2="9" stroke="#16A34A" strokeWidth="1.5" />
        <g transform="translate(0 19) rotate(45)">
          <rect x="-6.5" y="-6.5" width="13" height="13" rx="2" fill="#4ADE80" stroke="#15803D" strokeWidth="1.3" />
          <path d="M-6.5 0H6.5M0 -6.5V6.5" stroke="#DCFCE7" strokeWidth="1.3" />
        </g>
      </g>

      {/* Hanging Charm 5: Rub el Hizb 8-Point Star */}
      <g className="art-swing" transform="translate(375 14)">
        <line x1="0" y1="0" x2="0" y2="10" stroke="#38BDF8" strokeWidth="1.4" />
        <g transform="translate(0 18)">
          <rect x="-5.5" y="-5.5" width="11" height="11" rx="1.5" fill="#60A5FA" />
          <rect x="-5.5" y="-5.5" width="11" height="11" rx="1.5" fill="#38BDF8" transform="rotate(45)" />
          <circle r="2.5" fill="#FEF9C3" />
        </g>
      </g>

      {/* Hanging Charm 6: Mini Glowing Fanous Lantern */}
      <g className="art-swing-alt" transform="translate(450 4)">
        <line x1="0" y1="0" x2="0" y2="10" stroke="#EAB308" strokeWidth="1.5" />
        <path d="M-5 13c0-3 2.2-5 5-5s5 2 5 5z" fill="#D97706" />
        <rect x="-6" y="13" width="12" height="14" rx="3" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.4" />
        <circle cx="0" cy="20" r="2.6" fill="#FFFFFF" />
        <rect x="-4" y="27" width="8" height="2.5" rx="1" fill="#B45309" />
      </g>

      {/* Hanging Charm 7: Golden Crescent Moon */}
      <g className="art-swing" transform="translate(525 13)">
        <line x1="0" y1="0" x2="0" y2="11" stroke="#EAB308" strokeWidth="1.4" />
        <path d="M2 11a8 8 0 1 0 6.5 11.5A6.2 6.2 0 1 1 2 11z" fill="#FACC15" />
      </g>
    </svg>
  );
}

export function SoundWaveBars({ active = false }: { active?: boolean }) {
  return (
    <span className={`eq-bars ${active ? 'is-live' : ''}`} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

export function BismillahBadge({ onPlay }: { onPlay?: () => void }) {
  return (
    <button
      type="button"
      className="bismillah-ribbon"
      onClick={onPlay}
      title="Klik untuk mendengarkan Basmalah"
    >
      <span className="bis-star" aria-hidden="true">۞</span>
      <span className="bis-ar" lang="ar" dir="rtl">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</span>
      <span className="bis-star" aria-hidden="true">۞</span>
    </button>
  );
}

/** Transparent Vector Vignette for Ngaji Kids Hero: Open Glowing Mushaf on Wooden Rehal & Mihrab Arch */
export function RehalMushafArt({ size = 148 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.92} viewBox="0 0 180 165" aria-hidden="true" className="hero-vignette">
      <defs>
        <radialGradient id="mushaf-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="90" cy="86" r="74" fill="url(#mushaf-halo)" />
      {/* Pointed Golden Mihrab Outline */}
      <path
        d="M34 146V78c0-28 24-50 56-58 32 8 56 30 56 58v68"
        fill="rgba(255,255,255,0.08)"
        stroke="rgba(254, 240, 138, 0.55)"
        strokeWidth="2.2"
      />
      {/* Sparkle Stars */}
      <g className="art-twinkle" fill="#FDE047">
        <path d="M54 52l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        <path d="M128 46l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z" />
        <circle cx="90" cy="44" r="2.5" />
      </g>
      {/* Open Glowing Mushaf Pages */}
      <path d="M36 106q27-12 54 4V66Q63 52 36 64z" fill="#FFFDF5" stroke="#FACC15" strokeWidth="2" />
      <path d="M144 106q-27-12-54 4V66q27-14 54-2z" fill="#FEF9C3" stroke="#FACC15" strokeWidth="2" />
      <line x1="90" y1="66" x2="90" y2="110" stroke="#D97706" strokeWidth="2.2" />
      {/* Decorative Calligraphy Lines on Pages */}
      <path d="M47 76h30M49 85h26M52 94h22M103 76h30M105 85h26M106 94h22" stroke="#B45309" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
      {/* Carved Wooden Rehal Stand */}
      <path d="M44 144l46-31 46 31M54 114l36 27 36-27" stroke="#D98A46" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M44 144l46-31 46 31" stroke="#F6AD55" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Transparent Vector Vignette for Calistung Hero: Sunny Orchard Treehouse & Rainbow Blocks */
export function TreehouseVignette({ size = 148 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 180 162" aria-hidden="true" className="hero-vignette">
      {/* Soft Rainbow Arc */}
      <path d="M24 116a66 66 0 0 1 132 0" fill="none" stroke="#FCA5A5" strokeWidth="6" strokeLinecap="round" opacity="0.45" />
      <path d="M31 116a59 59 0 0 1 118 0" fill="none" stroke="#FDE047" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
      <path d="M38 116a52 52 0 0 1 104 0" fill="none" stroke="#86EFAC" strokeWidth="6" strokeLinecap="round" opacity="0.5" />
      {/* Tree Trunk & Wooden Cabin */}
      <ellipse cx="90" cy="148" rx="56" ry="9" fill="#15803D" opacity="0.16" />
      <path d="M76 96h28l5 50H71z" fill="#9A5B32" />
      <line x1="83" y1="108" x2="83" y2="144" stroke="#783F1D" strokeWidth="2.2" />
      {/* Lush Multi-Puff Canopy */}
      <circle cx="56" cy="70" r="24" fill="#34B334" />
      <circle cx="124" cy="70" r="24" fill="#34B334" />
      <circle cx="90" cy="50" r="34" fill="#4ADE80" />
      {/* Cozy Treehouse Cabin */}
      <rect x="68" y="54" width="44" height="36" rx="6" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
      <polygon points="90,34 61,56 119,56" fill="#F97316" stroke="#C2410C" strokeWidth="2" strokeLinejoin="round" />
      <path d="M84 90V73a6 6 0 0 1 12 0v17z" fill="#92400E" />
      {/* Floating Playful Badges */}
      <g className="art-swing">
        <rect x="24" y="88" width="28" height="28" rx="9" fill="#FF648F" />
        <text x="38" y="108" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="17" fill="#FFF">A</text>
      </g>
      <g className="art-swing-alt">
        <rect x="128" y="86" width="28" height="28" rx="9" fill="#38BDF8" />
        <text x="142" y="106" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="17" fill="#FFF">3</text>
      </g>
    </svg>
  );
}
