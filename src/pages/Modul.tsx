import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TunasSays } from '../components/Tunas';
import { Icon } from '../components/Icon';
import { useModules, usePlatforms, useProfile, type Module } from '../lib/store';
import { speak } from '../lib/voice';

const CATS: { v: Module['category'] | 'semua'; label: string }[] = [
  { v: 'semua', label: 'Semua' },
  { v: 'calistung', label: 'Calistung' },
  { v: 'shalat', label: 'Shalat' },
  { v: 'ngaji', label: 'Ngaji' },
  { v: 'tahsin', label: 'Tahsin' },
  { v: 'umum', label: 'Lainnya' },
];

export const bridgeLink = (url: string, title: string, from: string) =>
  `/jelajah/link?u=${encodeURIComponent(url)}&t=${encodeURIComponent(title)}&from=${encodeURIComponent(from)}`;

export default function Modul() {
  const modules = useModules().filter((m) => m.published);
  const platforms = usePlatforms();
  const profile = useProfile();
  const [cat, setCat] = useState<(typeof CATS)[number]['v']>('semua');
  const [open, setOpen] = useState<string | null>(null);
  const list = modules.filter((m) => (cat === 'semua' || m.category === cat));
  const fits = (m: Module) => !profile || m.ages.includes(profile.age);

  return (
    <div className="page page-modul">
      <header className="page-head">
        <TunasSays text="Ini tas modulku. Pilih satu pelajaran, ya!" mood="happy" size={96} />
      </header>

      <div className="pockets" role="tablist" aria-label="Jenis pelajaran">
        {CATS.map((c) => (
          <button key={c.v} role="tab" aria-selected={cat === c.v} className={`pocket pocket-${c.v} ${cat === c.v ? 'is-on' : ''}`} onClick={() => setCat(c.v)}>
            {c.label}
          </button>
        ))}
      </div>

      {list.length === 0 && <p className="empty-note">Belum ada modul di kantong ini. Coba kantong lain!</p>}

      <ul className="shelf">
        {list.map((m, i) => {
          const platform = platforms.find((p) => p.id === m.platformId);
          const isOpen = open === m.id;
          return (
            <li key={m.id} className={`book book-${m.category} ${isOpen ? 'is-open' : ''}`} style={{ '--tilt': `${[-1.5, 1, -0.5, 1.8, -1][i % 5]}deg` } as React.CSSProperties}>
              <button className="book-spine" aria-expanded={isOpen} onClick={() => { setOpen(isOpen ? null : m.id); if (!isOpen) speak(m.title); }}>
                <span className="book-title">{m.title}</span>
                <span className="book-meta">
                  Usia {m.ages.join(', ')} {fits(m) ? '' : '· untuk kakak yang lebih besar'}
                </span>
              </button>
              {isOpen && (
                <div className="book-page">
                  <p>{m.summary}</p>
                  <div className="book-actions">
                    {m.internalPath && (
                      <Link to={m.internalPath} className="btn btn-leaf btn-big">
                        <Icon name="play" /> Mulai
                      </Link>
                    )}
                    {platform && (
                      <Link to={`/jelajah/${platform.id}?from=/modul`} className="btn btn-grape btn-big">
                        <Icon name="out" /> Buka {platform.name}
                      </Link>
                    )}
                  </div>
                  {m.materials.length > 0 && (
                    <div className="materials">
                      <h3>Bahan ajar</h3>
                      <ul>
                        {m.materials.map((mt) => (
                          <li key={mt.url}>
                            <Link to={bridgeLink(mt.url, mt.label, '/modul')}>
                              <Icon name="link" size={18} /> {mt.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
