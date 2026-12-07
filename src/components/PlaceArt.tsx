/** Hand-drawn place illustrations used on the Home trail and page headers. */
export type PlaceKind = 'shalat' | 'calistung' | 'ngaji' | 'modul';

export function PlaceArt({ kind, size = 150 }: { kind: PlaceKind; size?: number }) {
  const common = { stroke: 'var(--ink)', strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true" className={`place-art place-${kind}`}>
      <ellipse cx="80" cy="140" rx="64" ry="12" fill="var(--ink)" opacity=".12" />
      {kind === 'shalat' && (
        <g {...common}>
          <path d="M30 140V88h100v52z" fill="#F4FAFF" />
          <path d="M44 88c0-26 16-44 36-50 20 6 36 24 36 50z" fill="#2BB3A3" />
          <path d="M80 38V22" />
          <path d="M80 22a7 7 0 1 0 6 10 6 6 0 1 1-6-10z" fill="#FFC83D" />
          <path d="M70 140v-22a10 10 0 0 1 20 0v22z" fill="#1F7A72" />
          <path d="M18 140V70h12v70zM130 140V70h12v70z" fill="#E8F4FF" />
          <path d="M16 70l8-14 8 14M128 70l8-14 8 14" fill="#2BB3A3" />
          <circle cx="50" cy="108" r="6" fill="#FFE08A" />
          <circle cx="110" cy="108" r="6" fill="#FFE08A" />
        </g>
      )}
      {kind === 'calistung' && (
        <g {...common}>
          <path d="M76 140V92h10v48z" fill="#B7794A" />
          <path d="M80 98c-34 0-52-18-48-42 4-22 26-34 48-30 24-6 48 8 50 32 2 24-18 40-50 40z" fill="#5FD38D" />
          <rect x="44" y="50" width="24" height="24" rx="5" fill="#FF5A87" transform="rotate(-10 56 62)" />
          <text x="49" y="69" fontFamily="Fredoka" fontSize="20" fill="#fff" stroke="none" transform="rotate(-10 56 62)">A</text>
          <rect x="88" y="40" width="24" height="24" rx="5" fill="#6C5CE7" transform="rotate(8 100 52)" />
          <text x="94" y="59" fontFamily="Fredoka" fontSize="20" fill="#fff" stroke="none" transform="rotate(8 100 52)">2</text>
          <rect x="70" y="66" width="22" height="22" rx="5" fill="#FFC83D" />
          <text x="75" y="83" fontFamily="Fredoka" fontSize="18" fill="var(--ink)" stroke="none">+</text>
        </g>
      )}
      {kind === 'ngaji' && (
        <g {...common}>
          <path d="M80 18v12M64 30h32" />
          <path d="M60 42h40l10 70H50z" fill="#7C5CFF" />
          <path d="M66 50h28l6 54H60z" fill="#FFD66B" className="lantern-glow" />
          <text x="80" y="92" textAnchor="middle" fontFamily="Scheherazade New" fontSize="34" fill="var(--ink)" stroke="none">ب</text>
          <path d="M56 30h48l-4 12H60zM48 112h64l-6 14H54z" fill="#4B3A8C" />
          <path d="M80 126v14" />
        </g>
      )}
      {kind === 'modul' && (
        <g {...common}>
          <path d="M38 70a42 42 0 0 1 84 0v62a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8z" fill="#FF8A3D" />
          <path d="M60 52V44a20 20 0 0 1 40 0v8" />
          <rect x="54" y="88" width="52" height="34" rx="8" fill="#FFD3A8" />
          <path d="M54 102h52" />
          <path d="M26 96l12-6M134 96l-12-6" />
          <rect x="66" y="58" width="28" height="14" rx="4" fill="#FFF" />
        </g>
      )}
    </svg>
  );
}
