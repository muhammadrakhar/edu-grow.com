/**
 * Custom vector cartoon avatars & achievement sticker seals.
 * Maps both new IDs and legacy emoji strings so existing localStorage profiles render crisply.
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
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={`avatar-art av-${key} ${className}`}
      aria-hidden="true"
    >
      {key === 'kucing' && (
        <g stroke="#1F2A44" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="40" r="36" fill="#FFE8C2" stroke="none" />
          <path d="M18 32 14 12l18 10zM62 32l4-20-18 10z" fill="#FF9F43" />
          <path d="M19 28 17 17l10 6zM61 28l2-11-10 6z" fill="#FFB8B8" stroke="none" />
          <ellipse cx="40" cy="44" rx="25" ry="22" fill="#FFAB4C" />
          <path d="M35 23v6M40 22v7M45 23v6" stroke="#D97706" strokeWidth="2.8" />
          <ellipse cx="40" cy="50" rx="14" ry="10" fill="#FFF3DF" stroke="none" />
          <circle cx="30" cy="42" r="3.4" fill="#1F2A44" stroke="none" />
          <circle cx="50" cy="42" r="3.4" fill="#1F2A44" stroke="none" />
          <circle cx="31.2" cy="40.8" r="1.2" fill="#FFF" stroke="none" />
          <circle cx="51.2" cy="40.8" r="1.2" fill="#FFF" stroke="none" />
          <polygon points="40,46 37,49 43,49" fill="#FF6B81" stroke="none" />
          <path d="M35 52q5 4 10 0" fill="none" />
          <path d="M12 45h9M13 51h8M68 45h-9M67 51h-8" strokeWidth="2.4" />
        </g>
      )}
      {key === 'kelinci' && (
        <g stroke="#1F2A44" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="40" r="36" fill="#FFE6F0" stroke="none" />
          <ellipse cx="29" cy="20" rx="6.5" ry="15" transform="rotate(-10 29 20)" fill="#FFFFFF" />
          <ellipse cx="29" cy="20" rx="3.2" ry="10" transform="rotate(-10 29 20)" fill="#FFA8C5" stroke="none" />
          <ellipse cx="51" cy="20" rx="6.5" ry="15" transform="rotate(10 51 20)" fill="#FFFFFF" />
          <ellipse cx="51" cy="20" rx="3.2" ry="10" transform="rotate(10 51 20)" fill="#FFA8C5" stroke="none" />
          <ellipse cx="40" cy="48" rx="23" ry="20" fill="#FFFFFF" />
          <ellipse cx="26" cy="51" rx="4.5" ry="3" fill="#FFB6CE" stroke="none" />
          <ellipse cx="54" cy="51" rx="4.5" ry="3" fill="#FFB6CE" stroke="none" />
          <circle cx="31" cy="45" r="3.3" fill="#1F2A44" stroke="none" />
          <circle cx="49" cy="45" r="3.3" fill="#1F2A44" stroke="none" />
          <circle cx="32" cy="43.8" r="1.1" fill="#FFF" stroke="none" />
          <circle cx="50" cy="43.8" r="1.1" fill="#FFF" stroke="none" />
          <ellipse cx="40" cy="49" rx="3" ry="2.2" fill="#FF6B8B" stroke="none" />
          <path d="M36 54q4 3 8 0" fill="none" />
        </g>
      )}
      {key === 'rubah' && (
        <g stroke="#1F2A44" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="40" r="36" fill="#E3F6FF" stroke="none" />
          <path d="M16 34 13 11l19 12zM64 34l3-23-19 12z" fill="#FF793F" />
          <path d="M18 28 16 17l10 7zM62 28l2-11-10 7z" fill="#2C3A47" stroke="none" />
          <path d="M15 44c0-14 11-22 25-22s25 8 25 22c0 13-13 22-25 22S15 57 15 44z" fill="#FF793F" />
          <path d="M17 48c7 0 14 5 23 16 9-11 16-16 23-16 0 11-11 18-23 18S17 59 17 48z" fill="#FFF8EE" stroke="none" />
          <circle cx="30" cy="43" r="3.2" fill="#1F2A44" stroke="none" />
          <circle cx="50" cy="43" r="3.2" fill="#1F2A44" stroke="none" />
          <circle cx="40" cy="52" r="3.5" fill="#1F2A44" stroke="none" />
          <path d="M35 57q5 4 10 0" fill="none" />
        </g>
      )}
      {key === 'panda' && (
        <g stroke="#1F2A44" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="40" r="36" fill="#DDF7E8" stroke="none" />
          <circle cx="21" cy="22" r="9" fill="#2B3445" />
          <circle cx="59" cy="22" r="9" fill="#2B3445" />
          <ellipse cx="40" cy="45" rx="24" ry="21" fill="#FFFFFF" />
          <ellipse cx="29" cy="43" rx="6.5" ry="8" transform="rotate(-18 29 43)" fill="#2B3445" stroke="none" />
          <ellipse cx="51" cy="43" rx="6.5" ry="8" transform="rotate(18 51 43)" fill="#2B3445" stroke="none" />
          <circle cx="30" cy="42" r="2.5" fill="#FFFFFF" stroke="none" />
          <circle cx="50" cy="42" r="2.5" fill="#FFFFFF" stroke="none" />
          <ellipse cx="40" cy="50" rx="3.4" ry="2.4" fill="#2B3445" stroke="none" />
          <path d="M35 55q5 4 10 0" fill="none" />
          <ellipse cx="24" cy="52" rx="4" ry="2.5" fill="#FFA8C5" stroke="none" opacity=".8" />
          <ellipse cx="56" cy="52" rx="4" ry="2.5" fill="#FFA8C5" stroke="none" opacity=".8" />
        </g>
      )}
      {key === 'ayam' && (
        <g stroke="#1F2A44" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="40" r="36" fill="#E8E4FF" stroke="none" />
          <path d="M36 18q4-8 8 0 5-6 6 2" fill="#FF6B6B" />
          <ellipse cx="40" cy="46" rx="23" ry="21" fill="#FFD93D" />
          <ellipse cx="40" cy="52" rx="16" ry="12" fill="#FFF099" stroke="none" />
          <circle cx="30" cy="42" r="3.3" fill="#1F2A44" stroke="none" />
          <circle cx="50" cy="42" r="3.3" fill="#1F2A44" stroke="none" />
          <circle cx="31" cy="40.8" r="1.1" fill="#FFF" stroke="none" />
          <circle cx="51" cy="40.8" r="1.1" fill="#FFF" stroke="none" />
          <polygon points="40,45 34,50 40,54 46,50" fill="#FF8A3D" />
          <ellipse cx="24" cy="48" rx="4" ry="2.6" fill="#FF9AA2" stroke="none" />
          <ellipse cx="56" cy="48" rx="4" ry="2.6" fill="#FF9AA2" stroke="none" />
        </g>
      )}
      {key === 'kura' && (
        <g stroke="#1F2A44" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="40" cy="40" r="36" fill="#FFF2CC" stroke="none" />
          <ellipse cx="40" cy="46" rx="23" ry="20" fill="#5FD38D" />
          <path d="M18 37q22-10 44 0" fill="#2DB36B" />
          <path d="M17 36c3-11 12-17 23-17s20 6 23 17z" fill="#2BB3A3" />
          <rect x="16" y="34" width="48" height="6" rx="3" fill="#FFC83D" />
          <circle cx="30" cy="46" r="3.4" fill="#1F2A44" stroke="none" />
          <circle cx="50" cy="46" r="3.4" fill="#1F2A44" stroke="none" />
          <circle cx="31.2" cy="44.8" r="1.2" fill="#FFF" stroke="none" />
          <circle cx="51.2" cy="44.8" r="1.2" fill="#FFF" stroke="none" />
          <path d="M34 55q6 5 12 0" fill="none" />
        </g>
      )}
    </svg>
  );
}

/** Illustrated rosette sticker badge for Raport & Sticker Wall */
export function StickerSeal({ label, area = 'shalat', size = 34 }: { label: string; area?: 'shalat' | 'calistung' | 'ngaji'; size?: number }) {
  const fill = area === 'shalat' ? '#2BB3A3' : area === 'ngaji' ? '#7C5CFF' : '#2DB36B';
  return (
    <span className={`sticker-seal seal-${area}`}>
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
        <path
          d="M24 3l5.3 3.6 6.4-.5 2.5 5.9 5.9 2.5-.5 6.4L47 26.2l-3.6 5.3.5 6.4-5.9 2.5-2.5 5.9-6.4-.5L23.8 49l-5.3-3.6-6.4.5-2.5-5.9-5.9-2.5.5-6.4L1 25.8l3.6-5.3-.5-6.4 5.9-2.5 2.5-5.9 6.4.5z"
          fill="#FFC83D"
          stroke="#1F2A44"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="25" r="13" fill={fill} stroke="#1F2A44" strokeWidth="2.6" />
        {area === 'shalat' && (
          <path d="M26 17a7 7 0 1 0 6 10.5A5.8 5.8 0 1 1 26 17z" fill="#FFF6CC" />
        )}
        {area === 'ngaji' && (
          <path d="M20 18h8l2 13H18z" fill="#FFE27A" stroke="#1F2A44" strokeWidth="2" />
        )}
        {area === 'calistung' && (
          <path d="m24 16 2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z" fill="#FFF6CC" />
        )}
      </svg>
      <span>{label}</span>
    </span>
  );
}
