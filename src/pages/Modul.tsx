import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TunasSays } from '../components/Tunas';
import { PlaceArt, type PlaceKind } from '../components/PlaceArt';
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

const CAT_ART: Record<Module['category'], PlaceKind> = {
  calistung: 'calistung',
  shalat: 'shalat',
  ngaji: 'ngaji',
  tahsin: 'ngaji',
  umum: 'modul',
};

export const bridgeLink = (url: string, title: string, from: string) =>
  `/jelajah/link?u=${encodeURIComponent(url)}&t=${encodeURIComponent(title)}&from=${encodeURIComponent(from)}`;

export default function Modul() {
  const modules = useModules().filter((m) => m.published);
  const platforms = usePlatforms();
  const profile = useProfile();
  const [cat, setCat] = useState<(typeof CATS)[number]['v']>('semua');

  const list = modules.filter((m) => cat === 'semua' || m.category === cat);
  const fits = (m: Module) => !profile || m.ages.includes(profile.age);

  return (
    <div className="page page-modul">
      <header className="page-head">
        <TunasSays text="Pilih modul pelajaran atau buka bahan ajar dari guru di sini!" mood="happy" size={86} />
        <div className="pockets" role="tablist" aria-label="Jenis pelajaran">
          {CATS.map((c) => (
            <button
              key={c.v}
              role="tab"
              aria-selected={cat === c.v}
              className={`pocket ${cat === c.v ? 'is-on' : ''}`}
              onClick={() => setCat(c.v)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </header>

      {list.length === 0 && <p className="empty-note">Belum ada modul di kategori ini.</p>}

      <div className="modul-list">
        {list.map((m) => {
          const platform = platforms.find((p) => p.id === m.platformId);
          return (
            <article key={m.id} className={`modul-row cat-${m.category}`} onMouseEnter={() => speak(m.title)}>
              <div className="modul-row-art">
                <PlaceArt kind={CAT_ART[m.category]} size={58} />
              </div>

              <div className="modul-row-body">
                <div className="modul-row-tags">
                  <span className="modul-cat-tag">{m.category}</span>
                  <span className="modul-age-tag">
                    Usia {m.ages.join(', ')} thn {!fits(m) ? '· Kakak lebih besar' : ''}
                  </span>
                </div>
                <h2>{m.title}</h2>
                <p>{m.summary}</p>

                {m.materials.length > 0 && (
                  <div className="materials">
                    <ul>
                      {m.materials.map((mt) => (
                        <li key={mt.url}>
                          <Link to={bridgeLink(mt.url, mt.label, '/modul')}>
                            <Icon name="link" size={15} /> {mt.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="modul-row-cta">
                {m.internalPath && (
                  <Link to={m.internalPath} className="btn btn-leaf">
                    <Icon name="play" size={16} /> Mulai
                  </Link>
                )}
                {platform && (
                  <Link to={`/jelajah/${platform.id}?from=/modul`} className="btn btn-sky">
                    <Icon name="out" size={16} /> Buka {platform.name}
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
