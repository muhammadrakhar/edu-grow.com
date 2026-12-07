import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mascot } from '../components/Mascot';
import { PlaceArt, type PlaceKind } from '../components/PlaceArt';
import { AvatarArt, AVATAR_LIST, resolveAvatar, StickerSeal } from '../components/ArtBadges';
import { Icon, type IconName } from '../components/Icon';
import { Stars } from '../components/Tunas';
import { useRaport, useSettings, type AgeGroup } from '../lib/store';
import { updateCurrentUserProfile, useAdminSession, useUserSession } from '../lib/auth';
import { speak, useVoice } from '../lib/voice';

const STOPS: {
  kind: PlaceKind;
  icon: IconName;
  to: string;
  name: string;
  hint: string;
  color: string;
  ring: number;
  say: string;
}[] = [
  {
    kind: 'calistung',
    icon: 'abc',
    to: '/calistung',
    name: 'Taman Calistung',
    hint: 'Baca, Tulis & Hitung (3 Mode)',
    color: '#34C759',
    ring: 75,
    say: 'Taman Calistung! Ayo membaca, menulis di kanvas, dan berhitung bersama!',
  },
  {
    kind: 'shalat',
    icon: 'mosque',
    to: '/shalat',
    name: 'Masjid Shalat Kids',
    hint: 'Alur Niat → Salam & Kamera AI',
    color: '#22B8A7',
    ring: 60,
    say: 'Masjid Shalat Kids! Kita praktek gerakan shalat langsung dari takbir sampai salam.',
  },
  {
    kind: 'ngaji',
    icon: 'lantern',
    to: '/ngaji',
    name: 'Lentera Ngaji Iqro',
    hint: '5 Jilid Bertahap & Rekam Suara',
    color: '#8465FF',
    ring: 45,
    say: 'Lentera Ngaji Iqro! Nyalakan lentera bacaan hijaiyah bertahap.',
  },
  {
    kind: 'modul',
    icon: 'bag',
    to: '/modul',
    name: 'Rak Modul & Bahan Ajar',
    hint: 'Materi Guru & Platform Klien',
    color: '#FF952B',
    ring: 90,
    say: 'Rak Modul Pembelajaran! Semua buku dan bahan ajar dari guru ada di sini.',
  },
];

const LEAGUES = [
  { name: 'Tunas Muda', minXp: 0, outer: '#B8C4D4', inner: '#8C9BB0' },
  { name: 'Perunggu', minXp: 80, outer: '#D98A4E', inner: '#AD622B' },
  { name: 'Liga Emas', minXp: 200, outer: '#FFD13B', inner: '#EE9B00' },
  { name: 'Zamrud', minXp: 450, outer: '#39D376', inner: '#1F9D55' },
  { name: 'Berlian', minXp: 800, outer: '#52B7FF', inner: '#1E88E5' },
];

export const AGES: { v: AgeGroup; label: string; desc: string }[] = [
  { v: '4-5', label: '4–5 Tahun', desc: 'PAUD / TK Awal' },
  { v: '6-7', label: '6–7 Tahun', desc: 'TK Besar / SD Kelas 1' },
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
        speak(`Profil ${name.trim()} sudah diperbarui!`);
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
              <AvatarArt id={a.id} size={44} />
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

      <button className="btn btn-big btn-leaf" type="submit">
        Simpan Perubahan Profil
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

  const greetText = user
    ? `${greetingByHour()}, ${user.name.split(' ')[0]}! Pilih pos di jalan taman untuk mulai bermain dan belajar.`
    : `${greetingByHour()}! Selamat datang di Taman Belajar EduGrow. Jelajahi petanya, lalu masuk akun untuk mulai bermain!`;

  return (
    <div className="home-modern">
      {/* Top Sky Greeting & Unit Card (clean modern app feel) */}
      <section className="sky-banner">
        <div className="sky-banner-top">
          <div>
            <span className="sky-sub">
              {user ? `Kelompok Usia ${user.age} Tahun · Taman EduGrow` : 'Mode Pratinjau Tamu · EduGrow Indonesia'}
            </span>
            <h1 className="sky-greeting">
              {greetingByHour()}
              {user ? `, ${user.name.split(' ')[0]}!` : '!'}
            </h1>
          </div>

          <div className="sky-pills">
            <span className="stat-cap is-gem">
              <Icon name="gem" size={17} />
              <b>{user ? gems : 0}</b>
            </span>
            <span className="stat-cap is-heart">
              <Icon name="star" size={17} className="star-on" />
              <b>{user ? totalStars : 0}</b>
            </span>
          </div>
        </div>

        <div className="unit-banner-card">
          <div className="unit-icon-circle">
            <img src="/favicon.svg" alt="" width={34} height={34} />
          </div>
          <div className="unit-copy">
            <small>{user ? 'Jalur Belajar Aktif' : 'Akses Fitur Lengkap'}</small>
            <strong>
              {user
                ? 'Taman Tumbuh Ceria: Calistung, Shalat & Iqro'
                : 'Masuk untuk membuka latihan interaktif & menyimpan Raport'}
            </strong>
          </div>
          {user ? (
            <button
              type="button"
              className="unit-audio-btn"
              onClick={() => speak(greetText)}
              aria-label="Dengarkan sapaan Kak Tunas"
            >
              <Icon name="sound" size={20} />
            </button>
          ) : (
            <Link to="/masuk" className="btn btn-leaf btn-sm">
              Masuk / Daftar
            </Link>
          )}
        </div>
      </section>

      {/* Main 2-Column Modern Dashboard: Scenic Park Path (Left) + Golden League & Progress (Right) */}
      <div className="park-layout">
        {/* LEFT: Scenic Illustrated Park with Winding 3D Earth Footpath & Circular Nodes */}
        <section className="scenic-park" aria-label="Peta Jalur Belajar">
          {/* Sky & Clouds Horizon */}
          <div className="scenic-sky">
            <svg className="scenic-sky-svg" viewBox="0 0 800 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              {/* Soft Fluffy Clouds */}
              <g className="cloud-drift" fill="#FFFFFF" opacity="0.92">
                <path d="M55 72h92a19 19 0 0 0 0-38 27 27 0 0 0-51-9 21 21 0 0 0-41 47z" />
                <path d="M560 58h86a17 17 0 0 0 0-34 24 24 0 0 0-46-8 19 19 0 0 0-40 42z" />
                <path d="M330 92h64a13 13 0 0 0 0-26 19 19 0 0 0-36-6 15 15 0 0 0-28 32z" opacity="0.7" />
              </g>
              {/* Distant Park Trees */}
              <g>
                <rect x="86" y="138" width="14" height="44" rx="4" fill="#7D4E2D" />
                <ellipse cx="66" cy="134" rx="28" ry="22" fill="#4EB63E" />
                <ellipse cx="116" cy="136" rx="26" ry="20" fill="#45A636" />
                <ellipse cx="92" cy="116" rx="38" ry="28" fill="#6AD457" />

                <rect x="684" y="132" width="16" height="50" rx="4" fill="#7D4E2D" />
                <ellipse cx="662" cy="130" rx="30" ry="24" fill="#45A636" />
                <ellipse cx="714" cy="132" rx="28" ry="22" fill="#4EB63E" />
                <ellipse cx="690" cy="110" rx="42" ry="30" fill="#6AD457" />
              </g>
              {/* Wooden Park Fence along the meadow horizon */}
              <g fill="#8F5934">
                <rect x="150" y="156" width="500" height="7" rx="3.5" />
                <rect x="150" y="170" width="500" height="6" rx="3" fill="#784827" />
                {[170, 235, 300, 365, 430, 495, 560, 625].map((x) => (
                  <rect key={x} x={x} y="144" width="11" height="40" rx="4" />
                ))}
              </g>
              {/* Rolling Green Meadow Crest */}
              <path d="M0 182Q200 164 400 178T800 176V215H0Z" fill="#58C347" />
            </svg>

            {/* Kak Tunas waving right at the entrance of the park trail! */}
            <div className="park-mascot-entry">
              <Mascot mood="cheer" talking={v.speaking} size={108} />
            </div>
          </div>

          {/* Green Meadow Turf with Winding 3D Earth Path & Interactive Nodes */}
          <div className="scenic-turf">
            <svg className="winding-road-svg" viewBox="0 0 500 680" preserveAspectRatio="none" aria-hidden="true">
              {/* Decorative meadow pebbles & layered round bushes */}
              <ellipse cx="76" cy="170" rx="46" ry="30" fill="#3FA131" />
              <ellipse cx="76" cy="160" rx="42" ry="26" fill="#6FE05B" />
              <ellipse cx="428" cy="340" rx="50" ry="32" fill="#3FA131" />
              <ellipse cx="428" cy="330" rx="45" ry="27" fill="#6FE05B" />
              <ellipse cx="72" cy="520" rx="48" ry="30" fill="#3FA131" />
              <ellipse cx="72" cy="510" rx="43" ry="25" fill="#6FE05B" />
              <rect x="385" y="130" width="22" height="15" rx="6" fill="#D5BE9F" />
              <rect x="108" y="340" width="18" height="13" rx="5" fill="#D5BE9F" />
              <rect x="392" y="545" width="24" height="15" rx="6" fill="#D5BE9F" />

              {/* 3D Beveled Park Footpath (outer wood border -> warm earth road -> subtle center track) */}
              <path
                d="M250 10 C 250 95, 155 120, 165 200 C 175 280, 340 295, 335 375 C 330 455, 165 475, 175 555 C 182 615, 250 640, 250 680"
                fill="none"
                stroke="#7D6043"
                strokeWidth="92"
                strokeLinecap="round"
              />
              <path
                d="M250 10 C 250 95, 155 120, 165 200 C 175 280, 340 295, 335 375 C 330 455, 165 475, 175 555 C 182 615, 250 640, 250 680"
                fill="none"
                stroke="#B29373"
                strokeWidth="76"
                strokeLinecap="round"
              />
              <path
                d="M250 10 C 250 95, 155 120, 165 200 C 175 280, 340 295, 335 375 C 330 455, 165 475, 175 555 C 182 615, 250 640, 250 680"
                fill="none"
                stroke="#C6A98A"
                strokeWidth="4"
                strokeDasharray="12 16"
                strokeLinecap="round"
              />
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
                      onMouseEnter={() => speak(s.say)}
                      onFocus={() => speak(s.say)}
                    >
                      <div className="node-medallion" style={{ '--node-c': s.color } as React.CSSProperties}>
                        <svg className="node-ring" viewBox="0 0 88 88" aria-hidden="true">
                          <circle cx="44" cy="44" r="39" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="6" />
                          <circle
                            cx="44"
                            cy="44"
                            r="39"
                            fill="none"
                            stroke="#FFFFFF"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={`${(s.ring / 100) * 245} 245`}
                            transform="rotate(-90 44 44)"
                          />
                        </svg>
                        <div className="node-circle">
                          <Icon name={s.icon} size={30} />
                          {!user && (
                            <span className="node-lock-pill" title="Wajib login untuk membuka fitur">
                              <Icon name="lock" size={12} />
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="node-caption">
                        <PlaceArt kind={s.kind} size={74} />
                        <div>
                          <strong>{s.name}</strong>
                          <small>{s.hint}</small>
                          {!user && <span className="node-guest-cta">Masuk untuk mulai →</span>}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* RIGHT: Golden League Shield Trophies, Quick Auth / Student Progress & Stickers */}
        <aside className="park-sidebar">
          {/* Guest Auth Gate Card (shown when visitor hasn't logged in yet) */}
          {!user && (
            <div className="clean-card guest-gate-card">
              <div className="gate-head">
                <span className="pill-tag is-sky">Akses Penuh EduGrow</span>
                <h2>Siap Mulai Petualangan?</h2>
                <p>
                  Beranda ini dapat dijelajahi bebas. Untuk membuka latihan <strong>Calistung</strong>,{' '}
                  <strong>Shalat Kids (Kamera AI)</strong>, <strong>Ngaji Iqro</strong>, dan menyimpan <strong>Raport Anak</strong>,
                  silakan masuk atau daftar akun terlebih dahulu.
                </p>
              </div>
              <div className="gate-btns">
                <Link to="/masuk" className="btn btn-leaf btn-big">
                  Masuk Akun Siswa
                </Link>
                <Link to="/masuk?mode=register" className="btn btn-white btn-big">
                  Daftar Siswa Baru
                </Link>
              </div>
              <div className="gate-admin-link">
                <span>Anda Pendidik / Pengelola?</span>
                <Link to={admin ? '/admin' : '/masuk?role=admin'}>
                  {admin ? 'Buka Dashboard Admin →' : 'Login Portal Admin →'}
                </Link>
              </div>
            </div>
          )}

          {/* Golden League Shield Card (inspired directly by reference right screen!) */}
          <div className="clean-card league-card">
            <div className="league-head">
              <div>
                <small>Pencapaian Mingguan</small>
                <h2>{activeLeague.name}</h2>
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
                  <div key={lg.name} className={`shield-slot ${current ? 'is-current' : ''} ${unlocked ? 'is-open' : 'is-locked'}`} title={`${lg.name} (${lg.minXp} XP)`}>
                    <svg width={current ? 58 : 44} height={current ? 64 : 50} viewBox="0 0 48 52" aria-hidden="true">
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
          </div>

          {/* Student Last Activity & Trophy Stickers (when logged in) */}
          {user && (
            <div className="clean-card activity-card">
              <div className="league-head">
                <div>
                  <small>Progres Anak</small>
                  <h2>Raport & Koleksi Piala</h2>
                </div>
                <AvatarArt id={user.avatar} size={44} />
              </div>

              {lastOne ? (
                <div className="recent-box">
                  <div>
                    <strong>{lastOne.title}</strong>
                    <span>Skor terakhir {lastOne.score}/100</span>
                  </div>
                  <Stars n={lastOne.stars} size={24} />
                </div>
              ) : (
                <p className="muted-copy">Belum ada sesi hari ini. Yuk pilih satu pos di jalur taman!</p>
              )}

              {uniqueBadges.length > 0 && (
                <div className="seal-wrap">
                  {uniqueBadges.map(([label, area]) => (
                    <StickerSeal key={label} label={label} area={area} size={32} />
                  ))}
                </div>
              )}

              <Link to="/profil" className="btn btn-sky">
                Lihat Raport Lengkap & Cetak PDF
              </Link>
            </div>
          )}

          {/* Educator & Parent Contact Card */}
          <div className="clean-card info-mini-card">
            <strong>Pendampingan Orang Tua & Guru</strong>
            <p>
              {settings.teacher} · {settings.address}
            </p>
            <div className="info-mini-links">
              <a href={`https://wa.me/${settings.phone.replace(/\D/g, '')}`}>{settings.phone}</a>
              <Link to={admin ? '/admin' : '/masuk?role=admin'}>Portal Admin</Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
