import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TunasSays } from '../components/Tunas';
import { RaportCard } from '../components/RaportCard';
import { AvatarArt, StickerSeal } from '../components/ArtBadges';
import { Icon } from '../components/Icon';
import { ProfileForm } from './Home';
import { useProfile, useRaport, type Area } from '../lib/store';

const FILTERS: { v: 'semua' | Area; label: string }[] = [
  { v: 'semua', label: 'Semua' },
  { v: 'shalat', label: 'Shalat Kids' },
  { v: 'calistung', label: 'Calistung' },
  { v: 'ngaji', label: 'Ngaji Kids' },
];

export default function Profil() {
  const profile = useProfile();
  const raports = useRaport();
  const [editing, setEditing] = useState(!profile);
  const [filter, setFilter] = useState<'semua' | Area>('semua');

  const mine = raports.filter((r) => !profile || r.profileId === profile.id);
  const shown = mine.filter((r) => filter === 'semua' || r.area === filter);
  const totalStars = mine.reduce((a, r) => a + r.stars, 0);
  const avgScore = mine.length ? Math.round(mine.reduce((a, r) => a + r.score, 0) / mine.length) : 0;
  const uniqueBadges = Array.from(new Map(mine.filter((r) => r.badge).map((r) => [r.badge!, r.area])).entries());

  return (
    <div className="page page-profil">
      <header className="page-head no-print">
        <TunasSays
          text={profile ? `Ini buku stiker dan raport belajar ${profile.name}!` : 'Isi namamu dulu supaya raportnya punya nama.'}
          size={98}
          auto={false}
        />
      </header>

      <section className="profil-banner sticker">
        {editing ? (
          <ProfileForm onDone={() => setEditing(false)} />
        ) : (
          <div className="profil-id">
            <div className="profil-avatar-box">
              <AvatarArt id={profile?.avatar} size={72} />
            </div>
            <div className="profil-meta">
              <h1>{profile?.name}</h1>
              <p>Kelompok usia {profile?.age} tahun · Tersimpan aman di perangkat ini</p>
            </div>
            <div className="profil-stats">
              <div><b>{mine.length}</b><span>Latihan</span></div>
              <div><b>{totalStars} ⭐</b><span>Bintang</span></div>
              <div><b>{avgScore || '—'}</b><span>Rata-rata</span></div>
            </div>
            <button type="button" className="btn btn-ghost no-print" onClick={() => setEditing(true)}>
              <Icon name="edit" size={18} /> Ubah Profil
            </button>
          </div>
        )}
      </section>

      {uniqueBadges.length > 0 && (
        <section className="sticker-wall">
          <h2>Koleksi Stiker Pencapaian ({uniqueBadges.length})</h2>
          <div className="seal-wrap">
            {uniqueBadges.map(([label, area]) => (
              <StickerSeal key={label} label={label} area={area} size={36} />
            ))}
          </div>
        </section>
      )}

      <section className="raport-section">
        <div className="sec-head no-print">
          <h2>Riwayat Raport Anak</h2>
          <div className="pockets" role="tablist" aria-label="Filter raport">
            {FILTERS.map((f) => (
              <button
                key={f.v}
                role="tab"
                aria-selected={filter === f.v}
                className={`pocket ${filter === f.v ? 'is-on' : ''}`}
                onClick={() => setFilter(f.v)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="empty-raport sticker">
            <p>Belum ada raport di bagian ini. Yuk mulai satu latihan seru!</p>
            <div className="finish-actions">
              <Link to="/shalat" className="btn btn-leaf">Shalat Kids</Link>
              <Link to="/calistung" className="btn btn-ghost">Calistung</Link>
              <Link to="/ngaji" className="btn btn-ghost">Ngaji Kids</Link>
            </div>
          </div>
        ) : (
          <div className="raport-list">
            {shown.map((r) => (
              <RaportCard key={r.id} entry={r} profile={profile} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
