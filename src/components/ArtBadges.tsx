/**
 * Chibi Islamic Kid Avatars & 8-Point Islamic Star (Rub el Hizb) Golden Medallions!
 * Keeps backward-compatible mapping for all previous avatar keys.
 */
export type AvatarKey = 'kucing' | 'kelinci' | 'rubah' | 'panda' | 'ayam' | 'kura';

export const AVATAR_LIST: { id: AvatarKey; label: string }[] = [
  { id: 'kucing', label: 'Santri Peci' },
  { id: 'kelinci', label: 'Santriwati Hijab' },
  { id: 'rubah', label: 'Anak Koko' },
  { id: 'panda', label: 'Anak Mukena' },
  { id: 'ayam', label: 'Kucing Masjid' },
  { id: 'kura', label: 'Anak Sorban' },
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
      {/* Zidan Peci Putih */}
      {key === 'kucing' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#E3F5EC" />
          <path d="M20 74c3-13 11-18 20-18s17 5 20 18z" fill="#2F9E66" />
          <circle cx="40" cy="43" r="19" fill="#FAD2B4" />
          <path d="M21 39c2-10 9-15 19-15s17 5 19 15c-5-3-9-2-12 0-4-3-10-3-14 0-3-2-7-3-12 0z" fill="#3D291D" />
          <path d="M22 33c2-11 9-17 18-17s16 6 18 17c-6-2.5-12-3.5-18-3.5S28 30.5 22 33z" fill="#FFFFFF" />
          <path d="M25 30l3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3" fill="none" stroke="#2F9E66" strokeWidth="1.6" />
          <circle cx="33" cy="45" r="2.7" fill="#2A201C" />
          <circle cx="47" cy="45" r="2.7" fill="#2A201C" />
          <circle cx="28" cy="50" r="3.5" fill="#FF8FA3" opacity="0.5" />
          <circle cx="52" cy="50" r="3.5" fill="#FF8FA3" opacity="0.5" />
          <path d="M35 52q5 4 10 0" fill="none" stroke="#5A3327" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {/* Aisyah Hijab Pastel */}
      {key === 'kelinci' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#FCEBF2" />
          <path d="M18 44c0-17 10-27 22-27s22 10 22 27c0 16-6 27-22 27S18 60 18 44z" fill="#C48B9F" />
          <path d="M25 36c4-8 9-11 15-11s11 3 15 11" fill="#FFFFFF" />
          <circle cx="40" cy="45" r="16" fill="#FAD2B4" />
          <circle cx="33.5" cy="44.5" r="2.6" fill="#2A201C" />
          <circle cx="46.5" cy="44.5" r="2.6" fill="#2A201C" />
          <circle cx="29" cy="49" r="3.2" fill="#FF8FA3" opacity="0.55" />
          <circle cx="51" cy="49" r="3.2" fill="#FF8FA3" opacity="0.55" />
          <path d="M35.5 52q4.5 3.5 9 0" fill="none" stroke="#5A3327" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      )}

      {/* Bilal Peci Hitam & Baju Koko Cokelat */}
      {key === 'rubah' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#E6F3FF" />
          <path d="M20 74c3-13 11-18 20-18s17 5 20 18z" fill="#8D6E63" />
          <circle cx="40" cy="43" r="19" fill="#F4C29F" />
          <path d="M21 38c2-11 9-18 19-18s17 7 19 18z" fill="#2D2420" />
          <rect x="22" y="21" width="36" height="14" rx="5" fill="#3E2C23" />
          <line x1="24" y1="33" x2="56" y2="33" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="33" cy="45" r="2.7" fill="#2A201C" />
          <circle cx="47" cy="45" r="2.7" fill="#2A201C" />
          <path d="M35 52q5 4 10 0" fill="none" stroke="#5A3327" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {/* Zahra Mukena Putih Renda */}
      {key === 'panda' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#EDE9FE" />
          <path d="M17 46c0-18 10-29 23-29s23 11 23 29c0 17-7 27-23 27S17 63 17 46z" fill="#FFFFFF" />
          <path d="M21 66q19 7 38 0" fill="none" stroke="#A78BFA" strokeWidth="2.5" strokeDasharray="3 3" />
          <circle cx="40" cy="45" r="15.5" fill="#FCE4D4" />
          <path d="M26 37q14-7 28 0" fill="none" stroke="#DDD6FE" strokeWidth="3" />
          <circle cx="34" cy="45" r="2.5" fill="#2A201C" />
          <circle cx="46" cy="45" r="2.5" fill="#2A201C" />
          <circle cx="29.5" cy="49.5" r="3.2" fill="#FF8FA3" opacity="0.55" />
          <circle cx="50.5" cy="49.5" r="3.2" fill="#FF8FA3" opacity="0.55" />
          <path d="M36 52q4 3 8 0" fill="none" stroke="#5A3327" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      )}

      {/* Kucing Masjid (Muezza) */}
      {key === 'ayam' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#FEF3C7" />
          <path d="M18 35 15 16l16 10zM62 35l3-19-16 10z" fill="#EE8626" />
          <ellipse cx="40" cy="47" rx="23" ry="20" fill="#FF9F38" />
          <ellipse cx="40" cy="52" rx="13" ry="9" fill="#FFF5E4" />
          {/* Little tiny peci on the mosque cat! */}
          <path d="M28 28c2-7 6-10 12-10s10 3 12 10z" fill="#1E8E68" />
          <line x1="28" y1="28" x2="52" y2="28" stroke="#FFD43B" strokeWidth="2" />
          <circle cx="31" cy="44" r="3" fill="#23324A" />
          <circle cx="49" cy="44" r="3" fill="#23324A" />
          <ellipse cx="40" cy="48.5" rx="3" ry="2.1" fill="#FF6B81" />
          <path d="M35.5 53q4.5 3.5 9 0" fill="none" stroke="#23324A" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}

      {/* Hafiz Cilik Kopiah Emas */}
      {key === 'kura' && (
        <g>
          <circle cx="40" cy="40" r="38" fill="#DDF5F2" />
          <path d="M20 74c3-13 11-18 20-18s17 5 20 18z" fill="#17877B" />
          <circle cx="40" cy="44" r="18.5" fill="#F8CBAE" />
          <path d="M22 36c1-12 9-19 18-19s17 7 18 19c-6-3-12-4-18-4s-12 1-18 4z" fill="#F6E3BA" />
          <path d="M23 33q17-5 34 0" fill="none" stroke="#D99B26" strokeWidth="2.5" />
          <circle cx="33" cy="45" r="2.7" fill="#2A201C" />
          <circle cx="47" cy="45" r="2.7" fill="#2A201C" />
          <path d="M35 52q5 4 10 0" fill="none" stroke="#5A3327" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

/** 8-Point Islamic Star (Rub el Hizb) Golden Medallion Badge */
export function StickerSeal({
  label,
  area = 'shalat',
  size = 36,
}: {
  label: string;
  area?: 'shalat' | 'calistung' | 'ngaji' | 'tahsin';
  size?: number;
}) {
  const palette =
    area === 'shalat'
      ? { ring: '#199E8E', core: '#117A6D', icon: '#FFE680' }
      : area === 'tahsin'
        ? { ring: '#D97706', core: '#B45309', icon: '#FFF9DB' }
        : area === 'ngaji'
          ? { ring: '#7856EE', core: '#5838C9', icon: '#FFE680' }
          : { ring: '#2DA85C', core: '#1E8244', icon: '#FFF6BF' };

  return (
    <span className={`sticker-seal seal-${area}`}>
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
        {/* Rub el Hizb — Two overlapping rotated golden squares */}
        <rect x="9" y="9" width="30" height="30" rx="4" fill="#FFC933" />
        <rect x="9" y="9" width="30" height="30" rx="4" transform="rotate(45 24 24)" fill="#F59F00" />
        <circle cx="24" cy="24" r="13.5" fill={palette.ring} />
        <circle cx="24" cy="24" r="10.5" fill={palette.core} />
        {/* Crescent Moon & Star Motif */}
        <path d="M25.5 17a7 7 0 1 0 5.5 11 5.6 5.6 0 1 1-5.5-11z" fill={palette.icon} />
        <circle cx="28.5" cy="21.5" r="1.7" fill={palette.icon} />
      </svg>
      <span>{label}</span>
    </span>
  );
}
