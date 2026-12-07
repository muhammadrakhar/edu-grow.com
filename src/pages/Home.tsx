import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlaceArt, type PlaceKind } from '../components/PlaceArt';
import { TunasSays } from '../components/Tunas';
import { saveProfile, useProfile, useRaport, useSettings, type AgeGroup } from '../lib/store';
import { speak } from '../lib/voice';

const STOPS: { kind: PlaceKind; to: string; name: string; hint: string; say: string }[] = [
  { kind: 'calistung', to: '/calistung', name: 'Pohon Calistung', hint: 'Baca, tulis, hitung', say: 'Pohon Calistung. Ayo membaca, menulis, dan berhitung!' },
  { kind: 'shalat', to: '/shalat', name: 'Masjid Kecil', hint: 'Belajar shalat', say: 'Masjid Kecil. Kita belajar shalat dari takbir sampai salam.' },
  { kind: 'ngaji', to: '/ngaji', name: 'Rumah Lentera', hint: 'Ngaji Iqro', say: 'Rumah Lentera. Kita nyalakan lentera huruf hijaiyah.' },
  { kind: 'modul', to: '/modul', name: 'Tas Modul', hint: 'Semua pelajaran', say: 'Tas Modul. Di sini ada semua pelajaran dan bahan belajar.' },
];

export const AVATARS = ['🐱', '🐰', '🦊', '🐼', '🐥', '🐢'];
export const AGES: { v: AgeGroup; label: string }[] = [
  { v: '4-5', label: '4–5 tahun' },
  { v: '6-7', label: '6–7 tahun' },
  { v: '8-9', label: '8–9 tahun' },
];

export function ProfileForm({ onDone }: { onDone?: () => void }) {
  const p = useProfile();
  const [name, setName] = useState(p?.name ?? '');
  const [avatar, setAvatar] = useState(p?.avatar ?? AVATARS[0]);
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
        <span>Nama panggilan</span>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Contoh: Aisyah" required autoComplete="off" />
      </label>
      <fieldset className="field">
        <legend>Pilih teman hewanmu</legend>
        <div className="avatar-row">
          {AVATARS.map((a) => (
            <button type="button" key={a} className={`avatar-pick ${a === avatar ? 'is-on' : ''}`} onClick={() => setAvatar(a)} aria-pressed={a === avatar}>
              {a}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend>Umur</legend>
        <div className="seg">
          {AGES.map((g) => (
            <button type="button" key={g.v} className={g.v === age ? 'is-on' : ''} onClick={() => setAge(g.v)} aria-pressed={g.v === age}>
              {g.label}
            </button>
          ))}
        </div>
      </fieldset>
      <button className="btn btn-big btn-leaf" type="submit">Simpan, ayo main!</button>
      <p className="fine">Data tersimpan di perangkat ini saja.</p>
    </form>
  );
}

export default function Home() {
  const profile = useProfile();
  const raport = useRaport();
  const settings = useSettings();
  const mine = raport.filter((r) => r.profileId === profile?.id);
  const lastOne = mine[0];
  const badges = Array.from(new Set(mine.map((r) => r.badge).filter(Boolean))) as string[];
  const greet = profile ? `Halo, ${profile.name}! Mau main ke mana hari ini?` : 'Halo! Aku Kak Tunas. Kenalan dulu, yuk!';

  return (
    <div className="home">
      <section className="home-hero">
        <TunasSays text={greet} mood={profile ? 'happy' : 'cheer'} size={150} className="home-tunas" auto={false} />
        {!profile ? (
          <div className="home-onboard sticker">
            <ProfileForm />
          </div>
        ) : (
          <ol className="trail" aria-label="Pilih tempat belajar">
            <svg className="trail-path trail-path-h" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
              <path d="M40 220C180 40 300 60 380 170S600 300 680 140 900 40 970 120" />
            </svg>
            <svg className="trail-path trail-path-v" viewBox="0 0 300 1000" preserveAspectRatio="none" aria-hidden="true">
              <path d="M80 30C280 160 260 240 150 330S20 560 160 620 300 800 140 970" />
            </svg>
            {STOPS.map((s, i) => (
              <li key={s.kind} className={`stop stop-${i + 1}`}>
                <Link to={s.to} className={`stop-link place-${s.kind}`} onMouseEnter={() => speak(s.say)} onFocus={() => speak(s.say)}>
                  <PlaceArt kind={s.kind} />
                  <span className="stop-sign">
                    <strong>{s.name}</strong>
                    <small>{s.hint}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      {profile && (
        <section className="home-shelf">
          <div className="continue sticker">
            <h2>Terakhir kamu belajar</h2>
            {lastOne ? (
              <p>
                <strong>{lastOne.title}</strong> — dapat {lastOne.stars} bintang. Mau coba lagi?
              </p>
            ) : (
              <p>Belum ada. Pilih satu tempat di peta, ya!</p>
            )}
            <Link to="/profil" className="btn btn-ghost">Lihat raportku</Link>
          </div>
          <div className="sticker-book">
            <h2>Buku stikerku</h2>
            {badges.length ? (
              <ul>
                {badges.map((b) => (
                  <li key={b} className="badge-sticker">{b}</li>
                ))}
              </ul>
            ) : (
              <p>Stiker pertama menunggumu di akhir latihan.</p>
            )}
          </div>
        </section>
      )}

      <section className="parents-band">
        <div>
          <h2>Untuk ayah, bunda, dan guru</h2>
          <p>
            Semua latihan memakai suara pemandu, tanpa hukuman saat salah. Raport tersimpan di HP ini dan bisa dicetak atau dibagikan
            ke guru kapan saja.
          </p>
        </div>
        <address>
          {settings.teacher}
          <br />
          {settings.address}
          <br />
          <a href={`https://wa.me/${settings.phone.replace(/\D/g, '')}`}>{settings.phone}</a>
          <br />
          <Link to="/admin" className="parent-admin-link">Portal Guru & Admin</Link>
        </address>
      </section>
    </div>
  );
}
