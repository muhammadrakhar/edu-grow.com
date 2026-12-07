/** Rich storybook landmark illustrations for the Home adventure park & zone headers. */
export type PlaceKind = 'shalat' | 'calistung' | 'ngaji' | 'modul';

export function PlaceArt({ kind, size = 166 }: { kind: PlaceKind; size?: number }) {
  const c = { stroke: '#1F2A44', strokeWidth: 3.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <svg width={size} height={size} viewBox="0 0 180 180" aria-hidden="true" className={`place-art place-${kind}`}>
      {/* Soft turf island base */}
      <ellipse cx="90" cy="156" rx="70" ry="15" fill="#1F2A44" opacity="0.12" />
      <ellipse cx="90" cy="151" rx="64" ry="13" fill="#8BE29B" {...c} strokeWidth={3} />

      {kind === 'shalat' && (
        <g {...c}>
          {/* Left & Right Minarets */}
          <rect x="24" y="64" width="16" height="86" rx="3" fill="#E9F7FF" />
          <path d="M21 64l11-22 11 22z" fill="#2BB3A3" />
          <rect x="140" y="64" width="16" height="86" rx="3" fill="#E9F7FF" />
          <path d="M137 64l11-22 11 22z" fill="#2BB3A3" />
          {/* Main Mosque Sanctuary */}
          <rect x="38" y="88" width="104" height="62" rx="6" fill="#FFFDF7" />
          <path d="M46 88c0-30 19-48 44-56 25 8 44 26 44 56z" fill="#2BB3A3" />
          <path d="M62 76c6-17 16-28 28-34" stroke="#79E8D9" strokeWidth="4.5" fill="none" />
          {/* Finial Crescent */}
          <path d="M90 32V18" />
          <path className="art-twinkle" d="M90 12a8 8 0 1 0 7 11.5A6.5 6.5 0 1 1 90 12z" fill="#FFC83D" />
          {/* Arch Door & Warm Glowing Windows */}
          <path d="M74 150v-27c0-10 7-17 16-17s16 7 16 17v27z" fill="#1D7870" />
          <path d="M80 150v-21c0-6 4-10 10-10s10 4 10 10v21z" fill="#FFE699" />
          <path d="M51 124v-12a7 7 0 0 1 14 0v12zM115 124v-12a7 7 0 0 1 14 0v12z" fill="#FFD97D" />
          <circle className="art-twinkle" cx="55" cy="40" r="3" fill="#FFF3B0" stroke="none" />
          <circle className="art-twinkle" cx="128" cy="36" r="2.6" fill="#FFF3B0" stroke="none" />
        </g>
      )}

      {kind === 'calistung' && (
        <g {...c}>
          {/* Sturdy Tree Trunk & Treehouse Window */}
          <path d="M73 150c3-18 4-36 3-54h28c-1 18 0 36 3 54z" fill="#BA7A48" />
          <path d="M84 150v-20a6 6 0 0 1 12 0v20z" fill="#784722" />
          <path d="M66 144h8M67 134h8M68 124h8" strokeWidth="3" />
          {/* Layered Lush Canopy */}
          <circle cx="52" cy="74" r="30" fill="#3CC47C" />
          <circle cx="128" cy="74" r="30" fill="#3CC47C" />
          <ellipse cx="90" cy="58" rx="48" ry="38" fill="#63DF95" />
          <path d="M56 42c12-10 28-13 46-9" stroke="#A6F4C5" strokeWidth="5" fill="none" />
          {/* Little Wooden Treehouse Cabin */}
          <rect x="72" y="64" width="36" height="30" rx="5" fill="#FFE6B3" />
          <path d="M66 66 90 48l24 18z" fill="#FF7657" />
          <circle cx="90" cy="79" r="7" fill="#FFF8DC" />
          {/* Swinging Letter & Number Blocks */}
          <g className="art-swing">
            <path d="M48 92v14" strokeWidth="2.8" />
            <rect x="35" y="104" width="26" height="26" rx="7" fill="#FF5A87" transform="rotate(-8 48 117)" />
            <text x="41" y="124" fontFamily="Fredoka" fontWeight="700" fontSize="20" fill="#FFF" stroke="none" transform="rotate(-8 48 117)">A</text>
          </g>
          <g className="art-swing-alt">
            <path d="M132 90v13" strokeWidth="2.8" />
            <rect x="119" y="102" width="26" height="26" rx="7" fill="#6C5CE7" transform="rotate(7 132 115)" />
            <text x="125" y="122" fontFamily="Fredoka" fontWeight="700" fontSize="19" fill="#FFF" stroke="none" transform="rotate(7 132 115)">3</text>
          </g>
        </g>
      )}

      {kind === 'ngaji' && (
        <g {...c}>
          {/* Hanging Arch Frame */}
          <path d="M42 150V76a48 48 0 0 1 96 0v74" fill="#EDE7FF" />
          <path d="M52 150V78a38 38 0 0 1 76 0v72" fill="#322659" />
          {/* Stars inside twilight arch */}
          <circle cx="68" cy="64" r="2.2" fill="#FFF3B0" stroke="none" />
          <circle cx="114" cy="58" r="2.5" fill="#FFF3B0" stroke="none" />
          <circle cx="118" cy="88" r="1.8" fill="#FFF3B0" stroke="none" />
          {/* Glowing Brass & Stained-Glass Lantern */}
          <g className="art-swing">
            <path d="M90 40v14" stroke="#FFC83D" />
            <path d="M74 54h32l-4 9H78z" fill="#FFC83D" />
            <path d="M71 63h38l7 46H64z" fill="#9B7BFF" />
            <path className="lantern-glow" d="M77 69h26l5 34H72z" fill="#FFE27A" />
            <text x="90" y="96" textAnchor="middle" fontFamily="Scheherazade New" fontWeight="700" fontSize="30" fill="#1F2A44" stroke="none">ب</text>
            <path d="M68 109h44l-6 10H74z" fill="#FFC83D" />
          </g>
          {/* Wooden Rehal (Qur'an Stand) at Base */}
          <path d="M64 148l26-18 26 18M68 132l22 15 22-15" stroke="#D98A4E" strokeWidth="5" />
          <path d="M66 131q12-6 24 2 12-8 24-2" fill="#FFFDF5" strokeWidth="3" />
        </g>
      )}

      {kind === 'modul' && (
        <g {...c}>
          {/* Books & Ruler peeking out of top of explorer satchel */}
          <rect x="52" y="40" width="24" height="36" rx="4" fill="#5FD38D" transform="rotate(-12 64 58)" />
          <rect x="76" y="34" width="26" height="40" rx="4" fill="#6C5CE7" transform="rotate(4 89 54)" />
          <rect x="104" y="42" width="16" height="42" rx="3" fill="#FFC83D" transform="rotate(16 112 63)" />
          {/* Explorer Backpack Body */}
          <path d="M42 78c0-18 16-28 48-28s48 10 48 28v58a14 14 0 0 1-14 14H56a14 14 0 0 1-14-14z" fill="#FF8A3D" />
          {/* Side Pockets */}
          <rect x="28" y="98" width="16" height="36" rx="7" fill="#FF6B4A" />
          <rect x="136" y="98" width="16" height="36" rx="7" fill="#FF6B4A" />
          {/* Flap & Buckles */}
          <path d="M44 80c0-14 16-22 46-22s46 8 46 22v16c0 8-8 14-18 14H62c-10 0-18-6-18-14z" fill="#FFB26B" />
          <rect x="64" y="96" width="12" height="22" rx="4" fill="#FFFDF5" />
          <rect x="104" y="96" width="12" height="22" rx="4" fill="#FFFDF5" />
          {/* Front Pocket + Star Patch */}
          <rect x="58" y="118" width="64" height="26" rx="9" fill="#FFD8A8" />
          <path className="art-twinkle" d="m90 72 3.2 6.5 7.1 1-5.1 5 1.2 7.1-6.4-3.4-6.4 3.4 1.2-7.1-5.1-5 7.1-1z" fill="#FFE27A" strokeWidth="2.6" />
        </g>
      )}
    </svg>
  );
}
