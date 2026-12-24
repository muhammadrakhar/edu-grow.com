import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CharacterStage } from '../components/CharacterStage';
import { PlaceArt, type PlaceKind } from '../components/PlaceArt';
import { FestiveGarland } from '../components/IslamicDecor';
import { FeatureSectionShell } from '../components/FeatureSectionShell';
import { Icon } from '../components/Icon';
import { useModules, usePlatforms, useProfile, type Module } from '../lib/store';
import { useUserSession } from '../lib/auth';
import { MODULE_CATEGORY_FILTERS, sortModulesByPriority } from '../services/navigationService';
import { markCurriculumSectionDone, type CurriculumSectionKey } from '../services/curriculumService';
import { chime, speak, useVoice } from '../lib/voice';

const CATS = MODULE_CATEGORY_FILTERS;

const fixSalat = (s: string) => s.replace(/Shalat/g, 'Salat').replace(/shalat/g, 'salat');

const COVER_THEME: Record<
  Module['category'],
  { art: PlaceKind; grad: string; pillBg: string; pillText: string; btn: string }
> = {
  calistung: {
    art: 'calistung',
    grad: 'linear-gradient(135deg, #34C759 0%, #7EE79A 100%)',
    pillBg: '#DCFCE7',
    pillText: '#146C34',
    btn: 'btn-leaf',
  },
  shalat: {
    art: 'shalat',
    grad: 'linear-gradient(135deg, #1AB6A5 0%, #72E5D7 100%)',
    pillBg: '#CCFBF1',
    pillText: '#0F6E63',
    btn: 'btn-leaf',
  },
  ngaji: {
    art: 'ngaji',
    grad: 'linear-gradient(135deg, #6E52EB 0%, #A68EFF 100%)',
    pillBg: '#EDE9FE',
    pillText: '#5335C9',
    btn: 'btn-grape',
  },
  tahsin: {
    art: 'tahsin',
    grad: 'linear-gradient(135deg, #F59E0B 0%, #FCD34D 100%)',
    pillBg: '#FEF3C7',
    pillText: '#92400E',
    btn: 'btn-sun',
  },
  umum: {
    art: 'modul',
    grad: 'linear-gradient(135deg, #FF7A2F 0%, #FFB067 100%)',
    pillBg: '#FFEDD5',
    pillText: '#9A3412',
    btn: 'btn-sky',
  },
};

export const bridgeLink = (url: string, title: string, from: string) =>
  `/jelajah/link?u=${encodeURIComponent(url)}&t=${encodeURIComponent(title)}&from=${encodeURIComponent(from)}`;

export default function Modul() {
  const user = useUserSession();
  const modules = useModules().filter((m) => m.published);
  const platforms = usePlatforms();
  const profile = useProfile();
  const studentId = user?.id ?? profile?.id ?? 'tamu';
  const v = useVoice();
  const [sectionTab, setSectionTab] = useState<CurriculumSectionKey>('materi');
  const [cat, setCat] = useState<(typeof CATS)[number]['v']>('semua');
  const [quizAnswer, setQuizAnswer] = useState<string | null>(null);

  const list = sortModulesByPriority(modules.filter((m) => cat === 'semua' || m.category === cat));
  const fits = (m: Module) => !profile || m.ages.includes(profile.age);

  const materiContent = (
    <>
      <section className="modul-library-hero has-garland">
        <FestiveGarland />
        <div className="library-hero-main">
          <CharacterStage character="aisyah" mood="happy" speaking={v.speaking} size={96} activeTab={sectionTab} />
          <div className="library-copy">
            <span className="world-kicker is-orange">Perpustakaan & Ransel Petualang · {modules.length} Modul</span>
            <h1>Rak Buku & Bahan Ajar EduGrow</h1>
            <p>
              Pilih sampul buku pelajaran favoritmu! Setiap modul dilengkapi latihan interaktif, tautan bahan ajar guru, atau
              akses langsung ke platform belajar khusus.
            </p>
          </div>
          <div className="library-art-side hide-sm" aria-hidden="true">
            <PlaceArt kind="modul" size={110} />
          </div>
        </div>

        <div className="library-tabs" role="tablist" aria-label="Filter kategori modul">
          {CATS.map((c) => (
            <button
              key={c.v}
              type="button"
              role="tab"
              aria-selected={cat === c.v}
              className={`pocket ${cat === c.v ? 'is-on' : ''}`}
              onClick={() => setCat(c.v)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      {list.length === 0 && <p className="empty-note">Belum ada buku modul di rak kategori ini.</p>}

      <div className="modul-book-grid">
        {list.map((m) => {
          const platform = platforms.find((p) => p.id === m.platformId);
          const theme = COVER_THEME[m.category] ?? COVER_THEME.umum;
          return (
            <article key={m.id} className="book-cover-card" onMouseEnter={() => speak(fixSalat(m.title))}>
              <div className="book-cover-art" style={{ background: theme.grad }}>
                <span className="book-spine" aria-hidden="true" />
                <svg className="book-arch-bg" viewBox="0 0 240 130" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
                  <path d="M135 130V64c0-24 20-42 44-48 24 6 44 24 44 48v66z" fill="rgba(255,255,255,0.18)" />
                  <circle cx="48" cy="96" r="24" fill="rgba(255,255,255,0.1)" />
                  <path d="M114 34l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z" fill="rgba(255,255,255,0.55)" />
                </svg>
                <div className="book-cover-badges">
                  <span className="book-cat-pill" style={{ background: theme.pillBg, color: theme.pillText }}>
                    {m.category === 'shalat' ? 'salat' : m.category}
                  </span>
                  <span className="book-age-pill">
                    Usia {m.ages.join(', ')} thn {!fits(m) ? '· Kakak' : ''}
                  </span>
                </div>
                <div className="book-cover-figure">
                  <PlaceArt kind={theme.art} size={92} />
                </div>
              </div>

              <div className="book-cover-body">
                <h2>{fixSalat(m.title)}</h2>
                <p>{fixSalat(m.summary)}</p>

                {m.materials.length > 0 && (
                  <div className="materials">
                    <small className="mat-heading">Lampiran Bahan Ajar:</small>
                    <ul>
                      {m.materials.map((mt) => (
                        <li key={mt.url}>
                          <Link to={bridgeLink(mt.url, mt.label, '/modul')}>
                            <Icon name="link" size={14} /> {mt.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="book-cover-cta">
                  {m.internalPath && (
                    <Link to={m.internalPath} className={`btn ${theme.btn}`}>
                      <Icon name="play" size={16} /> Mulai Belajar
                    </Link>
                  )}
                  {platform && (
                    <Link to={`/jelajah/${platform.id}?from=/modul`} className="btn btn-sky">
                      <Icon name="out" size={16} /> Buka {platform.name}
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );

  const latihanContent = (
    <section className="clean-card modul-latihan-box">
      <div className="ml-head">
        <CharacterStage mood="cheer" speaking={v.speaking} size={84} activeTab={sectionTab} completed={Boolean(quizAnswer)} />
        <div>
          <span className="pill-tag">✨ Kuis Cepat & Akses Latihan Langsung</span>
          <h2>Uji Pemahaman Prioritas Belajar EduGrow</h2>
          <p>Jawab satu pertanyaan singkat berikut atau langsung masuk ke studio latihan pilihanmu!</p>
        </div>
      </div>

      <div className="ml-quiz">
        <strong>Manakah menu ibadah prioritas #1 yang melatih gerakan dari niat sampai salam dengan Kamera AI & Mic?</strong>
        <div className="ml-quiz-opts">
          {[
            { id: 'salat', label: '🕌 Salat Kids (Niat → Salam)' },
            { id: 'tahsin', label: '📖 Tahsin (Makhraj & Sifat Huruf)' },
            { id: 'calistung', label: '✏️ Calistung Ceria' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`btn ${quizAnswer === opt.id ? (opt.id === 'salat' ? 'btn-leaf' : 'btn-berry') : 'btn-ghost'}`}
              onClick={() => {
                setQuizAnswer(opt.id);
                if (opt.id === 'salat') {
                  chime('good');
                  markCurriculumSectionDone(studentId, 'modul', 'latihan');
                  speak('MasyaAllah, tepat sekali! Salat Kids adalah prioritas nomor satu di EduGrow!');
                } else {
                  chime('soft');
                  speak('Hampir tepat! Coba ingat lagi pos nomor satu yang berlatih gerakan dari niat sampai salam.');
                }
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {quizAnswer === 'salat' && (
          <p className="ml-quiz-ok">⭐ Benar! Progres Latihan Modul telah tercatat selesai.</p>
        )}
      </div>

      <div className="ml-shortcuts">
        <Link to="/salat" className="btn btn-leaf btn-sm"><Icon name="mosque" size={16} /> Latihan Salat Kids</Link>
        <Link to="/tahsin" className="btn btn-sun btn-sm"><Icon name="book" size={16} /> Latihan Tahsin</Link>
        <Link to="/calistung" className="btn btn-sky btn-sm"><Icon name="abc" size={16} /> Latihan Calistung</Link>
        <Link to="/ngaji" className="btn btn-grape btn-sm"><Icon name="lantern" size={16} /> Latihan Ngaji Kids</Link>
      </div>
    </section>
  );

  return (
    <div className="page page-modul">
      <FeatureSectionShell
        featureId="modul"
        activeTab={sectionTab}
        onTabChange={setSectionTab}
        materiContent={materiContent}
        latihanContent={latihanContent}
      />
    </div>
  );
}
