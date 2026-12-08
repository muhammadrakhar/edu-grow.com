/** Islamic Storybook Landmark Vignettes (Golden & Turquoise Domes, Lantern Arch, Iqro Stand). */
export type PlaceKind = 'shalat' | 'calistung' | 'ngaji' | 'modul';

export function PlaceArt({ kind, size = 132 }: { kind: PlaceKind; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true" className={`place-art place-${kind}`}>
      <ellipse cx="80" cy="142" rx="54" ry="10" fill="#1C5E20" opacity="0.16" />

      {kind === 'shalat' && (
        <g>
          {/* Twin Minarets with Pink/Cream & Turquoise Domes (inspired by Reference Image 1 & 3!) */}
          <rect x="22" y="56" width="15" height="82" rx="4" fill="#FCE7EB" />
          <path d="M20 58c0-10 4-16 9.5-20 5.5 4 9.5 10 9.5 20z" fill="#22B8A5" />
          <rect x="123" y="56" width="15" height="82" rx="4" fill="#FCE7EB" />
          <path d="M121 58c0-10 4-16 9.5-20 5.5 4 9.5 10 9.5 20z" fill="#22B8A5" />
          {/* Grand Sanctuary Body */}
          <rect x="35" y="80" width="90" height="58" rx="8" fill="#FFF8F0" />
          {/* Golden & Turquoise Main Dome + Crescent Finial */}
          <path d="M42 82c0-26 17-43 38-50 21 7 38 24 38 50z" fill="#F5B82E" />
          <path d="M55 74c5-15 13-25 25-32" stroke="#FFE694" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path className="art-twinkle" d="M80 14a7.5 7.5 0 1 0 6.5 11A6 6 0 1 1 80 14z" fill="#F59F00" />
          {/* Pointed Islamic Archway */}
          <path d="M64 138v-24c0-10 7-17 16-17s16 7 16 17v24z" fill="#1E4D8C" />
          <path d="M70 138v-19c0-6 4.5-10 10-10s10 4 10 10v19z" fill="#FFE082" />
          <path d="M45 118v-10a6 6 0 0 1 12 0v10zM103 118v-10a6 6 0 0 1 12 0v10z" fill="#3B82F6" />
        </g>
      )}

      {kind === 'calistung' && (
        <g>
          <rect x="68" y="88" width="24" height="50" rx="6" fill="#9E6338" />
          <path d="M75 138v-17a5 5 0 0 1 10 0v17z" fill="#6E4020" />
          <ellipse cx="48" cy="70" rx="28" ry="23" fill="#46AF35" />
          <ellipse cx="112" cy="70" rx="28" ry="23" fill="#46AF35" />
          <ellipse cx="80" cy="56" rx="46" ry="34" fill="#63CF4E" />
          <path d="M40 52q40-16 80 0" stroke="#92EB7C" strokeWidth="7" strokeLinecap="round" fill="none" />
          <g className="art-swing">
            <rect x="34" y="96" width="26" height="26" rx="8" fill="#FF648F" />
            <text x="47" y="116" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="19" fill="#FFF">A</text>
          </g>
          <g className="art-swing-alt">
            <rect x="100" y="94" width="26" height="26" rx="8" fill="#3B9EFF" />
            <text x="113" y="114" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="19" fill="#FFF">2</text>
          </g>
        </g>
      )}

      {kind === 'ngaji' && (
        <g>
          <path d="M40 138V74c0-24 18-42 40-48 22 6 40 24 40 48v64z" fill="#6D4CE6" />
          <path d="M48 138V76c0-19 14-33 32-38 18 5 32 19 32 38v62z" fill="#32236B" />
          <g className="art-swing">
            <rect x="78.5" y="40" width="3" height="12" fill="#FFD13B" />
            <rect x="66" y="52" width="28" height="7" rx="3.5" fill="#FFD13B" />
            <path className="lantern-glow" d="M64 59h32l5 38H59z" fill="#FFE27A" />
            <text x="80" y="88" textAnchor="middle" fontFamily="Scheherazade New" fontWeight="700" fontSize="28" fill="#32236B">ب</text>
            <rect x="63" y="97" width="34" height="7" rx="3.5" fill="#FFB81C" />
          </g>
          <path d="M58 136l22-14 22 14M62 123l18 12 18-12" stroke="#D18447" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      )}

      {kind === 'modul' && (
        <g>
          <rect x="48" y="38" width="22" height="32" rx="5" fill="#27B08B" transform="rotate(-10 59 54)" />
          <rect x="70" y="33" width="24" height="35" rx="5" fill="#4BA8FF" transform="rotate(5 82 50)" />
          <rect x="30" y="92" width="14" height="32" rx="7" fill="#EA6525" />
          <rect x="116" y="92" width="14" height="32" rx="7" fill="#EA6525" />
          <rect x="38" y="56" width="84" height="82" rx="22" fill="#FF8736" />
          <path d="M40 74c0-13 15-20 40-20s40 7 40 20v14c0 7-7 12-16 12H56c-9 0-16-5-16-12z" fill="#FFA95E" />
          <rect x="57" y="90" width="10" height="18" rx="5" fill="#FFFDF7" />
          <rect x="93" y="90" width="10" height="18" rx="5" fill="#FFFDF7" />
          <rect x="53" y="112" width="54" height="20" rx="8" fill="#FFD6AD" />
        </g>
      )}
    </svg>
  );
}
