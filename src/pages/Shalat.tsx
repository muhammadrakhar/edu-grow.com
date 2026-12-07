import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PrayerFigure } from '../components/PrayerFigure';
import { TunasSays, Burst } from '../components/Tunas';
import { Mascot } from '../components/Mascot';
import { Icon } from '../components/Icon';
import { RaportCard } from '../components/RaportCard';
import { SHALAT, buildFlow, POSE_LABEL, type ShalatKind, type Step } from '../data/shalat';
import { addRaport, useProfile, useRaport, type RaportEntry } from '../lib/store';
import { chime, speak, stop, useVoice } from '../lib/voice';

export default function Shalat() {
  const profile = useProfile();
  const age = profile?.age ?? '4-5';
  const allRaports = useRaport();
  const v = useVoice();

  const [kind, setKind] = useState<ShalatKind | null>(null);
  const [idx, setIdx] = useState(0);
  const [tasbih, setTasbih] = useState(0);
  const [autoFlow, setAutoFlow] = useState(false);
  const [showArti, setShowArti] = useState(age !== '4-5');
  const [practicedAudio, setPracticedAudio] = useState(0);
  const [doneEntry, setDoneEntry] = useState<RaportEntry | null>(null);
  const startedAt = useRef(0);

  const steps: Step[] = useMemo(() => (kind ? buildFlow(kind) : []), [kind]);
  const step = steps[idx];
  const needTasbih = step?.reading?.repeat ?? 0;

  const shalatRaports = useMemo(
    () => allRaports.filter((r) => r.area === 'shalat' && (!profile || r.profileId === profile.id)),
    [allRaports, profile],
  );

  const startShalat = (k: ShalatKind) => {
    setKind(k);
    setIdx(0);
    setTasbih(0);
    setPracticedAudio(0);
    setDoneEntry(null);
    setAutoFlow(false);
    startedAt.current = Date.now();
  };

  const sayStep = async (s: Step) => {
    const intro = `Rakaat ${s.rakaat}. ${s.name}. ${s.guide}`;
    await speak(intro);
  };

  const sayReading = async (s: Step) => {
    if (!s.reading) return;
    setPracticedAudio((n) => n + 1);
    const arText = s.reading.ar.join(' . ');
    const latText = s.reading.lat.join('. ');
    await speak(arText, { lang: 'ar-SA', rate: 0.78, fallback: latText });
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

  // Keyboard navigation on desktop: ArrowRight / Space = next, ArrowLeft = prev, B = bacaan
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
    const listenBonus = Math.min(12, Math.round((practicedAudio / Math.max(1, readingSteps)) * 12));
    const score = Math.min(100, 88 + listenBonus);
    const stars = score >= 92 ? 3 : 2;
    const entry = addRaport({
      area: 'shalat',
      title: `Shalat ${kind.name} (${kind.rakaat} Rakaat)`,
      score,
      stars,
      durationSec: dur,
      details: [
        { label: 'Alur Gerakan', value: `${steps.length}/${steps.length} tuntas berurutan (Niat → Salam)` },
        { label: 'Jumlah Rakaat', value: `${kind.rakaat} rakaat` },
        { label: 'Latihan Bacaan & Tasbih', value: `${practicedAudio}x didengar / diikuti` },
        { label: 'Penyimpanan', value: 'Tersimpan lokal di perangkat ini' },
      ],
      badge: `Sahabat Shalat ${kind.name}`,
    });
    setDoneEntry(entry);
    chime('good');
    speak(`Alhamdulillah! Shalat ${kind.name} selesai dari awal sampai salam. Ini raport bintangmu!`);
  };

  const goNext = (fromAuto = false) => {
    if (!step) return;
    if (!fromAuto && needTasbih > 0 && tasbih < needTasbih) {
      const nextCount = tasbih + 1;
      setTasbih(nextCount);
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
    const nextCount = Math.max(tasbih, n);
    setTasbih(nextCount);
    setPracticedAudio((c) => c + 1);
    chime('good');
    speak(step.reading.ar[0], { lang: 'ar-SA', fallback: step.reading.lat[0] });
  };

  if (!kind) {
    return (
      <div className="page page-shalat">
        <header className="page-head">
          <TunasSays
            text="Selamat datang di Masjid Kecil! Pilih waktu shalat, lalu kita praktik berurutan dari niat sampai salam."
            mood="calm"
            size={102}
          />
        </header>

        <section aria-label="Pilih waktu shalat" className="prayer-times">
          {SHALAT.map((s, i) => {
            const doneCount = shalatRaports.filter((r) => r.title.includes(s.name)).length;
            return (
              <button
                key={s.id}
                className={`time-arch arch-${s.id}`}
                style={{ '--idx': i } as React.CSSProperties}
                onClick={() => startShalat(s)}
                onMouseEnter={() => speak(`Shalat ${s.name}, ${s.rakaat} rakaat.`)}
              >
                <span className="arch-dome" aria-hidden="true">
                  <b>{s.rakaat}</b>
                  <small>rakaat</small>
                </span>
                <strong>Shalat {s.name}</strong>
                <span className="arch-meta">{doneCount > 0 ? `Sudah latihan ${doneCount}x ⭐` : 'Mulai dari niat → salam'}</span>
              </button>
            );
          })}
        </section>

        {shalatRaports.length > 0 && (
          <section className="shalat-history">
            <div className="sec-head">
              <h2>Raport Shalat di Perangkat Ini</h2>
              <Link to="/profil" className="btn btn-ghost">Semua raport</Link>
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
          <div className="shalat-finish-top">
            <Mascot mood="cheer" talking={v.speaking} size={120} />
            <div>
              <h1>Alhamdulillah, Tuntas!</h1>
              <p>Kamu sudah mengikuti seluruh gerakan dan bacaan Shalat {kind.name} secara berurutan hingga salam. Raportmu langsung tersimpan di perangkat ini tanpa perlu mengisi ulasan.</p>
            </div>
          </div>

          <RaportCard entry={doneEntry} profile={profile} highlight />

          <div className="finish-actions no-print">
            <button className="btn btn-leaf btn-big" onClick={() => startShalat(kind)}>
              <Icon name="replay" /> Ulangi Shalat {kind.name}
            </button>
            <button className="btn btn-ghost btn-big" onClick={() => { stop(); setKind(null); setDoneEntry(null); }}>
              Pilih Shalat Lain
            </button>
            <Link to="/profil" className="btn btn-ghost btn-big">Buka Buku Raport</Link>
          </div>
        </section>
      </div>
    );
  }

  const rakaatList = Array.from({ length: kind.rakaat }, (_, i) => i + 1);

  return (
    <div className="page page-shalat in-flow">
      <div className="flow-top">
        <button className="btn btn-back" onClick={() => { stop(); setKind(null); }}>
          <Icon name="back" /> Waktu Shalat
        </button>

        <div className="rakaat-ribbon" aria-label={`Shalat ${kind.name}, rakaat ${step.rakaat} dari ${kind.rakaat}`}>
          {rakaatList.map((rk) => (
            <span key={rk} className={`rk-pill ${rk === step.rakaat ? 'is-now' : rk < step.rakaat ? 'is-done' : ''}`}>
              Rakaat {rk}
            </span>
          ))}
        </div>

        <button
          type="button"
          className={`btn btn-ghost flow-auto ${autoFlow ? 'is-on' : ''}`}
          aria-pressed={autoFlow}
          onClick={() => setAutoFlow((a) => !a)}
        >
          <Icon name={autoFlow ? 'pause' : 'play'} size={18} />
          <span>{autoFlow ? 'Alur Otomatis' : 'Pandu Otomatis'}</span>
        </button>
      </div>

      {/* Continuous step river — shows where we are in the uninterrupted sequence */}
      <ol className="step-river" aria-label="Urutan gerakan shalat">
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
            <span>Gerakan {idx + 1} / {steps.length}</span>
            <strong>{step.name}</strong>
          </div>
          <PrayerFigure pose={step.pose} size={250} />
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
              <Mascot mood="calm" talking={v.speaking} size={96} />
              <p>Tenangkan hati, menghadap kiblat, dan bersiap mengangkat tangan takbiratul ihram.</p>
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
