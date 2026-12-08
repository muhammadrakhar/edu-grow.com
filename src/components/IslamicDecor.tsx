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
