/**
 * Clean, modern, lineless flat-3D cartoon avatars & Golden League style shield trophies!
 */
export type AvatarKey = 'kucing' | 'kelinci' | 'rubah' | 'panda' | 'ayam' | 'kura';

export const AVATAR_LIST: { id: AvatarKey; label: string }[] = [
  { id: 'kucing', label: 'Kucing Oren' },
  { id: 'kelinci', label: 'Kelinci Putih' },
  { id: 'rubah', label: 'Rubah Cerdik' },
  { id: 'panda', label: 'Panda Ramah' },
  { id: 'ayam', label: 'Anak Ayam' },
  { id: 'kura', label: 'Kura Penjelajah' },
];

const LEGACY_MAP: Record<string, AvatarKey> = {
  '🐱': 'kucing',
  '🐰': 'kelinci',
  '🦊': 'rubah',
  '🐼': 'panda',
  '🐥': 'ayam',
  '🐢': 'kura',
};

export function resolveAvatar(raw?: string): AvatarKey {
  if (!raw) return 'kucing';
  if (raw in LEGACY_MAP) return LEGACY_MAP[raw];
  if (AVATAR_LIST.some((a) => a.id === raw)) return raw as AvatarKey;
  return 'kucing';
}

export function AvatarArt({ id, size = 56, className = '' }: { id?: string; size?: number; className?: string }) {
  const key = resolveAvatar(id);
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" className={`avatar-art av-${key} ${className}`} aria-hidden="true">
      {key === 'kucing' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#FFF1D6" />
          <path d="M18 33 15 13l17 10zM62 33l3-20-17 10z" fill="#EE8626" />
          <path d="M20 29 18 18l9 6zM60 29l2-11-9 6z" fill="#FFB3B3" />
          <ellipse cx="40" cy="45" rx="24" ry="21" fill="#FF9F38" />
          <ellipse cx="40" cy="51" rx="14" ry="10" fill="#FFF5E4" />
          <rect x="38.5" y="24" width="3" height="7" rx="1.5" fill="#D97314" />
          <circle cx="30.5" cy="42.5" r="3.2" fill="#23324A" />
          <circle cx="49.5" cy="42.5" r="3.2" fill="#23324A" />
          <circle cx="31.5" cy="41.3" r="1.1" fill="#FFF" />
          <circle cx="50.5" cy="41.3" r="1.1" fill="#FFF" />
          <ellipse cx="40" cy="47.5" rx="3.2" ry="2.3" fill="#FF6B81" />
          <path d="M35.5 52.5q4.5 3.5 9 0" fill="none" stroke="#23324A" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
      {key === 'kelinci' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#FFEAF2" />
          <ellipse cx="29" cy="20" rx="6.5" ry="15" transform="rotate(-9 29 20)" fill="#F1F5F9" />
          <ellipse cx="29" cy="20" rx="3.3" ry="10" transform="rotate(-9 29 20)" fill="#FFA8C5" />
          <ellipse cx="51" cy="20" rx="6.5" ry="15" transform="rotate(9 51 20)" fill="#F1F5F9" />
          <ellipse cx="51" cy="20" rx="3.3" ry="10" transform="rotate(9 51 20)" fill="#FFA8C5" />
          <ellipse cx="40" cy="48" rx="23" ry="19.5" fill="#FFFFFF" />
          <ellipse cx="26" cy="51" rx="4.5" ry="2.8" fill="#FFC2D6" />
          <ellipse cx="54" cy="51" rx="4.5" ry="2.8" fill="#FFC2D6" />
          <circle cx="31" cy="45" r="3.1" fill="#23324A" />
          <circle cx="49" cy="45" r="3.1" fill="#23324A" />
          <ellipse cx="40" cy="49" rx="3" ry="2.2" fill="#FF6B8B" />
          <path d="M36 54q4 3 8 0" fill="none" stroke="#23324A" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      )}
      {key === 'rubah' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#E4F4FF" />
          <path d="M16 34 13 12l19 11zM64 34l3-22-19 11z" fill="#EA652B" />
          <path d="M18 28 16 17l10 6zM62 28l2-11-10 6z" fill="#2D3A4B" />
          <ellipse cx="40" cy="45" rx="25" ry="21" fill="#FF7B3D" />
          <path d="M17 48c7 0 14 5 23 15 9-10 16-15 23-15 0 11-11 18-23 18S17 59 17 48z" fill="#FFF7EE" />
          <circle cx="30" cy="43" r="3.1" fill="#23324A" />
          <circle cx="50" cy="43" r="3.1" fill="#23324A" />
          <circle cx="40" cy="51.5" r="3.4" fill="#23324A" />
        </g>
      )}
      {key === 'panda' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#E2F8EC" />
          <circle cx="21" cy="23" r="8.5" fill="#2D3748" />
          <circle cx="59" cy="23" r="8.5" fill="#2D3748" />
          <ellipse cx="40" cy="46" rx="23.5" ry="20.5" fill="#FFFFFF" />
          <ellipse cx="29" cy="43" rx="6.2" ry="7.8" transform="rotate(-16 29 43)" fill="#2D3748" />
          <ellipse cx="51" cy="43" rx="6.2" ry="7.8" transform="rotate(16 51 43)" fill="#2D3748" />
          <circle cx="30" cy="42" r="2.4" fill="#FFFFFF" />
          <circle cx="50" cy="42" r="2.4" fill="#FFFFFF" />
          <ellipse cx="40" cy="50" rx="3.4" ry="2.4" fill="#2D3748" />
          <path d="M35.5 55q4.5 3.5 9 0" fill="none" stroke="#2D3748" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      )}
      {key === 'ayam' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#EEE9FF" />
          <path d="M35 18q4-7 8 0 5-5 6 3h-14z" fill="#FF6B6B" />
          <ellipse cx="40" cy="46" rx="22.5" ry="20.5" fill="#FFD43B" />
          <ellipse cx="40" cy="52" rx="15" ry="11" fill="#FFE985" />
          <circle cx="30.5" cy="42" r="3.1" fill="#23324A" />
          <circle cx="49.5" cy="42" r="3.1" fill="#23324A" />
          <polygon points="40,44 34.5,49.5 40,54 45.5,49.5" fill="#FF8A2B" />
        </g>
      )}
      {key === 'kura' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#FFF3CF" />
          <ellipse cx="40" cy="47" rx="22.5" ry="19.5" fill="#5ED678" />
          <path d="M18 37c3-11 12-17 22-17s19 6 22 17z" fill="#2BB8A5" />
          <rect x="17" y="35" width="46" height="5.5" rx="2.7" fill="#FFC738" />
          <circle cx="30.5" cy="46.5" r="3.2" fill="#23324A" />
          <circle cx="49.5" cy="46.5" r="3.2" fill="#23324A" />
          <path d="M35 55q5 4 10 0" fill="none" stroke="#23324A" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/** Golden-League inspired 3D shield trophy badge */
export function StickerSeal({
  label,
  area = 'shalat',
  size = 36,
}: {
  label: string;
  area?: 'shalat' | 'calistung' | 'ngaji';
  size?: number;
}) {
  const palette =
    area === 'shalat'
      ? { outer: '#2EC4B6', inner: '#1A9E92', gem: '#FFF3B0' }
      : area === 'ngaji'
        ? { outer: '#8B6DFF', inner: '#6848E8', gem: '#FFE27A' }
        : { outer: '#FFC933', inner: '#EAA008', gem: '#FFF9DB' };

  return (
    <span className={`sticker-seal seal-${area}`}>
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
        {/* Shield Trophy Base + Crown */}
        <rect x="15" y="40" width="18" height="4.5" rx="2.2" fill={palette.inner} />
        <rect x="20" y="35" width="8" height="6" rx="1.5" fill={palette.outer} />
        <path d="M10 9c0-2 2-4 4-4h20c2 0 4 2 4 4v12c0 10-7 16-14 18-7-2-14-8-14-18z" fill={palette.outer} />
        <path d="M14 11h20v9c0 7.5-5 12-10 13.8-5-1.8-10-6.3-10-13.8z" fill={palette.inner} />
        {/* 4-point sparkle star in center (just like Golden League reference!) */}
        <path d="M24 13l2.6 6.4L33 22l-6.4 2.6L24 31l-2.6-6.4L15 22l6.4-2.6z" fill={palette.gem} />
      </svg>
      <span>{label}</span>
    </span>
  );
}
