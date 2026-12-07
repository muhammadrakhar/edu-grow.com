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
        {/* LEFT MAIN COLUMN: Natural Scenic Park with Winding 3D Footpath, Bushes, Pebbles & Circular Nodes */}
        <section className="scenic-park" aria-label="Peta Jalur Belajar">
          <div className="scenic-sky">
            <svg className="scenic-sky-svg" viewBox="0 0 800 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              <g className="cloud-drift" fill="#FFFFFF" opacity="0.92">
                <path d="M55 72h92a19 19 0 0 0 0-38 27 27 0 0 0-51-9 21 21 0 0 0-41 47z" />
                <path d="M560 58h86a17 17 0 0 0 0-34 24 24 0 0 0-46-8 19 19 0 0 0-40 42z" />
                <path d="M330 92h64a13 13 0 0 0 0-26 19 19 0 0 0-36-6 15 15 0 0 0-28 32z" opacity="0.7" />
              </g>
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
              <g fill="#8F5934">
                <rect x="150" y="156" width="500" height="7" rx="3.5" />
                <rect x="150" y="170" width="500" height="6" rx="3" fill="#784827" />
                {[170, 235, 300, 365, 430, 495, 560, 625].map((x) => (
                  <rect key={x} x={x} y="144" width="11" height="40" rx="4" />
                ))}
              </g>
              <path d="M0 182Q200 164 400 178T800 176V215H0Z" fill="#58C347" />
            </svg>

            <div className="park-mascot-entry">
              <Mascot mood="cheer" talking={v.speaking} size={104} />
            </div>
          </div>

          <div className="scenic-turf">
            <svg className="winding-road-svg" viewBox="0 0 500 650" preserveAspectRatio="none" aria-hidden="true">
              {/* Park trees, bushes & pebbles on the open green grass */}
              <ellipse cx="74" cy="165" rx="46" ry="29" fill="#3FA131" />
              <ellipse cx="74" cy="155" rx="42" ry="25" fill="#6FE05B" />
              <path d="M44 152q30-10 60 0" stroke="#96EE82" strokeWidth="5" strokeLinecap="round" fill="none" />

              <ellipse cx="430" cy="330" rx="48" ry="30" fill="#3FA131" />
              <ellipse cx="430" cy="320" rx="44" ry="26" fill="#6FE05B" />
              <path d="M398 317q32-10 64 0" stroke="#96EE82" strokeWidth="5" strokeLinecap="round" fill="none" />

              <ellipse cx="72" cy="500" rx="46" ry="29" fill="#3FA131" />
              <ellipse cx="72" cy="490" rx="42" ry="25" fill="#6FE05B" />
              <path d="M42 487q30-10 60 0" stroke="#96EE82" strokeWidth="5" strokeLinecap="round" fill="none" />

              <rect x="385" y="128" width="22" height="14" rx="6" fill="#D5BE9F" />
              <rect x="412" y="142" width="14" height="10" rx="4" fill="#C4AB8B" />
              <rect x="104" y="332" width="19" height="13" rx="5" fill="#D5BE9F" />
              <rect x="394" y="528" width="23" height="14" rx="6" fill="#D5BE9F" />

              {/* Winding 3D Beveled Park Footpath */}
              <path
                d="M250 8 C 250 90, 155 115, 165 190 C 175 268, 340 285, 335 360 C 330 438, 165 458, 175 535 C 182 595, 250 618, 250 650"
                fill="none"
                stroke="#7D6043"
                strokeWidth="90"
                strokeLinecap="round"
              />
              <path
                d="M250 8 C 250 90, 155 115, 165 190 C 175 268, 340 285, 335 360 C 330 438, 165 458, 175 535 C 182 595, 250 618, 250 650"
                fill="none"
                stroke="#B29373"
                strokeWidth="74"
                strokeLinecap="round"
              />
              <path
                d="M250 8 C 250 90, 155 115, 165 190 C 175 268, 340 285, 335 360 C 330 438, 165 458, 175 535 C 182 595, 250 618, 250 650"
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
