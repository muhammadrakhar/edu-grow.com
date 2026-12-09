import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TunasSays } from '../components/Tunas';
import { RaportCard } from '../components/RaportCard';
import { AvatarArt, StickerSeal } from '../components/ArtBadges';
import { FestiveGarland } from '../components/IslamicDecor';
import { Icon } from '../components/Icon';
import { ProfileForm } from './Home';
import { useProfile, useRaport, type Area } from '../lib/store';
import { logoutUser, useUserSession } from '../lib/auth';

const FILTERS: { v: 'semua' | Area; label: string }[] = [
  { v: 'semua', label: 'Semua' },
  { v: 'shalat', label: 'Salat Kids' },
  { v: 'calistung', label: 'Calistung' },
  { v: 'ngaji', label: 'Ngaji Kids' },
];

export default function Profil() {
  const nav = useNavigate();
  const user = useUserSession();
  const profile = useProfile();
  const raports = useRaport();
  const [editing, setEditing] = useState(false);
  const [filter, setFilter] = useState<'semua' | Area>('semua');

  const activeId = user?.id ?? profile?.id;
  const mine = raports.filter((r) => !activeId || r.profileId === activeId);
  const shown = mine.filter((r) => filter === 'semua' || r.area === filter);
  const totalStars = mine.reduce((a, r) => a + r.stars, 0);
  const avgScore = mine.length ? Math.round(mine.reduce((a, r) => a + r.score, 0) / mine.length) : 0;
  const uniqueBadges = Array.from(new Map(mine.filter((r) => r.badge).map((r) => [r.badge!, r.area])).entries());

  const displayProfile = user
    ? { id: user.id, name: user.name, age: user.age, avatar: user.avatar, createdAt: user.createdAt }
    : profile;

  return (
    <div className="page page-profil">
      <header className="page-head no-print">
        <TunasSays
          text={`Ini koleksi piala dan buku raport belajar ${displayProfile?.name ?? 'Ananda'}!`}
          size={94}
          auto={false}
        />
      </header>

      <section className="profil-banner sticker has-garland is-profil-colorful">
        <FestiveGarland />
        {editing ? (
          <ProfileForm onDone={() => setEditing(false)} />
        ) : (
          <div className="profil-id">
            <div className="profil-avatar-box">
              <AvatarArt id={displayProfile?.avatar} size={68} />
            </div>
            <div className="profil-meta">
              <h1>{displayProfile?.name}</h1>
              <p>
                Username: <strong>@{user?.username ?? 'siswa'}</strong> · Usia {displayProfile?.age} tahun · Raport tersimpan di perangkat ini
              </p>
            </div>
            <div className="profil-stats">
              <div><b>{mine.length}</b><span>Sesi</span></div>
              <div><b>{totalStars} ⭐</b><span>Bintang</span></div>
              <div><b>{avgScore || '—'}</b><span>Rata-rata</span></div>
            </div>
            <div className="profil-actions no-print">
              <button type="button" className="btn btn-white" onClick={() => setEditing(true)}>
                <Icon name="edit" size={17} /> Edit
              </button>
              <button
                type="button"
                className="btn btn-berry-soft"
                onClick={() => {
                  logoutUser();
                  nav('/', { replace: true });
                }}
              >
                <Icon name="logout" size={17} /> Keluar
              </button>
            </div>
          </div>
        )}
      </section>

      {uniqueBadges.length > 0 && (
        <section className="sticker-wall">
          <h2>Koleksi Piala Perisai ({uniqueBadges.length})</h2>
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
            <p>Belum ada raport di kategori ini. Yuk selesaikan satu latihan seru!</p>
            <div className="finish-actions">
              <Link to="/salat" className="btn btn-leaf">Salat Kids</Link>
              <Link to="/calistung" className="btn btn-white">Calistung</Link>
              <Link to="/ngaji" className="btn btn-white">Ngaji Kids</Link>
            </div>
          </div>
        ) : (
          <div className="raport-list">
            {shown.map((r) => (
              <RaportCard key={r.id} entry={r} profile={displayProfile} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
