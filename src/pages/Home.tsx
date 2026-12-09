import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mascot } from '../components/Mascot';
import { PlaceArt, type PlaceKind } from '../components/PlaceArt';
import { AvatarArt, AVATAR_LIST, resolveAvatar, StickerSeal } from '../components/ArtBadges';
import { FestiveGarland, SoundWaveBars } from '../components/IslamicDecor';
import { Icon, type IconName } from '../components/Icon';
import { Stars } from '../components/Tunas';
import { useRaport, useSettings, type AgeGroup } from '../lib/store';
import { updateCurrentUserProfile, useAdminSession, useUserSession } from '../lib/auth';
import { chime, speak, useVoice } from '../lib/voice';

const STOPS: {
  kind: PlaceKind;
  icon: IconName;
  to: string;
  name: string;
  hint: string;
  tag: string;
  color: string;
  deep: string;
  tint: string;
  ring: number;
  say: string;
}[] = [
  {
    kind: 'calistung',
    icon: 'abc',
    to: '/calistung',
    name: 'Calistung Ceria',
    hint: 'Baca, tulis di kanvas & berhitung',
    tag: 'Pos 1 · Rumah Pohon',
    color: '#22C55E',
    deep: '#15803D',
    tint: '#ECFDF5',
    ring: 78,
    say: 'Calistung Ceria! Ayo membaca, menulis di kanvas, dan berhitung bersama!',
  },
  {
    kind: 'shalat',
    icon: 'mosque',
    to: '/salat',
    name: 'Salat Kids',
    hint: 'Mengenal ibadah salat & kamera AI',
    tag: 'Pos 2 · Mushola',
    color: '#14B8A6',
    deep: '#0F766E',
    tint: '#F0FDFA',
    ring: 68,
    say: 'Salat Kids! Kita praktek gerakan salat langsung dari takbir sampai salam.',
  },
  {
    kind: 'ngaji',
    icon: 'lantern',
    to: '/ngaji',
    name: 'Ngaji Kids (Iqro)',
    hint: '5 tahap lentera & rekam bacaan',
    tag: 'Pos 3 · Lentera Iqro',
    color: '#7C3AED',
    deep: '#5B21B6',
    tint: '#F5F3FF',
    ring: 56,
    say: 'Ngaji Kids! Nyalakan lentera bacaan hijaiyah bertahap.',
  },
  {
    kind: 'modul',
    icon: 'bag',
    to: '/modul',
    name: 'Modul Pembelajaran',
    hint: 'Materi guru & bahan ajar lengkap',
    tag: 'Pos 4 · Perpustakaan',
    color: '#F97316',
    deep: '#C2410C',
    tint: '#FFF7ED',
    ring: 92,
    say: 'Modul Pembelajaran! Semua buku dan bahan ajar dari guru ada di sini.',
  },
];

const LEAGUES = [
  { name: 'Tunas', minXp: 0, outer: '#94A3B8', inner: '#64748B' },
  { name: 'Perunggu', minXp: 80, outer: '#EA904B', inner: '#B45309' },
  { name: 'Emas', minXp: 200, outer: '#FACC15', inner: '#D97706' },
  { name: 'Zamrud', minXp: 450, outer: '#34D399', inner: '#059669' },
  { name: 'Berlian', minXp: 800, outer: '#38BDF8', inner: '#0284C7' },
];

export const AGES: { v: AgeGroup; label: string; desc: string }[] = [
  { v: '4-5', label: '4–5 Tahun', desc: 'PAUD / TK Awal' },
  { v: '6-7', label: '6–7 Tahun', desc: 'TK Besar / SD 1' },
  { v: '8-9', label: '8–9 Tahun', desc: 'SD Kelas 2–3' },
];

export function ProfileForm({ onDone }: { onDone?: () => void }) {
  const u = useUserSession();
  const [name, setName] = useState(u?.name ?? '');
  const [avatar, setAvatar] = useState<string>(resolveAvatar(u?.avatar));
  const [age, setAge] = useState<AgeGroup>(u?.age ?? '6-7');

  return (
    <form
      className="profile-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        updateCurrentUserProfile({ name: name.trim(), avatar, age });
        speak(`Alhamdulillah, profil ${name.trim()} sudah diperbarui!`);
        onDone?.();
      }}
    >
      <label className="clean-field">
        <span>Nama Panggilan</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} required />
      </label>

      <div className="clean-field">
        <span>Pilih Teman Karakter</span>
        <div className="avatar-row">
          {AVATAR_LIST.map((a) => (
            <button
              type="button"
              key={a.id}
              className={`avatar-pick ${a.id === avatar ? 'is-on' : ''}`}
              onClick={() => setAvatar(a.id)}
              aria-pressed={a.id === avatar}
            >
              <AvatarArt id={a.id} size={40} />
              <small>{a.label.split(' ')[0]}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="clean-field">
        <span>Kelompok Usia</span>
        <div className="seg">
          {AGES.map((g) => (
            <button
              type="button"
              key={g.v}
              className={g.v === age ? 'is-on' : ''}
              onClick={() => setAge(g.v)}
              aria-pressed={g.v === age}
            >
              <strong>{g.label}</strong>
              <small>{g.desc}</small>
            </button>
          ))}
        </div>
      </div>

      <button className="btn btn-leaf" type="submit">
        Simpan Profil
      </button>
    </form>
  );
}

function greetingByHour() {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat Pagi';
  if (h < 15) return 'Selamat Siang';
  if (h < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

export default function Home() {
  const user = useUserSession();
  const admin = useAdminSession();
  const raport = useRaport();
  const settings = useSettings();
  const v = useVoice();

  const mine = user ? raport.filter((r) => r.profileId === user.id) : [];
  const totalStars = mine.reduce((a, r) => a + r.stars, 0);
  const gems = totalStars * 15 + (user ? 30 : 0);
  const xp = mine.reduce((a, r) => a + r.score, 0);
  const lastOne = mine[0];
  const uniqueBadges = Array.from(new Map(mine.filter((r) => r.badge).map((r) => [r.badge!, r.area])).entries());

  const activeLeagueIdx = LEAGUES.reduce((acc, lg, i) => (xp >= lg.minXp ? i : acc), 0);
  const activeLeague = LEAGUES[activeLeagueIdx];
  const nextLeague = LEAGUES[activeLeagueIdx + 1];
  const leaguePct = nextLeague
    ? Math.min(100, Math.round(((xp - activeLeague.minXp) / (nextLeague.minXp - activeLeague.minXp)) * 100))
    : 100;

  const greetText = user
    ? `Assalamu’alaikum! ${greetingByHour()} ${user.name.split(' ')[0]}! Yuk baca doa sebelum belajar lalu pilih pos petualangan favoritmu hari ini!`
    : `Assalamu’alaikum! Selamat datang di Taman Belajar Islami EduGrow! Masuk akun dulu yuk supaya kita bisa mulai bermain dan belajar!`;

  return (
    <div className="home-modern">
      {/* Vibrant Islamic Emerald-Turquoise Greeting Hero Banner */}
      <section className="sky-banner is-islamic-hero has-garland">
        <FestiveGarland />
        <div className="sky-banner-top">
          <div>
            <span className="sky-sub">
              {user ? `۞ Assalamu’alaikum · Sahabat Usia ${user.age} Tahun` : '۞ Assalamu’alaikum · Taman Belajar Anak Muslim'}
            </span>
            <h1 className="sky-greeting">
              {greetingByHour()}
              {user ? `, ${user.name.split(' ')[0]}!` : ', Sahabat Kecil!'}
            </h1>
          </div>

          <div className="sky-pills">
            <span className="stat-cap is-gem">
              <Icon name="gem" size={16} />
              <b>{user ? gems : 0}</b>
            </span>
            <span className="stat-cap is-heart">
              <Icon name="star" size={16} className="star-on" />
              <b>{user ? totalStars : 0}</b>
            </span>
          </div>
        </div>

        <div className="unit-banner-card">
          <div className="unit-icon-circle">
            <img src="/favicon.svg" alt="" width={30} height={30} />
          </div>
          <div className="unit-copy">
            <small>{user ? '✦ Misi Kebaikan Hari Ini' : '✦ Selamat Datang di EduGrow'}</small>
            <strong>
              {user
                ? 'Mulai dengan Bismillah, pilih pos belajar, dan kumpulkan bintang ilmu!'
                : 'Beranda dapat dilihat bebas — masuk akun untuk mulai latihan interaktif'}
            </strong>
          </div>
          {user ? (
            <button
              type="button"
              className={`unit-audio-btn ${v.speaking ? 'is-live' : ''}`}
              onClick={() => {
                chime('pop');
                speak(greetText);
              }}
              aria-label="Dengarkan sapaan ceria"
            >
              {v.speaking ? <SoundWaveBars active /> : <Icon name="sound" size={19} />}
            </button>
          ) : (
            <Link to="/masuk" className="btn btn-sun btn-sm">
              Masuk / Daftar
            </Link>
          )}
        </div>
      </section>

      {/* Natural 2-Column Feed + Colorful Islamic Sidebar */}
      <div className="park-layout">
        {/* LEFT MAIN COLUMN: Seamless Painterly Grand Mosque Courtyard & Proportionate Garden Trail */}
        <section className="scenic-park" aria-label="Peta Taman Belajar Islami">
          <div className="scenic-sky">
            <svg className="scenic-sky-svg" viewBox="0 0 860 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              <defs>
                <linearGradient id="home-sky-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7CCBFF" />
                  <stop offset="58%" stopColor="#CBEFFF" />
                  <stop offset="100%" stopColor="#FFF6D6" />
                </linearGradient>
                <linearGradient id="main-dome-gold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFF08A" />
                  <stop offset="48%" stopColor="#FACC15" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
                <linearGradient id="side-dome-teal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5EEAD4" />
                  <stop offset="100%" stopColor="#0D9488" />
                </linearGradient>
                <linearGradient id="marble-wall" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFFDF9" />
                  <stop offset="100%" stopColor="#FDE8D7" />
                </linearGradient>
              </defs>

              {/* Sky Backdrop & Warm Morning Sun Halo */}
              <rect width="860" height="250" fill="url(#home-sky-grad)" />
              <circle cx="430" cy="142" r="126" fill="#FFF9C4" opacity="0.48" />
              <circle cx="430" cy="142" r="88" fill="#FDE68A" opacity="0.35" />

              {/* Twinkling Golden Islamic Stars & Soft Clouds */}
              <g fill="#FBBF24" opacity="0.8">
                <path d="M168 34l1.8 4.4 4.4 1.8-4.4 1.8-1.8 4.4-1.8-4.4-4.4-1.8 4.4-1.8z" />
                <path d="M694 28l1.8 4.4 4.4 1.8-4.4 1.8-1.8 4.4-1.8-4.4-4.4-1.8 4.4-1.8z" />
              </g>
              <g className="cloud-drift" fill="#FFFFFF" opacity="0.92">
                <path d="M48 72h96a18 18 0 0 0 0-36 26 26 0 0 0-50-9 21 21 0 0 0-46 45z" />
                <path d="M680 64h90a16 16 0 0 0 0-32 24 24 0 0 0-46-8 19 19 0 0 0-44 40z" />
              </g>
              <g className="cloud-drift" stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.88">
                <path d="M236 58q6-7 12 0q6-7 12 0" />
                <path d="M604 48q5-6 10 0q5-6 10 0" />
              </g>

              {/* Soft Distant Garden Hills (Natural Depth Layering) */}
              <path d="M0 198Q160 156 340 186T700 180Q790 172 860 190V250H0Z" fill="#8CD97E" opacity="0.7" />
              <path d="M0 210Q220 176 430 192T860 196V250H0Z" fill="#68C759" />

              {/* Ornate Storybook Grand Mosque Complex (Ivory Marble, Ribbed Golden Dome & Turquoise Side Domes) */}
              <g transform="translate(245 28)">
                {/* Left & Right Slender Multi-Tier Minarets */}
                <g>
                  <rect x="18" y="54" width="20" height="118" rx="4" fill="url(#marble-wall)" stroke="#F3CBB2" strokeWidth="1.2" />
                  <rect x="14" y="80" width="28" height="6" rx="3" fill="#F4A28C" />
                  <rect x="15" y="114" width="26" height="5" rx="2.5" fill="#F4A28C" />
                  <rect x="24" y="90" width="8" height="15" rx="4" fill="#38BDF8" />
                  <path d="M16 56c0-12 5-20 12-25 7 5 12 13 12 25z" fill="url(#side-dome-teal)" />
                  <line x1="28" y1="23" x2="28" y2="31" stroke="#D97706" strokeWidth="2" />
                  <circle cx="28" cy="22" r="2.2" fill="#F59E00" />
                </g>
                <g>
                  <rect x="332" y="54" width="20" height="118" rx="4" fill="url(#marble-wall)" stroke="#F3CBB2" strokeWidth="1.2" />
                  <rect x="328" y="80" width="28" height="6" rx="3" fill="#F4A28C" />
                  <rect x="329" y="114" width="26" height="5" rx="2.5" fill="#F4A28C" />
                  <rect x="338" y="90" width="8" height="15" rx="4" fill="#38BDF8" />
                  <path d="M330 56c0-12 5-20 12-25 7 5 12 13 12 25z" fill="url(#side-dome-teal)" />
                  <line x1="342" y1="23" x2="342" y2="31" stroke="#D97706" strokeWidth="2" />
                  <circle cx="342" cy="22" r="2.2" fill="#F59E00" />
                </g>

                {/* Turquoise Side Domes */}
                <path d="M60 114c0-20 13-33 30-39 17 6 30 19 30 39z" fill="url(#side-dome-teal)" />
                <path d="M72 106c4-11 9-18 18-23" stroke="#99F6E4" strokeWidth="3" strokeLinecap="round" fill="none" />
                <circle cx="90" cy="71" r="2.5" fill="#FBBF24" />

                <path d="M250 114c0-20 13-33 30-39 17 6 30 19 30 39z" fill="url(#side-dome-teal)" />
                <path d="M262 106c4-11 9-18 18-23" stroke="#99F6E4" strokeWidth="3" strokeLinecap="round" fill="none" />
                <circle cx="280" cy="71" r="2.5" fill="#FBBF24" />

                {/* Main Grand Ribbed Golden Dome + Crescent Moon Finial */}
                <rect x="126" y="98" width="118" height="14" rx="4" fill="#1E3A5F" />
                <path d="M120 102c0-36 27-59 65-70 38 11 65 34 65 70z" fill="url(#main-dome-gold)" />
                <path d="M156 100c3-28 13-48 29-62M214 100c-3-28-13-48-29-62" stroke="#F59E0B" strokeWidth="1.6" fill="none" opacity="0.45" />
                <path d="M140 88c9-22 22-37 44-47" stroke="#FFFBEB" strokeWidth="5.5" strokeLinecap="round" fill="none" opacity="0.85" />
                <line x1="185" y1="16" x2="185" y2="32" stroke="#B45309" strokeWidth="3" />
                <path d="M185 4a8.5 8.5 0 1 0 7.5 12A6.8 6.8 0 1 1 185 4z" fill="#F59E0B" />

                {/* Sanctuary Ivory & Rose-Sandstone Arcade Facade */}
                <rect x="44" y="110" width="282" height="64" rx="6" fill="url(#marble-wall)" stroke="#F3CBB2" strokeWidth="1.5" />
                <rect x="40" y="107" width="290" height="7" rx="3.5" fill="#F4A28C" />

                {/* Central Grand Mihrab Portal & Side Glowing Arched Windows */}
                <rect x="153" y="104" width="64" height="70" rx="5" fill="#FFFDF9" stroke="#F3CBB2" strokeWidth="1.4" />
                <path d="M163 174v-32c0-13 10-22 22-22s22 9 22 22v32z" fill="#1E40AF" />
                <path d="M170 174v-26c0-9 6.7-15 15-15s15 6 15 15v26z" fill="#FDE047" />

                {[74, 114, 256, 296].map((cx) => (
                  <g key={cx}>
                    <path d={`M${cx - 12} 166v-23c0-8 5.4-13 12-13s12 5 12 13v23z`} fill="#38BDF8" />
                    <path d={`M${cx - 7} 166v-18c0-4.5 3.1-8 7-8s7 3.5 7 8v18z`} fill="#BAE6FD" />
                  </g>
                ))}

                {/* Soft Botanical Courtyard Hedges Grounding the Mosque Base Naturally */}
                <g fill="#3DA334">
                  <circle cx="52" cy="172" r="13" />
                  <circle cx="74" cy="174" r="11" />
                  <circle cx="136" cy="174" r="10" />
                  <circle cx="234" cy="174" r="10" />
                  <circle cx="296" cy="174" r="11" />
                  <circle cx="318" cy="172" r="13" />
                </g>
              </g>

              {/* Framing Lush Multi-Puff Courtyard Trees Left & Right */}
              <g>
                <path d="M84 152h18l4 56H80z" fill="#7C4D2B" />
                <circle cx="58" cy="138" r="28" fill="#2E8B28" />
                <circle cx="122" cy="142" r="25" fill="#2E8B28" />
                <circle cx="90" cy="116" r="36" fill="#46B83D" />
                <circle cx="78" cy="106" r="20" fill="#70DC64" opacity="0.65" />

                <path d="M758 150h18l4 58h-26z" fill="#7C4D2B" />
                <circle cx="734" cy="140" r="26" fill="#2E8B28" />
                <circle cx="798" cy="138" r="28" fill="#2E8B28" />
                <circle cx="766" cy="114" r="37" fill="#46B83D" />
                <circle cx="754" cy="104" r="20" fill="#70DC64" opacity="0.65" />
              </g>

              {/* Seamless Foreground Meadow Hill + Tapering Perspective Walkway from Mosque Gate! */}
              <path d="M0 202Q215 186 430 196T860 196V252H0Z" fill="#52BF43" />
              {/* Perspective Pathway Emerging Smoothly from the Mosque Gate into the Turf Below */}
              <path d="M404 198h52l26 54H378z" fill="#8C6A48" />
              <path d="M410 198h40l21 54h-82z" fill="#C4A482" />
            </svg>

            {/* Kak Zidan & Kak Aisyah Grounded Naturally on Left & Right Meadow Knolls Flanking the Plaza! */}
            <div className="park-mascot-entry is-flanking">
              <div className="mascot-knoll">
                <Mascot character="zidan" mood="cheer" talking={v.speaking} size={92} />
              </div>
              <div className="mascot-knoll">
                <Mascot character="aisyah" mood="happy" talking={v.speaking} size={88} />
              </div>
            </div>
          </div>

          <div className="scenic-turf">
            {/* IMPORTANT: preserveAspectRatio="xMidYMid slice" prevents ANY bush/flower/lantern pancake distortion! */}
            <svg className="winding-road-svg" viewBox="0 0 800 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              {/* Subtle Rolling Grass Light Contours */}
              <ellipse cx="400" cy="140" rx="360" ry="95" fill="#5ECA4E" opacity="0.45" />
              <ellipse cx="380" cy="460" rx="390" ry="110" fill="#3B9C2F" opacity="0.35" />

              {/* Winding 3D Beveled Sandstone & Earth Garden Trail (Connects seamlessly with top x=400!) */}
              <path
                d="M400 -10 C 400 75, 255 105, 265 185 C 275 268, 535 282, 525 362 C 515 442, 265 462, 275 540 C 284 598, 395 615, 400 655"
                fill="none"
                stroke="#7C5D3F"
                strokeWidth="104"
                strokeLinecap="round"
              />
              <path
                d="M400 -10 C 400 75, 255 105, 265 185 C 275 268, 535 282, 525 362 C 515 442, 265 462, 275 540 C 284 598, 395 615, 400 655"
                fill="none"
                stroke="#C4A482"
                strokeWidth="86"
                strokeLinecap="round"
              />
              <path
                d="M400 -10 C 400 75, 255 105, 265 185 C 275 268, 535 282, 525 362 C 515 442, 265 462, 275 540 C 284 598, 395 615, 400 655"
                fill="none"
                stroke="#DFC5A7"
                strokeWidth="4.5"
                strokeDasharray="12 18"
                strokeLinecap="round"
              />

              {/* Proportionate Multi-Puff Flowering Garden Shrubs (100% Round & Natural!) */}
              <g transform="translate(118 165)">
                <ellipse cx="0" cy="18" rx="44" ry="11" fill="#256F1E" opacity="0.28" />
                <circle cx="-20" cy="4" r="20" fill="#2F8E26" />
                <circle cx="22" cy="5" r="19" fill="#2F8E26" />
                <circle cx="0" cy="-4" r="25" fill="#4CD03E" />
                <circle cx="-6" cy="-11" r="13" fill="#82EF75" opacity="0.6" />
                <circle cx="-16" cy="4" r="4" fill="#FF7597" />
                <circle cx="14" cy="-2" r="4" fill="#FFE066" />
                <circle cx="3" cy="9" r="3.5" fill="#FFFFFF" />
              </g>

              <g transform="translate(676 235)">
                <ellipse cx="0" cy="18" rx="46" ry="11" fill="#256F1E" opacity="0.28" />
                <circle cx="-22" cy="4" r="21" fill="#2F8E26" />
                <circle cx="22" cy="5" r="20" fill="#2F8E26" />
                <circle cx="0" cy="-5" r="26" fill="#4CD03E" />
                <circle cx="-7" cy="-12" r="14" fill="#82EF75" opacity="0.6" />
                <circle cx="-12" cy="3" r="4" fill="#FFE066" />
                <circle cx="16" cy="2" r="4" fill="#FF7597" />
              </g>

              <g transform="translate(126 470)">
                <ellipse cx="0" cy="18" rx="44" ry="11" fill="#256F1E" opacity="0.28" />
                <circle cx="-20" cy="4" r="20" fill="#2F8E26" />
                <circle cx="21" cy="5" r="19" fill="#2F8E26" />
                <circle cx="0" cy="-4" r="25" fill="#4CD03E" />
                <circle cx="-14" cy="2" r="4" fill="#FFF3BF" />
                <circle cx="14" cy="4" r="4" fill="#FF7597" />
              </g>

              <g transform="translate(664 535)">
                <ellipse cx="0" cy="16" rx="40" ry="10" fill="#256F1E" opacity="0.28" />
                <circle cx="-18" cy="3" r="18" fill="#2F8E26" />
                <circle cx="18" cy="4" r="17" fill="#2F8E26" />
                <circle cx="0" cy="-4" r="22" fill="#4CD03E" />
                <circle cx="-10" cy="3" r="3.8" fill="#FF7597" />
                <circle cx="11" cy="-2" r="3.8" fill="#FFE066" />
              </g>

              {/* Glowing Islamic Garden Fanous Lamp Posts along the Courtyard Path! */}
              <g transform="translate(612 96)">
                <ellipse cx="0" cy="56" rx="14" ry="4.5" fill="#256F1E" opacity="0.3" />
                <rect x="-2.5" y="14" width="5" height="42" rx="2" fill="#1E3A2F" />
                <path d="M-9 14c0-5 4-8 9-8s9 3 9 8z" fill="#D97706" />
                <rect x="-8" y="14" width="16" height="16" rx="4" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.5" />
                <circle cx="0" cy="22" r="16" fill="#FEF08A" opacity="0.24" />
              </g>

              <g transform="translate(186 320)">
                <ellipse cx="0" cy="56" rx="14" ry="4.5" fill="#256F1E" opacity="0.3" />
                <rect x="-2.5" y="14" width="5" height="42" rx="2" fill="#1E3A2F" />
                <path d="M-9 14c0-5 4-8 9-8s9 3 9 8z" fill="#D97706" />
                <rect x="-8" y="14" width="16" height="16" rx="4" fill="#FEF08A" stroke="#F59E0B" strokeWidth="1.5" />
                <circle cx="0" cy="22" r="16" fill="#FEF08A" opacity="0.24" />
              </g>

              {/* Natural Rounded Garden Stepping Pebbles & Grass Tufts */}
              <ellipse cx="566" cy="156" rx="12" ry="7" fill="#D6C1A7" />
              <ellipse cx="585" cy="164" rx="8" ry="5" fill="#C2AA8E" />
              <ellipse cx="222" cy="390" rx="11" ry="6.5" fill="#D6C1A7" />
              <path d="M645 385l-4-10m4 10l2-12m-2 12l6-8" stroke="#2D8625" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M155 260l-4-10m4 10l2-12m-2 12l6-8" stroke="#2D8625" strokeWidth="2.5" strokeLinecap="round" />
            </svg>

            <ol className="path-nodes">
              {STOPS.map((s, idx) => {
                const targetUrl = user ? s.to : `/masuk?next=${encodeURIComponent(s.to)}`;
                const align = idx % 2 === 0 ? 'is-left' : 'is-right';
                return (
                  <li key={s.kind} className={`path-step ${align}`}>
                    <Link
                      to={targetUrl}
                      className="path-node-card"
                      style={
                        {
                          '--node-c': s.color,
                          '--node-deep': s.deep,
                          '--node-tint': s.tint,
                        } as React.CSSProperties
                      }
                      onClick={() => chime('pop')}
                      onMouseEnter={() => speak(s.say)}
                      onFocus={() => speak(s.say)}
                    >
                      <div className="node-medallion">
                        <svg className="node-ring" viewBox="0 0 88 88" aria-hidden="true">
                          <circle cx="44" cy="44" r="39" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="6" />
                          <circle
                            cx="44"
                            cy="44"
                            r="39"
                            fill="none"
                            stroke="#FFE066"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={`${(s.ring / 100) * 245} 245`}
                            transform="rotate(-90 44 44)"
                          />
                        </svg>
                        <div className="node-circle">
                          <Icon name={s.icon} size={29} />
                          {!user && (
                            <span className="node-lock-pill" title="Masuk untuk membuka">
                              <Icon name="lock" size={11} />
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="node-caption">
                        <PlaceArt kind={s.kind} size={62} />
                        <div className="node-copy">
                          <span className="node-pos-pill">{s.tag}</span>
                          <strong>{s.name}</strong>
                          <small>{s.hint}</small>
                          <span className="node-guest-cta">{user ? 'Mulai Belajar →' : 'Masuk untuk mulai →'}</span>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* RIGHT SIDEBAR: Colorful Islamic Storybook Cards */}
        <aside className="park-sidebar">
          {!user && (
            <div className="clean-card guest-gate-card is-colorful-gate">
              <div className="gate-head">
                <span className="pill-tag is-sky">✦ Mulai Petualangan</span>
                <h2>Masuk untuk Membuka Fitur</h2>
                <p>
                  Simpan bintang XP, latihan kamera Salat Kids, rekaman Iqro, dan Raport Anak secara otomatis.
                </p>
              </div>
              <div className="gate-btns">
                <Link to="/masuk" className="btn btn-leaf">
                  Masuk Siswa
                </Link>
                <Link to="/masuk?mode=register" className="btn btn-white">
                  Daftar Baru
                </Link>
              </div>
              <div className="gate-admin-link">
                <span>Pendidik / Pengelola?</span>
                <Link to={admin ? '/admin' : '/masuk?role=admin'}>
                  {admin ? 'Dashboard Admin →' : 'Login Admin →'}
                </Link>
              </div>
            </div>
          )}

          {/* Interactive Islamic Daily Du'a Before Studying Card */}
          <div className="clean-card doa-daily-card">
            <div className="doa-card-top">
              <span className="doa-kicker">۞ Doa Sebelum Belajar</span>
              <button
                type="button"
                className="doa-play-pill"
                onClick={() => {
                  chime('pop');
                  speak(' رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا ', {
                    lang: 'ar-SA',
                    rate: 0.78,
                    fallback: 'Rabbi zidnii ilman, warzuqnii fahman. Ya Allah, tambahkanlah ilmuku dan berilah aku pemahaman.',
                  });
                }}
              >
                <Icon name="sound" size={14} /> Dengar Doa
              </button>
            </div>
            <p className="doa-ar" lang="ar" dir="rtl">
              رَبِّ زِدْنِي عِلْمًا وَارْزُقْنِي فَهْمًا
            </p>
            <small className="doa-lat">“Rabbi zidnī ‘ilman warzuqnī fahman”</small>
            <small className="doa-arti">Artinya: Ya Allah, tambahkanlah ilmuku dan karuniakanlah kepadaku pemahaman.</small>
          </div>

          {/* Golden Royal League Card */}
          <div className="clean-card league-card is-royal-gold">
            <div className="league-head">
              <div>
                <small>🏆 Peringkat Semangat</small>
                <h2>Liga {activeLeague.name}</h2>
              </div>
              <span className="pill-tag is-warm">
                <Icon name="bolt" size={14} /> {xp} XP
              </span>
            </div>

            <div className="league-shields" aria-label="Tingkatan piala perisai">
              {LEAGUES.map((lg, i) => {
                const unlocked = user ? i <= activeLeagueIdx : i === 0;
                const current = i === activeLeagueIdx && !!user;
                return (
                  <div
                    key={lg.name}
                    className={`shield-slot ${current ? 'is-current' : ''} ${unlocked ? 'is-open' : 'is-locked'}`}
                    title={`${lg.name} (${lg.minXp} XP)`}
                  >
                    <svg width={current ? 48 : 38} height={current ? 54 : 44} viewBox="0 0 48 52" aria-hidden="true">
                      <path
                        d="M8 9c0-2.5 2-4.5 4.5-4.5h23C38 4.5 40 6.5 40 9v13c0 11.5-8 18.5-16 21-8-2.5-16-9.5-16-21z"
                        fill={unlocked ? lg.outer : '#E2E8F0'}
                      />
                      <path
                        d="M13 11h22v10c0 8.2-5.5 13.5-11 15.5-5.5-2-11-7.3-11-15.5z"
                        fill={unlocked ? lg.inner : '#CBD5E1'}
                      />
                      {unlocked ? (
                        <path d="M24 14l2.7 6.3L33 23l-6.3 2.7L24 32l-2.7-6.3L15 23l6.3-2.7z" fill="#FFF9DB" />
                      ) : (
                        <rect x="20" y="19" width="8" height="7" rx="2" fill="#94A3B8" />
                      )}
                    </svg>
                    <small>{lg.name}</small>
                  </div>
                );
              })}
            </div>

            {nextLeague && (
              <div className="league-progress">
                <div className="lp-track">
                  <div className="lp-fill" style={{ width: `${leaguePct}%` }} />
                </div>
                <small>
                  {nextLeague.minXp - xp} XP lagi menuju <strong>Liga {nextLeague.name}</strong>!
                </small>
              </div>
            )}
          </div>

          {user && (
            <div className="clean-card activity-card is-emerald-card">
              <div className="league-head">
                <div>
                  <small>🌟 Capaian Terakhir</small>
                  <h2>Raport & Medali</h2>
                </div>
                <AvatarArt id={user.avatar} size={42} />
              </div>

              {lastOne ? (
                <div className="recent-box">
                  <div>
                    <strong>{lastOne.title}</strong>
                    <span>Skor {lastOne.score}/100</span>
                  </div>
                  <Stars n={lastOne.stars} size={20} />
                </div>
              ) : (
                <p className="muted-copy">Belum ada latihan hari ini. Yuk mulai dari salah satu pos di samping!</p>
              )}

              {uniqueBadges.length > 0 && (
                <div className="seal-wrap">
                  {uniqueBadges.map(([label, area]) => (
                    <StickerSeal key={label} label={label} area={area} size={28} />
                  ))}
                </div>
              )}

              <Link to="/profil" className="btn btn-leaf btn-sm">
                Buka Buku Raport Lengkap
              </Link>
            </div>
          )}

          <div className="clean-card info-mini-card is-lavender-card">
            <strong>🕌 Pendampingan Orang Tua & Guru</strong>
            <p>
              {settings.teacher} · {settings.address}
            </p>
            <div className="info-mini-links">
              <a href={`https://wa.me/${settings.phone.replace(/\D/g, '')}`}>WA: {settings.phone}</a>
              <Link to={admin ? '/admin' : '/masuk?role=admin'}>Portal Admin →</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
