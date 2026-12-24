/** Rich Painterly Islamic Storybook Landmark Vignettes (Golden & Turquoise Domes, Fanous Lantern Mihrab, Orchard Treehouse, Explorer Satchel). */
import { useId } from 'react';

export type PlaceKind = 'shalat' | 'tahsin' | 'calistung' | 'ngaji' | 'modul';

export function PlaceArt({ kind, size = 132 }: { kind: PlaceKind; size?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true" className={`place-art place-${kind}`}>
      <defs>
        <linearGradient id={`dome-gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="55%" stopColor="#F5B82E" />
          <stop offset="100%" stopColor="#D9820B" />
        </linearGradient>
        <linearGradient id={`dome-teal-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4CE0CE" />
          <stop offset="100%" stopColor="#149A8A" />
        </linearGradient>
        <radialGradient id={`fanous-glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF3A8" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFF3A8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="80" cy="143" rx="56" ry="10" fill="#1C5E20" opacity="0.16" />

      {kind === 'shalat' && (
        <g>
          {/* Twin Pastel Rose-Cream Minarets with Balcony Rings & Turquoise Domes (Reference 1 & 3!) */}
          <rect x="20" y="54" width="17" height="84" rx="4" fill="#FCE7EB" />
          <rect x="18" y="72" width="21" height="5" rx="2.5" fill="#F4B8C5" />
          <rect x="25" y="82" width="7" height="14" rx="3.5" fill="#3B82F6" />
          <path d="M18 56c0-11 4.5-17 10.5-21 6 4 10.5 10 10.5 21z" fill={`url(#dome-teal-${uid})`} />
          <circle cx="28.5" cy="32" r="2.2" fill="#F59F00" />

          <rect x="123" y="54" width="17" height="84" rx="4" fill="#FCE7EB" />
          <rect x="121" y="72" width="21" height="5" rx="2.5" fill="#F4B8C5" />
          <rect x="128" y="82" width="7" height="14" rx="3.5" fill="#3B82F6" />
          <path d="M121 56c0-11 4.5-17 10.5-21 6 4 10.5 10 10.5 21z" fill={`url(#dome-teal-${uid})`} />
          <circle cx="131.5" cy="32" r="2.2" fill="#F59F00" />

          {/* Grand Sanctuary Body with Geometric Cornice */}
          <rect x="34" y="79" width="92" height="59" rx="8" fill="#FFF9F2" stroke="#F3DFC8" strokeWidth="1.5" />
          <rect x="34" y="78" width="92" height="6" rx="3" fill="#F9C6D1" />

          {/* Grand Golden Dome + Glossy Sunbeam Highlight + Crescent Finial */}
          <path d="M41 80c0-27 17.5-44 39-51 21.5 7 39 24 39 51z" fill={`url(#dome-gold-${uid})`} />
          <path d="M53 72c5-15 13-25 25-32" stroke="#FFF6B8" strokeWidth="5.5" strokeLinecap="round" fill="none" opacity="0.85" />
          <line x1="80" y1="22" x2="80" y2="30" stroke="#B45309" strokeWidth="2.4" />
          <path className="art-twinkle" d="M80 11a7.5 7.5 0 1 0 6.5 11A6 6 0 1 1 80 11z" fill="#F59F00" />

          {/* Glowing Pointed Islamic Mihrab Archway & Stained Glass Windows */}
          <path d="M62 138v-25c0-11 8-19 18-19s18 8 18 19v25z" fill="#1D4ED8" />
          <path d="M68 138v-20c0-7 5-12 12-12s12 5 12 12v20z" fill="#FFE07D" />
          <path d="M44 120v-11a6.5 6.5 0 0 1 13 0v11zM103 120v-11a6.5 6.5 0 0 1 13 0v11z" fill="#38BDF8" />

          {/* Foreground Lush Mosque Garden Bushes */}
          <ellipse cx="34" cy="137" rx="14" ry="7" fill="#4ADE80" />
          <ellipse cx="126" cy="137" rx="14" ry="7" fill="#4ADE80" />
        </g>
      )}

      {kind === 'tahsin' && (
        <g>
          {/* Warm Emerald-Gold Islamic Mihrab Halo & Soundwave Arch */}
          <path d="M35 138V74c0-25 20-44 45-50 25 6 45 25 45 50v64z" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
          <path d="M44 138V76c0-19 15-34 36-39 21 5 36 20 36 39v62z" fill="#0F766E" />
          {/* Golden Rub-el-Hizb Crown */}
          <g className="art-twinkle" transform="translate(80 58)">
            <rect x="-11" y="-11" width="22" height="22" rx="3" fill="#FBBF24" />
            <rect x="-11" y="-11" width="22" height="22" rx="3" transform="rotate(45)" fill="#F59E0B" />
            <circle cx="0" cy="0" r="8" fill="#FFFBEB" />
            <text x="0" y="5" textAnchor="middle" fontFamily="Scheherazade New" fontWeight="700" fontSize="14" fill="#0F766E">ق</text>
          </g>
          {/* Open Illuminated Mushaf on Carved Rehal */}
          <path d="M46 98q17-8 34 3 17-11 34-3v24q-17-7-34 3-17-10-34-3z" fill="#FFFDF7" stroke="#FDE68A" strokeWidth="1.8" />
          <path d="M80 101v24" stroke="#D97706" strokeWidth="2" />
          <path d="M54 106h18M54 113h15M88 106h18M91 113h15" stroke="#0D9488" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M56 138l24-13 24 13M61 127l19 10 19-10" stroke="#B45309" strokeWidth="4.6" strokeLinecap="round" fill="none" />
          {/* Gentle Melodic Voice Waves */}
          <path d="M26 78q-6 8 0 16M134 78q6 8 0 16" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {kind === 'calistung' && (
        <g>
          {/* Storybook Tree Trunk with Cozy Hollow Door & Bark Lines */}
          <path d="M66 86h28l4 52H62z" fill="#9E6236" />
          <path d="M72 94v24M88 98v20" stroke="#7D4923" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
          <path d="M74 138v-18a6 6 0 0 1 12 0v18z" fill="#5D3418" />
          <circle cx="83" cy="129" r="1.6" fill="#FACC15" />

          {/* Lush Layered Orchard Canopy + Ripe Apples/Oranges */}
          <ellipse cx="46" cy="70" rx="29" ry="24" fill="#3BA82E" />
          <ellipse cx="114" cy="70" rx="29" ry="24" fill="#3BA82E" />
          <ellipse cx="80" cy="54" rx="48" ry="35" fill="#5ED14A" />
          <path d="M40 50q40-17 80 0" stroke="#9BF089" strokeWidth="6.5" strokeLinecap="round" fill="none" />
          <circle cx="56" cy="54" r="4.5" fill="#FF5C77" />
          <circle cx="98" cy="46" r="4.5" fill="#FFB02E" />
          <circle cx="76" cy="68" r="4.2" fill="#FF5C77" />

          {/* Swinging 3D Glossy Alphabet & Number Tiles */}
          <g className="art-swing">
            <line x1="47" y1="86" x2="47" y2="96" stroke="#7D4923" strokeWidth="2" />
            <rect x="33" y="95" width="28" height="28" rx="9" fill="#FF5C8A" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x="47" y="116" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="19" fill="#FFF">A</text>
          </g>
          <g className="art-swing-alt">
            <line x1="113" y1="84" x2="113" y2="94" stroke="#7D4923" strokeWidth="2" />
            <rect x="99" y="93" width="28" height="28" rx="9" fill="#2CA3FF" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x="113" y="114" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="19" fill="#FFF">2</text>
          </g>
        </g>
      )}

      {kind === 'ngaji' && (
        <g>
          {/* Ornate Indigo & Gold Mihrab Archway */}
          <path d="M37 138V74c0-25 19-44 43-50 24 6 43 25 43 50v64z" fill="#6D4CE6" />
          <path d="M43 138V75c0-22 16-38 37-43 21 5 37 21 37 43v63z" fill="#FACC15" opacity="0.35" />
          <path d="M47 138V76c0-19 14.5-34 33-39 18.5 5 33 20 33 39v62z" fill="#2A1D5E" />
          <circle cx="58" cy="64" r="1.5" fill="#FEF08A" />
          <circle cx="103" cy="68" r="1.6" fill="#FEF08A" />
          <circle cx="60" cy="96" r="1.3" fill="#FEF08A" />

          {/* Warm Radial Fanous Glow + Hanging Hijaiyah Lantern */}
          <circle cx="80" cy="80" r="38" fill={`url(#fanous-glow-${uid})`} />
          <g className="art-swing">
            <rect x="78.5" y="38" width="3" height="13" fill="#FFD13B" />
            <path d="M68 53c0-4 5-7 12-7s12 3 12 7z" fill="#F59E0B" />
            <rect x="65" y="52" width="30" height="6" rx="3" fill="#FFD13B" />
            <path className="lantern-glow" d="M64 58h32l5 37H59z" fill="#FFE57F" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="80" y="86" textAnchor="middle" fontFamily="Scheherazade New" fontWeight="700" fontSize="29" fill="#2A1D5E">ب</text>
            <rect x="62" y="95" width="36" height="6.5" rx="3.2" fill="#F59E0B" />
          </g>

          {/* Carved Wooden Rehal (Qur'an Stand) & Open Mushaf */}
          <path d="M58 121q11-5 22 2 11-7 22-2v7q-11-4-22 2-11-6-22-2z" fill="#FFFDF5" />
          <path d="M57 137l23-14 23 14M62 124l18 12 18-12" stroke="#D18447" strokeWidth="4.8" strokeLinecap="round" fill="none" />
        </g>
      )}

      {kind === 'modul' && (
        <g>
          {/* Peeking Colorful Islamic Storybooks & Star Bookmark */}
          <rect x="46" y="36" width="24" height="34" rx="5" fill="#18B28B" transform="rotate(-11 58 53)" />
          <rect x="69" y="31" width="25" height="36" rx="5" fill="#3B9EFF" transform="rotate(6 81 49)" />
          <rect x="90" y="38" width="21" height="30" rx="5" fill="#FACC15" transform="rotate(15 100 53)" />

          {/* Explorer Satchel Side Pockets & Body */}
          <rect x="29" y="92" width="14" height="32" rx="7" fill="#E85D1C" />
          <rect x="117" y="92" width="14" height="32" rx="7" fill="#E85D1C" />
          <rect x="38" y="56" width="84" height="82" rx="22" fill="#FF8433" />
          <path d="M40 74c0-13 15-20 40-20s40 7 40 20v14c0 7-7 12-16 12H56c-9 0-16-5-16-12z" fill="#FFA95E" />
          <path d="M46 74c0-9 12-14 34-14s34 5 34 14" fill="none" stroke="#FFE2C4" strokeWidth="1.8" strokeDasharray="4 4" />

          {/* Brass Buckles & Front Zippered Pocket */}
          <rect x="56" y="89" width="11" height="19" rx="5.5" fill="#FFFDF7" />
          <circle cx="61.5" cy="99" r="2.5" fill="#F59E0B" />
          <rect x="93" y="89" width="11" height="19" rx="5.5" fill="#FFFDF7" />
          <circle cx="98.5" cy="99" r="2.5" fill="#F59E0B" />
          <rect x="52" y="112" width="56" height="20" rx="8" fill="#FFD8B0" />
          <path className="art-twinkle" d="M80 116l1.6 3.9 4.2.4-3.2 2.7.9 4.1-3.5-2.1-3.5 2.1.9-4.1-3.2-2.7 4.2-.4z" fill="#F59E0B" />
        </g>
      )}
    </svg>
  );
}
