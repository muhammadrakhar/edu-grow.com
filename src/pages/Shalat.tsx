import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PrayerFigure, type Outfit } from '../components/PrayerFigure';
import { PoseStudio, type PracticeMode } from '../components/PoseStudio';
import { TunasSays, Burst } from '../components/Tunas';
import { Mascot } from '../components/Mascot';
import { Icon } from '../components/Icon';
import { RaportCard } from '../components/RaportCard';
import { SHALAT, buildFlow, POSE_LABEL, type ShalatKind, type Step } from '../data/shalat';
import { addRaport, useProfile, useRaport, type PoseSnapshot, type RaportEntry } from '../lib/store';
import { chime, speak, stop, useVoice } from '../lib/voice';

const TIME_META: Record<string, { sky: string; desc: string }> = {
  subuh: { sky: 'Fajar Pagi', desc: '2 Rakaat · Udara pagi sejuk' },
  dzuhur: { sky: 'Siang Cerah', desc: '4 Rakaat · Istirahat siang' },
  ashar: { sky: 'Sore Hangat', desc: '4 Rakaat · Matahari condong' },
  maghrib: { sky: 'Senja Jingga', desc: '3 Rakaat · Saat matahari terbenam' },
  isya: { sky: 'Malam Berbintang', desc: '4 Rakaat · Sebelum tidur malam' },
};

function SkyIcon({ id }: { id: string }) {
  return (
    <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden="true" className="sky-badge-svg">
      {id === 'subuh' && (
        <g stroke="#1F2A44" strokeWidth="2.8">
          <circle cx="34" cy="34" r="30" fill="#D8ECFF" />
          <path d="M8 46q26-10 52 0v14H8z" fill="#FFB396" />
          <circle cx="34" cy="40" r="11" fill="#FFE066" />
        </g>
      )}
      {id === 'dzuhur' && (
        <g stroke="#1F2A44" strokeWidth="2.8">
          <circle cx="34" cy="34" r="30" fill="#B8E8FF" />
          <circle cx="34" cy="34" r="13" fill="#FFD43B" />
          <path d="M34 12v5M34 51v5M12 34h5M51 34h5M19 19l3.5 3.5M45.5 45.5 49 49M49 19l-3.5 3.5M22.5 45.5 19 49" strokeLinecap="round" />
        </g>
      )}
      {id === 'ashar' && (
        <g stroke="#1F2A44" strokeWidth="2.8">
          <circle cx="34" cy="34" r="30" fill="#FFECC2" />
          <circle cx="42" cy="28" r="11" fill="#FFA94D" />
          <path d="M15 44h28a6 6 0 0 0 0-12 9 9 0 0 0-17-2 7 7 0 0 0-11 14z" fill="#FFFFFF" />
        </g>
      )}
      {id === 'maghrib' && (
        <g stroke="#1F2A44" strokeWidth="2.8">
          <circle cx="34" cy="34" r="30" fill="#E3D1FF" />
          <circle cx="34" cy="43" r="13" fill="#FF7B54" />
          <path d="M9 46h50" strokeLinecap="round" />
        </g>
      )}
      {id === 'isya' && (
        <g stroke="#1F2A44" strokeWidth="2.8">
          <circle cx="34" cy="34" r="30" fill="#2A3466" />
          <path d="M35 19a13 13 0 1 0 12 18 10.5 10.5 0 1 1-12-18z" fill="#FFE066" />
          <circle cx="22" cy="25" r="2.2" fill="#FFF9CC" stroke="none" />
          <circle cx="47" cy="23" r="2" fill="#FFF9CC" stroke="none" />
        </g>
      )}
    </svg>
  );
}

export default function Shalat() {
  const profile = useProfile();
  const age = profile?.age ?? '4-5';
  const allRaports = useRaport();
  const v = useVoice();

  const [outfit, setOutfit] = useState<Outfit>(() => (localStorage.getItem('eg.outfit') === 'mukena' ? 'mukena' : 'koko'));
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('guide');
  const [kind, setKind] = useState<ShalatKind | null>(null);
  const [idx, setIdx] = useState(0);
  const [tasbih, setTasbih] = useState(0);
  const [autoFlow, setAutoFlow] = useState(false);
  const [showArti, setShowArti] = useState(age !== '4-5');
  const [practicedAudio, setPracticedAudio] = useState(0);
  const [snapshots, setSnapshots] = useState<PoseSnapshot[]>([]);
  const [doneEntry, setDoneEntry] = useState<RaportEntry | null>(null);
  const startedAt = useRef(0);

  const changeOutfit = (o: Outfit) => {
    setOutfit(o);
    localStorage.setItem('eg.outfit', o);
  };

  const steps: Step[] = useMemo(() => (kind ? buildFlow(kind) : []), [kind]);
  const step = steps[idx];
  const needTasbih = step?.reading?.repeat ?? 0;

  const shalatRaports = useMemo(
    () => allRaports.filter((r) => r.area === 'shalat' && (!profile || r.profileId === profile.id)),
    [allRaports, profile],
  );

  const startShalat = (k: ShalatKind, initialMode?: PracticeMode) => {
    setKind(k);
    if (initialMode) setPracticeMode(initialMode);
    setIdx(0);
    setTasbih(0);
    setPracticedAudio(0);
    setSnapshots([]);
    setDoneEntry(null);
    setAutoFlow(false);
    startedAt.current = Date.now();
  };

  const onPoseVerified = useCallback((snap: PoseSnapshot) => {
    setSnapshots((prev) => {
      const withoutDup = prev.filter((p) => p.label !== snap.label);
      return [...withoutDup, snap].slice(-6);
    });
  }, []);

  const sayStep = async (s: Step) => {
    await speak(`Rakaat ${s.rakaat}. ${s.name}. ${s.guide}`);
  };

  const sayReading = async (s: Step) => {
    if (!s.reading) return;
    setPracticedAudio((n) => n + 1);
    await speak(s.reading.ar.join(' . '), {
      lang: 'ar-SA',
      rate: 0.78,
      fallback: s.reading.lat.join('. '),
    });
  };

  useEffect(() => {
    if (!step || doneEntry) return;
    setTasbih(0);
    let cancelled = false;
    (async () => {
      await sayStep(step);
      if (cancelled || !autoFlow) return;
      if (step.reading) await sayReading(step);
      if (cancelled || !autoFlow) return;
      setTimeout(() => {
        if (!cancelled) goNext(true);
      }, 1400);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, kind, doneEntry]);

  useEffect(() => {
    if (!kind || doneEntry) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, button')) return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft' && idx > 0) setIdx((i) => i - 1);
      if ((e.key === 'b' || e.key === 'B') && step?.reading) sayReading(step);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, doneEntry, idx, step]);

  const finishFlow = () => {
    if (!kind) return;
    stop();
    const dur = Math.max(10, Math.round((Date.now() - startedAt.current) / 1000));
    const readingSteps = steps.filter((s) => s.reading).length;
    const listenBonus = Math.min(7, Math.round((practicedAudio / Math.max(1, readingSteps)) * 7));
    const camBonus = snapshots.length > 0 ? Math.min(6, snapshots.length * 2) : 3;
    const score = Math.min(100, 87 + listenBonus + camBonus);
    const stars = score >= 90 ? 3 : 2;
    const avgPose = snapshots.length
      ? `${Math.round(snapshots.reduce((a, s) => a + s.confidence, 0) / snapshots.length)}% (${snapshots.length} potret)`
      : 'Mengikuti panduan ilustrasi';

    const entry = addRaport({
      area: 'shalat',
      title: `Shalat ${kind.name} (${kind.rakaat} Rakaat)`,
      score,
      stars,
      durationSec: dur,
      details: [
        { label: 'Alur Gerakan', value: `${steps.length}/${steps.length} tuntas berurutan (Niat → Salam)` },
        { label: 'Praktek Kamera / Foto', value: avgPose },
        { label: 'Latihan Bacaan & Tasbih', value: `${practicedAudio}× didengar / diikuti` },
        { label: 'Penyimpanan', value: 'Lokal di perangkat ini (tanpa beban server)' },
      ],
      badge: `Sahabat Shalat ${kind.name}`,
      snapshots: snapshots.length ? snapshots : undefined,
    });
    setDoneEntry(entry);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    chime('good');
    speak(`Alhamdulillah! Shalat ${kind.name} selesai dari awal sampai salam. Ini raport bintangmu!`);
  };

  const goNext = (fromAuto = false) => {
    if (!step) return;
    if (!fromAuto && needTasbih > 0 && tasbih < needTasbih) {
      const nextCount = tasbih + 1;
      setTasbih(nextCount);
      setPracticedAudio((c) => c + 1);
      chime('good');
      const lat = step.reading?.lat[0] ?? '';
      speak(step.reading?.ar[0] ?? lat, { lang: 'ar-SA', fallback: lat });
      return;
    }
    if (idx + 1 >= steps.length) {
      finishFlow();
    } else {
      setIdx((i) => i + 1);
    }
  };

  const tapBead = (n: number) => {
    if (!step?.reading) return;
    setTasbih(Math.max(tasbih, n));
    setPracticedAudio((c) => c + 1);
    chime('good');
    speak(step.reading.ar[0], { lang: 'ar-SA', fallback: step.reading.lat[0] });
  };

  if (!kind) {
    return (
      <div className="page page-shalat">
        <header className="shalat-lobby-head sticker">
          <TunasSays
            text="Selamat datang di Masjid Kecil! Pilih teman shalat dan cara praktekmu — bisa ikuti ilustrasi, Kamera Live AI, atau Kirim Foto gerakan!"
            mood="calm"
            size={104}
          />
          <div className="shalat-prefs">
            <div className="pref-group" role="group" aria-label="Pilih pakaian karakter">
              <span className="pref-label">Teman Peraga:</span>
              <button
                type="button"
                className={`pocket ${outfit === 'koko' ? 'is-on' : ''}`}
                onClick={() => changeOutfit('koko')}
                aria-pressed={outfit === 'koko'}
              >
                Koko & Peci
              </button>
              <button
                type="button"
                className={`pocket ${outfit === 'mukena' ? 'is-on' : ''}`}
                onClick={() => changeOutfit('mukena')}
                aria-pressed={outfit === 'mukena'}
              >
                Mukena
              </button>
            </div>

            <div className="pref-group" role="group" aria-label="Pilih mode praktek awal">
              <span className="pref-label">Mode Praktek:</span>
              <button
                type="button"
                className={`pocket ${practiceMode === 'guide' ? 'is-on' : ''}`}
                onClick={() => setPracticeMode('guide')}
              >
                Ilustrasi
              </button>
              <button
                type="button"
                className={`pocket ${practiceMode === 'camera' ? 'is-on' : ''}`}
                onClick={() => setPracticeMode('camera')}
              >
                <Icon name="camera" size={16} /> Kamera Live
              </button>
              <button
                type="button"
                className={`pocket ${practiceMode === 'upload' ? 'is-on' : ''}`}
                onClick={() => setPracticeMode('upload')}
              >
                <Icon name="photo" size={16} /> Kirim Foto
              </button>
            </div>
          </div>
        </header>

        <section aria-label="Pilih waktu shalat" className="prayer-list">
          {SHALAT.map((s) => {
            const doneCount = shalatRaports.filter((r) => r.title.includes(s.name)).length;
            const meta = TIME_META[s.id] ?? TIME_META.subuh;
            return (
              <button
                key={s.id}
                type="button"
                className={`prayer-row row-${s.id}`}
                onClick={() => startShalat(s)}
                onMouseEnter={() => speak(`Shalat ${s.name}, ${s.rakaat} rakaat.`)}
              >
                <SkyIcon id={s.id} />
                <div className="prayer-row-info">
                  <div className="prayer-row-top">
                    <strong>Shalat {s.name}</strong>
                    <span className="arch-sub">{meta.sky}</span>
                  </div>
                  <span className="arch-desc">{meta.desc}</span>
                </div>
                <span className={`prayer-row-cta ${doneCount > 0 ? 'is-done' : ''}`}>
                  {doneCount > 0 ? `Lulus ${doneCount}× ⭐` : 'Mulai Praktek →'}
                </span>
              </button>
            );
          })}
        </section>

        {shalatRaports.length > 0 && (
          <section className="shalat-history">
            <div className="sec-head">
              <h2>Raport Shalat Terakhir di Perangkat Ini</h2>
              <Link to="/profil" className="btn btn-ghost">Semua Raport</Link>
            </div>
            <RaportCard entry={shalatRaports[0]} profile={profile} />
          </section>
        )}
      </div>
    );
  }

  if (doneEntry) {
    return (
      <div className="page page-shalat">
        <section className="shalat-finish">
          <Burst show />
          <div className="shalat-finish-hero sticker">
            <Mascot mood="cheer" talking={v.speaking} size={118} />
            <div className="shalat-finish-copy">
              <span className="finish-eyebrow">Alhamdulillah, Selesai Sampai Salam!</span>
              <h1>Hebat! Shalat {kind.name} Tuntas</h1>
              <p>
                Seluruh urutan gerakan dan bacaan Shalat {kind.name} telah kamu praktikkan. Raport lengkap beserta dokumentasi
                gerakanmu langsung tersimpan di perangkat ini.
              </p>
            </div>
          </div>

          <RaportCard entry={doneEntry} profile={profile} highlight />

          <div className="finish-actions no-print">
            <button type="button" className="btn btn-leaf btn-big" onClick={() => startShalat(kind)}>
              <Icon name="replay" /> Ulangi Shalat {kind.name}
            </button>
            <button type="button" className="btn btn-ghost btn-big" onClick={() => { stop(); setKind(null); setDoneEntry(null); }}>
              Pilih Waktu Shalat Lain
            </button>
            <Link to="/profil" className="btn btn-ghost btn-big">Buka Buku Raport</Link>
          </div>
        </section>
      </div>
    );
  }

  const rakaatList = Array.from({ length: kind.rakaat }, (_, i) => i + 1);
  const currentVerified = snapshots.some((s) => s.label === step.name);

  return (
    <div className="page page-shalat in-flow">
      <div className="flow-top">
        <button type="button" className="btn btn-back" onClick={() => { stop(); setKind(null); }}>
          <Icon name="back" /> Waktu Shalat
        </button>

        <div className="rakaat-ribbon" aria-label={`Shalat ${kind.name}, rakaat ${step.rakaat} dari ${kind.rakaat}`}>
          {rakaatList.map((rk) => (
            <span key={rk} className={`rk-pill ${rk === step.rakaat ? 'is-now' : rk < step.rakaat ? 'is-done' : ''}`}>
              Rakaat {rk}
            </span>
          ))}
        </div>

        <div className="flow-top-end">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => changeOutfit(outfit === 'koko' ? 'mukena' : 'koko')}
            title="Ganti karakter Koko / Mukena"
          >
            {outfit === 'koko' ? '👳 Koko' : '🧕 Mukena'}
          </button>
          <button
            type="button"
            className={`btn btn-ghost flow-auto ${autoFlow ? 'is-on' : ''}`}
            aria-pressed={autoFlow}
            onClick={() => setAutoFlow((a) => !a)}
          >
            <Icon name={autoFlow ? 'pause' : 'play'} size={18} />
            <span>{autoFlow ? 'Otomatis Aktif' : 'Pandu Otomatis'}</span>
          </button>
        </div>
      </div>

      <ol className="step-river" aria-label="Urutan gerakan shalat berurutan">
        {steps.map((s, i) => {
          const active = i === idx;
          const passed = i < idx;
          return (
            <li key={s.key} className={active ? 'is-now' : passed ? 'is-done' : ''}>
              <button
                type="button"
                onClick={() => { setAutoFlow(false); setIdx(i); }}
                aria-current={active ? 'step' : undefined}
                title={`Rakaat ${s.rakaat}: ${s.name}`}
              >
                <span className="river-num">{i + 1}</span>
                <span className="river-name">{POSE_LABEL[s.pose]}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="shalat-stage">
        <div className="sajadah-card">
          <div className="pose-tag">
            <span>Langkah {idx + 1} dari {steps.length}</span>
            <strong>{step.name}</strong>
          </div>

          {/* 3-Tab Practice Mode Switcher right on the Sajadah Stage */}
          <div className="practice-tabs" role="tablist" aria-label="Mode praktek gerakan">
            <button
              type="button"
              role="tab"
              aria-selected={practiceMode === 'guide'}
              className={`prac-tab ${practiceMode === 'guide' ? 'is-on' : ''}`}
              onClick={() => setPracticeMode('guide')}
            >
              Ilustrasi
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={practiceMode === 'camera'}
              className={`prac-tab ${practiceMode === 'camera' ? 'is-on' : ''}`}
              onClick={() => { setAutoFlow(false); setPracticeMode('camera'); }}
            >
              <Icon name="camera" size={17} /> Kamera Live
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={practiceMode === 'upload'}
              className={`prac-tab ${practiceMode === 'upload' ? 'is-on' : ''}`}
              onClick={() => { setAutoFlow(false); setPracticeMode('upload'); }}
            >
              <Icon name="photo" size={17} /> Kirim Foto
            </button>
          </div>

          <div className={`visual-duo ${practiceMode !== 'guide' ? 'is-split' : ''}`}>
            <div className="figure-wrap">
              <PrayerFigure
                pose={step.pose}
                outfit={outfit}
                timeId={kind.id}
                size={practiceMode === 'guide' ? 276 : 196}
              />
              {currentVerified && <span className="verified-pill">✓ Gerakan Terekam</span>}
            </div>

            <PoseStudio
              pose={step.pose}
              stepName={step.name}
              mode={practiceMode}
              onVerified={onPoseVerified}
            />
          </div>

          <div className="guide-strip">
            <p>{step.guide}</p>
            <button type="button" className="icon-round" onClick={() => sayStep(step)} aria-label="Dengar panduan gerakan">
              <Icon name="sound" />
            </button>
          </div>
        </div>

        <div className="bacaan-card">
          {step.reading ? (
            <>
              <div className="bacaan-head">
                <h2>Bacaan {POSE_LABEL[step.pose]}</h2>
                <div className="bacaan-tools">
                  <button type="button" className="btn btn-leaf" onClick={() => sayReading(step)}>
                    <Icon name="sound" size={20} /> Dengarkan Bacaan
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowArti((s) => !s)} aria-pressed={showArti}>
                    {showArti ? 'Sembunyikan Arti' : 'Lihat Arti'}
                  </button>
                </div>
              </div>

              <div className="ayat-list">
                {step.reading.ar.map((ar, i) => (
                  <button
                    type="button"
                    key={i}
                    className="ayat-item"
                    onClick={() => {
                      setPracticedAudio((c) => c + 1);
                      speak(ar, { lang: 'ar-SA', rate: 0.78, fallback: step.reading!.lat[i] });
                    }}
                  >
                    <span className="ar" lang="ar" dir="rtl">{ar}</span>
                    <span className="lat">{step.reading!.lat[i]}</span>
                  </button>
                ))}
              </div>

              {showArti && <p className="arti-box">Artinya: “{step.reading.arti}”</p>}

              {needTasbih > 0 && (
                <div className="tasbih-box" aria-label={`Hitung bacaan ${needTasbih} kali`}>
                  <span>Sentuh manik tasbih sambil membaca {needTasbih}×:</span>
                  <div className="beads">
                    {Array.from({ length: needTasbih }, (_, i) => {
                      const n = i + 1;
                      const lit = tasbih >= n;
                      return (
                        <button
                          key={n}
                          type="button"
                          className={`bead ${lit ? 'is-lit' : ''}`}
                          onClick={() => tapBead(n)}
                          aria-pressed={lit}
                        >
                          {n}×
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="niat-only">
              <Mascot mood="calm" talking={v.speaking} size={100} />
              <div>
                <strong>Tenangkan Hati Menghadap Kiblat</strong>
                <p>Berdiri tegak di atas sajadah, luruskan pandangan ke tempat sujud, dan siap mengangkat tangan untuk Takbiratul Ihram.</p>
              </div>
            </div>
          )}

          {snapshots.length > 0 && (
            <div className="mini-snaps-bar">
              <span>Potret praktek tersimpan ({snapshots.length}):</span>
              <div className="mini-snaps-row">
                {snapshots.map((s, i) => (
                  <img key={i} src={s.img} alt={s.label} title={`${s.label} (${s.confidence}%)`} />
                ))}
              </div>
            </div>
          )}

          <div className="flow-nav">
            <button
              type="button"
              className="btn btn-ghost btn-big"
              disabled={idx === 0}
              onClick={() => { setAutoFlow(false); setIdx((i) => Math.max(0, i - 1)); }}
            >
              <Icon name="back" /> Sebelumnya
            </button>

            <button type="button" className="btn btn-leaf btn-big flow-next" onClick={() => goNext()}>
              {needTasbih > 0 && tasbih < needTasbih ? (
                <>Baca Tasbih ({tasbih + 1}/{needTasbih})</>
              ) : idx + 1 >= steps.length ? (
                <>Selesai Salam & Lihat Raport <Icon name="check" /></>
              ) : (
                <>Gerakan Berikutnya <Icon name="next" /></>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
