import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlaceArt, type PlaceKind } from '../components/PlaceArt';
import { AvatarArt, AVATAR_LIST, resolveAvatar, StickerSeal } from '../components/ArtBadges';
import { TunasSays, Stars } from '../components/Tunas';
import { saveProfile, useProfile, useRaport, useSettings, type AgeGroup } from '../lib/store';
import { speak } from '../lib/voice';

const STOPS: { kind: PlaceKind; to: string; name: string; hint: string; tag: string; say: string }[] = [
  { kind: 'calistung', to: '/calistung', name: 'Pohon Calistung', hint: 'Baca, tulis, hitung', tag: '3 Mode Jawab', say: 'Pohon Calistung. Ayo membaca, menulis, dan berhitung!' },
  { kind: 'shalat', to: '/shalat', name: 'Masjid Kecil', hint: 'Praktek & kamera AI', tag: 'Niat → Salam', say: 'Masjid Kecil. Kita belajar dan praktek gerakan shalat dari takbir sampai salam.' },
  { kind: 'ngaji', to: '/ngaji', name: 'Rumah Lentera', hint: 'Iqro 5 tahap', tag: 'Audio & Kaligrafi', say: 'Rumah Lentera. Kita nyalakan lentera huruf hijaiyah.' },
  { kind: 'modul', to: '/modul', name: 'Tas Modul', hint: 'Bahan ajar lengkap', tag: 'Buku & Eksternal', say: 'Tas Modul. Di sini ada semua pelajaran dan bahan belajar.' },
];

export const AGES: { v: AgeGroup; label: string; desc: string }[] = [
  { v: '4-5', label: '4–5 Tahun', desc: 'PAUD / TK Awal' },
  { v: '6-7', label: '6–7 Tahun', desc: 'TK Besar / SD Kelas 1' },
  { v: '8-9', label: '8–9 Tahun', desc: 'SD Kelas 2–3' },
];

export function ProfileForm({ onDone }: { onDone?: () => void }) {
  const p = useProfile();
  const [name, setName] = useState(p?.name ?? '');
  const [avatar, setAvatar] = useState<string>(resolveAvatar(p?.avatar));
  const [age, setAge] = useState<AgeGroup>(p?.age ?? '4-5');

  return (
    <form
      className="profile-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        saveProfile({ name: name.trim(), avatar, age });
        speak(`Asyik! Salam kenal, ${name.trim()}!`);
        onDone?.();
      }}
    >
      <label className="field">
        <span>Nama Panggilanmu</span>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={20}
          placeholder="Contoh: Aisyah atau Rafa"
          required
          autoComplete="off"
        />
      </label>

      <fieldset className="field">
        <legend>Pilih Teman Penjelajah</legend>
        <div className="avatar-row">
          {AVATAR_LIST.map((a) => (
            <button
              type="button"
              key={a.id}
              className={`avatar-pick ${a.id === avatar ? 'is-on' : ''}`}
              onClick={() => setAvatar(a.id)}
              aria-pressed={a.id === avatar}
              title={a.label}
            >
              <AvatarArt id={a.id} size={46} />
              <small>{a.label.split(' ')[0]}</small>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend>Kelompok Usia</legend>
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
      </fieldset>

      <button className="btn btn-big btn-leaf" type="submit">
        Simpan & Mulai Petualangan!
      </button>
      <p className="fine">Profil & raport tersimpan langsung di perangkat ini tanpa membebani server.</p>
    </form>
  );
}

export default function Home() {
  const profile = useProfile();
  const raport = useRaport();
  const settings = useSettings();
  const mine = raport.filter((r) => r.profileId === profile?.id);
  const lastOne = mine[0];
  const uniqueBadges = Array.from(new Map(mine.filter((r) => r.badge).map((r) => [r.badge!, r.area])).entries());
  const greet = profile
    ? `Halo, ${profile.name}! Taman EduGrow cerah sekali hari ini. Mau berpetualang ke mana dulu?`
    : 'Halo! Aku Kak Tunas, teman belajarmu di Taman EduGrow. Kenalan dulu, yuk!';

  return (
    <div className="home">
      <section className="home-hero">
        <div className="hero-greet-bar">
          <TunasSays text={greet} mood={profile ? 'happy' : 'cheer'} size={136} className="home-tunas" auto={false} />
          {profile && (
            <Link to="/profil" className="hero-stat-pill sticker">
              <AvatarArt id={profile.avatar} size={52} />
              <div>
                <strong>{profile.name}</strong>
                <span>{mine.reduce((a, r) => a + r.stars, 0)} ⭐ Bintang · Usia {profile.age} thn</span>
              </div>
            </Link>
          )}
        </div>

        {!profile ? (
          <div className="home-onboard sticker">
            <ProfileForm />
          </div>
        ) : (
          <div className="park-map">
            {/* Decorative floating clouds & birds */}
            <svg className="park-sky-decor" viewBox="0 0 1000 130" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
              <g className="cloud-drift" fill="#FFFFFF" opacity="0.82">
                <path d="M90 68h88a18 18 0 0 0 0-36 26 26 0 0 0-49-9 21 21 0 0 0-39 45z" />
                <path d="M740 56h74a15 15 0 0 0 0-30 22 22 0 0 0-41-7 18 18 0 0 0-33 37z" />
              </g>
              <path d="M480 42q8-9 16 0q8-9 16 0M525 56q6-7 12 0q6-7 12 0" fill="none" stroke="#1F2A44" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
            </svg>

            <ol className="trail" aria-label="Peta taman belajar EduGrow">
              <svg className="trail-path trail-path-h" viewBox="0 0 1000 320" preserveAspectRatio="none" aria-hidden="true">
                <path className="trail-road" d="M40 235C180 60 300 75 380 185S600 305 685 150 900 55 970 135" />
                <path className="trail-dashes" d="M40 235C180 60 300 75 380 185S600 305 685 150 900 55 970 135" />
              </svg>
              <svg className="trail-path trail-path-v" viewBox="0 0 300 1000" preserveAspectRatio="none" aria-hidden="true">
                <path className="trail-road" d="M80 30C280 160 260 240 150 330S20 560 160 620 300 800 140 970" />
                <path className="trail-dashes" d="M80 30C280 160 260 240 150 330S20 560 160 620 300 800 140 970" />
              </svg>

              {STOPS.map((s, i) => (
                <li key={s.kind} className={`stop stop-${i + 1}`}>
                  <Link
                    to={s.to}
                    className={`stop-link place-${s.kind}`}
                    onMouseEnter={() => speak(s.say)}
                    onFocus={() => speak(s.say)}
                  >
                    <span className="stop-pill">{s.tag}</span>
                    <PlaceArt kind={s.kind} size={164} />
                    <span className="stop-sign">
                      <strong>{s.name}</strong>
                      <small>{s.hint}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      {profile && (
        <section className="home-shelf">
          <div className="continue sticker">
            <span className="shelf-kicker">Jejak Belajarmu</span>
            <h2>Kegiatan Terakhir</h2>
            {lastOne ? (
              <div className="last-activity">
                <div>
                  <strong>{lastOne.title}</strong>
                  <p>Skor {lastOne.score}/100 — terus semangat berlatih setiap hari!</p>
                </div>
                <Stars n={lastOne.stars} size={28} />
              </div>
            ) : (
              <p>Belum ada jejak hari ini. Sentuh salah satu tempat di peta taman untuk mulai bermain!</p>
            )}
            <Link to="/profil" className="btn btn-sun">
              Buka Buku Raport & Stiker
            </Link>
          </div>

          <div className="sticker-book">
            <span className="shelf-kicker">Pencapaian Anak</span>
            <h2>Koleksi Stiker ({uniqueBadges.length})</h2>
            {uniqueBadges.length ? (
              <div className="seal-wrap">
                {uniqueBadges.map(([label, area]) => (
                  <StickerSeal key={label} label={label} area={area} size={36} />
                ))}
              </div>
            ) : (
              <p>Selesaikan satu latihan Shalat, Calistung, atau Ngaji untuk menempelkan stiker pertamamu di sini!</p>
            )}
          </div>
        </section>
      )}

      <section className="parents-band">
        <div>
          <h2>Ruang Tumbuh Ramah Anak — Untuk Ayah, Bunda, & Pendidik</h2>
          <p>
            Seluruh latihan dipandu suara AI hangat tanpa hukuman saat salah, mendukung praktek kamera langsung untuk Shalat Kids,
            dan menyimpan Raport perkembangan langsung di perangkat Anda.
          </p>
        </div>
        <address>
          <strong>{settings.teacher}</strong>
          <br />
          {settings.address}
          <br />
          <a href={`https://wa.me/${settings.phone.replace(/\D/g, '')}`}>{settings.phone}</a>
          {' · '}
          <Link to="/admin" className="parent-admin-link">Portal Guru & Admin</Link>
        </address>
      </section>
    </div>
  );
}
