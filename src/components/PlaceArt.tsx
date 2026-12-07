/** Clean lineless flat-3D landmark icons & scenery vignettes. */
export type PlaceKind = 'shalat' | 'calistung' | 'ngaji' | 'modul';

export function PlaceArt({ kind, size = 132 }: { kind: PlaceKind; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true" className={`place-art place-${kind}`}>
      <ellipse cx="80" cy="142" rx="54" ry="10" fill="#1C5E20" opacity="0.16" />

      {kind === 'shalat' && (
        <g>
          <rect x="24" y="62" width="14" height="76" rx="4" fill="#E8F7F5" />
          <path d="M22 64l9-18 9 18z" fill="#20B2A2" />
          <rect x="122" y="62" width="14" height="76" rx="4" fill="#E8F7F5" />
          <path d="M120 64l9-18 9 18z" fill="#20B2A2" />
          <rect x="36" y="82" width="88" height="56" rx="10" fill="#FFFFFF" />
          <path d="M44 84c0-25 16-42 36-48 20 6 36 23 36 48z" fill="#27C2B1" />
          <path d="M56 76c5-15 13-25 24-31" stroke="#7AECE0" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path className="art-twinkle" d="M80 18a7 7 0 1 0 6 10.5A5.8 5.8 0 1 1 80 18z" fill="#FFD13B" />
          <path d="M67 138v-23c0-8 5.8-14 13-14s13 6 13 14v23z" fill="#188C80" />
          <path d="M72 138v-18c0-5 3.6-8.5 8-8.5s8 3.5 8 8.5v18z" fill="#FFE382" />
          <rect x="47" y="102" width="11" height="16" rx="5.5" fill="#FFD972" />
          <rect x="102" y="102" width="11" height="16" rx="5.5" fill="#FFD972" />
        </g>
      )}

      {kind === 'calistung' && (
        <g>
          <rect x="68" y="88" width="24" height="50" rx="6" fill="#9E6338" />
          <path d="M75 138v-17a5 5 0 0 1 10 0v17z" fill="#6E4020" />
          {/* Stylized layered green park canopy (matching reference trees!) */}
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
          <path d="M40 138V74a40 40 0 0 1 80 0v64z" fill="#7859F2" />
          <path d="M48 138V76a32 32 0 0 1 64 0v62z" fill="#362873" />
          <g className="art-swing">
            <rect x="78.5" y="40" width="3" height="12" fill="#FFD13B" />
            <rect x="66" y="52" width="28" height="7" rx="3.5" fill="#FFD13B" />
            <path className="lantern-glow" d="M64 59h32l5 38H59z" fill="#FFE27A" />
            <text x="80" y="88" textAnchor="middle" fontFamily="Scheherazade New" fontWeight="700" fontSize="28" fill="#362873">ب</text>
            <rect x="63" y="97" width="34" height="7" rx="3.5" fill="#FFB81C" />
          </g>
          <path d="M58 136l22-14 22 14M62 123l18 12 18-12" stroke="#D18447" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      )}

      {kind === 'modul' && (
        <g>
          <rect x="48" y="38" width="22" height="32" rx="5" fill="#4AD27A" transform="rotate(-10 59 54)" />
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
