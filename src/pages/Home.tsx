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
    name: 'Calistung Ceria',
    hint: 'Baca, tulis di kanvas & berhitung',
    color: '#34C759',
    ring: 75,
    say: 'Calistung Ceria! Ayo membaca, menulis di kanvas, dan berhitung bersama!',
  },
  {
    kind: 'shalat',
    icon: 'mosque',
    to: '/shalat',
    name: 'Shalat Kids',
    hint: 'Praktik berurutan & kamera AI',
    color: '#22B8A7',
    ring: 60,
    say: 'Shalat Kids! Kita praktek gerakan shalat langsung dari takbir sampai salam.',
  },
  {
    kind: 'ngaji',
    icon: 'lantern',
    to: '/ngaji',
    name: 'Ngaji Kids (Iqro)',
    hint: '5 tahap lentera & rekam bacaan',
    color: '#8465FF',
    ring: 45,
    say: 'Ngaji Kids! Nyalakan lentera bacaan hijaiyah bertahap.',
  },
  {
    kind: 'modul',
    icon: 'bag',
    to: '/modul',
    name: 'Modul Pembelajaran',
    hint: 'Materi guru & bahan ajar lengkap',
    color: '#FF952B',
    ring: 90,
    say: 'Modul Pembelajaran! Semua buku dan bahan ajar dari guru ada di sini.',
  },
];

const LEAGUES = [
  { name: 'Tunas', minXp: 0, outer: '#B8C4D4', inner: '#8C9BB0' },
  { name: 'Perunggu', minXp: 80, outer: '#D98A4E', inner: '#AD622B' },
  { name: 'Emas', minXp: 200, outer: '#FFD13B', inner: '#EE9B00' },
  { name: 'Zamrud', minXp: 450, outer: '#39D376', inner: '#1F9D55' },
  { name: 'Berlian', minXp: 800, outer: '#52B7FF', inner: '#1E88E5' },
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

  const greetText = user
    ? `${greetingByHour()}, ${user.name.split(' ')[0]}! Pilih kegiatan belajar yang kamu suka hari ini.`
    : `${greetingByHour()}! Selamat datang di EduGrow. Masuk akun dulu yuk untuk mulai berlatih!`;

  return (
    <div className="home-modern">
      {/* Compact Greeting & Unit Header */}
      <section className="sky-banner">
        <div className="sky-banner-top">
          <div>
            <span className="sky-sub">
              {user ? `Usia ${user.age} Tahun · Ruang Belajar Anak` : 'Pratinjau Tamu · EduGrow Indonesia'}
            </span>
            <h1 className="sky-greeting">
              {greetingByHour()}
              {user ? `, ${user.name.split(' ')[0]}!` : '!'}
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
            <small>{user ? 'Misi Hari Ini' : 'Selamat Datang di EduGrow'}</small>
            <strong>
              {user
                ? 'Pilih pos di Taman Belajar untuk mengumpulkan bintang!'
                : 'Beranda dapat dilihat bebas — masuk akun untuk mulai latihan'}
            </strong>
          </div>
          {user ? (
            <button
              type="button"
              className="unit-audio-btn"
              onClick={() => speak(greetText)}
              aria-label="Dengarkan sapaan Kak Tunas"
            >
              <Icon name="sound" size={19} />
            </button>
          ) : (
            <Link to="/masuk" className="btn btn-leaf btn-sm">
              Masuk / Daftar
            </Link>
          )}
        </div>
      </section>

      {/* Natural 2-Column Feed + Sticky Sidebar (align-items: start — zero artificial stretching!) */}
      <div className="park-layout">
        {/* LEFT MAIN COLUMN: Scenic Park Path + Feature Cards */}
        <section className="scenic-park" aria-label="Jalur Taman Belajar">
          <div className="scenic-sky">
            <svg className="scenic-sky-svg" viewBox="0 0 760 165" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              <g className="cloud-drift" fill="#FFFFFF" opacity="0.92">
                <path d="M50 58h80a16 16 0 0 0 0-32 23 23 0 0 0-44-8 18 18 0 0 0-36 40z" />
                <path d="M540 48h74a14 14 0 0 0 0-28 20 20 0 0 0-39-7 16 16 0 0 0-35 35z" />
              </g>
              <g>
                <rect x="76" y="106" width="12" height="38" rx="4" fill="#7D4E2D" />
                <ellipse cx="60" cy="104" rx="24" ry="18" fill="#4EB63E" />
                <ellipse cx="102" cy="106" rx="22" ry="17" fill="#45A636" />
                <ellipse cx="82" cy="90" rx="32" ry="23" fill="#6AD457" />

                <rect x="656" y="102" width="13" height="42" rx="4" fill="#7D4E2D" />
                <ellipse cx="638" cy="102" rx="25" ry="19" fill="#45A636" />
                <ellipse cx="682" cy="104" rx="24" ry="18" fill="#4EB63E" />
                <ellipse cx="662" cy="86" rx="35" ry="24" fill="#6AD457" />
              </g>
              <g fill="#8F5934">
                <rect x="135" y="122" width="490" height="6" rx="3" />
                <rect x="135" y="134" width="490" height="5" rx="2.5" fill="#784827" />
                {[155, 220, 285, 350, 415, 480, 545, 605].map((x) => (
                  <rect key={x} x={x} y="112" width="10" height="34" rx="3.5" />
                ))}
              </g>
              <path d="M0 144Q190 130 380 142T760 140V170H0Z" fill="#58C347" />
            </svg>

            <div className="park-mascot-entry">
              <Mascot mood="cheer" talking={v.speaking} size={88} />
            </div>
          </div>

          <div className="scenic-turf">
            {/* Subtle centered park trail behind clean uniform cards */}
            <svg className="winding-road-svg" viewBox="0 0 500 520" preserveAspectRatio="none" aria-hidden="true">
              <path
                d="M250 0 C 250 75, 215 100, 215 160 C 215 220, 285 245, 285 305 C 285 365, 215 390, 215 450 C 215 490, 250 505, 250 520"
                fill="none"
                stroke="#7D6043"
                strokeWidth="76"
                strokeLinecap="round"
              />
              <path
                d="M250 0 C 250 75, 215 100, 215 160 C 215 220, 285 245, 285 305 C 285 365, 215 390, 215 450 C 215 490, 250 505, 250 520"
                fill="none"
                stroke="#B29373"
                strokeWidth="62"
                strokeLinecap="round"
              />
              <path
                d="M250 0 C 250 75, 215 100, 215 160 C 215 220, 285 245, 285 305 C 285 365, 215 390, 215 450 C 215 490, 250 505, 250 520"
                fill="none"
                stroke="#C8AC8E"
                strokeWidth="3.5"
                strokeDasharray="10 14"
                strokeLinecap="round"
              />
            </svg>

            <ol className="path-nodes">
              {STOPS.map((s) => {
                const targetUrl = user ? s.to : `/masuk?next=${encodeURIComponent(s.to)}`;
                return (
                  <li key={s.kind} className="path-step">
                    <Link
                      to={targetUrl}
                      className="path-row-card"
                      onMouseEnter={() => speak(s.say)}
                      onFocus={() => speak(s.say)}
                    >
                      <div className="node-medallion" style={{ '--node-c': s.color } as React.CSSProperties}>
                        <svg className="node-ring" viewBox="0 0 76 76" aria-hidden="true">
                          <circle cx="38" cy="38" r="34" fill="none" stroke="#E8F0F8" strokeWidth="5" />
                          <circle
                            cx="38"
                            cy="38"
                            r="34"
                            fill="none"
                            stroke={s.color}
                            strokeWidth="5"
                            strokeLinecap="round"
                            strokeDasharray={`${(s.ring / 100) * 213} 213`}
                            transform="rotate(-90 38 38)"
                          />
                        </svg>
                        <div className="node-circle">
                          <PlaceArt kind={s.kind} size={46} />
                          {!user && (
                            <span className="node-lock-pill" title="Masuk untuk membuka">
                              <Icon name="lock" size={11} />
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="path-row-copy">
                        <strong>{s.name}</strong>
                        <small>{s.hint}</small>
                      </div>

                      <span className="path-row-go" style={{ background: s.color }}>
                        <Icon name={user ? 'play' : 'lock'} size={16} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* RIGHT SIDEBAR: Natural intrinsic height cards, clean 14px gap */}
        <aside className="park-sidebar">
          {!user && (
            <div className="clean-card guest-gate-card">
              <div className="gate-head">
                <span className="pill-tag is-sky">Mulai Belajar</span>
                <h2>Masuk untuk Membuka Fitur</h2>
                <p>
                  Simpan bintang XP, latihan kamera Shalat Kids, rekaman Iqro, dan Raport Anak di perangkat ini.
                </p>
              </div>
              <div className="gate-btns">
                <Link to="/masuk" className="btn btn-leaf">
                  Masuk Akun Siswa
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

          <div className="clean-card league-card">
            <div className="league-head">
              <div>
                <small>Peringkat Belajar</small>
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
          </div>

          {user && (
            <div className="clean-card activity-card">
              <div className="league-head">
                <div>
                  <small>Aktivitas Terakhir</small>
                  <h2>Raport & Piala</h2>
                </div>
                <AvatarArt id={user.avatar} size={40} />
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

              <Link to="/profil" className="btn btn-sky btn-sm">
                Buka Raport Lengkap
              </Link>
            </div>
          )}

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
