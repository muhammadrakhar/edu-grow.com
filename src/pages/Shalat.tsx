import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PrayerFigure, type Outfit } from '../components/PrayerFigure';
import { PoseStudio, type PracticeMode } from '../components/PoseStudio';
import { FeatureSectionShell } from '../components/FeatureSectionShell';
import { RecitationMicPanel } from '../components/RecitationMicPanel';
import { Burst } from '../components/Tunas';
import { CharacterStage } from '../components/CharacterStage';
import { FestiveGarland } from '../components/IslamicDecor';
import { Icon } from '../components/Icon';
import { RaportCard } from '../components/RaportCard';
import { SHALAT, buildFlow, POSE_LABEL, type Pose, type ShalatKind, type Step } from '../data/shalat';
import { addRaport, useProfile, useRaport, type PoseSnapshot, type RaportEntry } from '../lib/store';
import { useUserSession } from '../lib/auth';
import {
  buildMotionSessionSummary,
  saveMotionSession,
  type MotionSessionSummary,
  type MotionStepScore,
} from '../services/motionScoringService';
import type { RecitationEvaluation } from '../services/recitationAudioService';
import { markCurriculumSectionDone, type CurriculumSectionKey } from '../services/curriculumService';
import { recordFeaturePracticeGrade } from '../services/gradeService';
import { chime, speak, stop, useVoice } from '../lib/voice';

const TIME_META: Record<
  string,
  { sky: string; desc: string; grad: string; dark?: boolean; accent: string }
> = {
  subuh: {
    sky: 'Fajar Sejuk',
    desc: 'Udara pagi saat fajar menyingsing',
    grad: 'linear-gradient(135deg, #4A5F9E 0%, #8E82C8 48%, #FFB899 100%)',
    dark: true,
    accent: '#5C6FB3',
  },
  dzuhur: {
    sky: 'Siang Cerah',
    desc: 'Matahari tinggi di langit biru',
    grad: 'linear-gradient(135deg, #29A9F8 0%, #6CD0FF 55%, #BCEBFF 100%)',
    dark: true,
    accent: '#1E95E5',
  },
  ashar: {
    sky: 'Sore Hangat',
    desc: 'Cahaya keemasan menjelang sore',
    grad: 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 52%, #FDE68A 100%)',
    dark: false,
    accent: '#D98207',
  },
  maghrib: {
    sky: 'Senja Jingga',
    desc: 'Matahari terbenam di ufuk barat',
    grad: 'linear-gradient(135deg, #6B4298 0%, #C85A89 50%, #FF9668 100%)',
    dark: true,
    accent: '#9F4D8F',
  },
  isya: {
    sky: 'Malam Bintang',
    desc: 'Bulan sabit & bintang berkilau',
    grad: 'linear-gradient(135deg, #1E2552 0%, #323F7E 55%, #4C5B9E 100%)',
    dark: true,
    accent: '#39468A',
  },
};

const MATERI_POSES: { pose: Pose; title: string; summary: string; ar: string; lat: string }[] = [
  {
    pose: 'takbir',
    title: '1. Takbiratul Ihram',
    summary: 'Angkat kedua tangan sejajar bahu atau telinga, telapak menghadap kiblat.',
    ar: 'اللّٰهُ أَكْبَرُ',
    lat: 'Allāhu akbar',
  },
  {
    pose: 'sedekap',
    title: '2. Bersedekap & Al-Fatihah',
    summary: 'Letakkan tangan kanan di atas pergelangan tangan kiri di dada sambil berdiri tenang.',
    ar: 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ',
    lat: 'Al-ḥamdu lillāhi rabbil-‘ālamīn',
  },
  {
    pose: 'rukuk',
    title: '3. Rukuk Tuma’ninah',
    summary: 'Membungkuk 90° dengan punggung rata, kedua telapak tangan memegang lutut.',
    ar: 'سُبْحَانَ رَبِّيَ الْعَظِيْمِ وَبِحَمْدِهِ',
    lat: 'Subḥāna rabbiyal-‘aẓīmi wa biḥamdih (3×)',
  },
  {
    pose: 'sujud',
    title: '4. Sujud Khusyuk',
    summary: 'Dahi, hidung, dua telapak tangan, dua lutut, dan ujung jari kaki menempel sajadah.',
    ar: 'سُبْحَانَ رَبِّيَ الْاَعْلٰى وَبِحَمْدِهِ',
    lat: 'Subḥāna rabbiyal-a‘lā wa biḥamdih (3×)',
  },
  {
    pose: 'duduk',
    title: '5. Duduk Tasyahud',
    summary: 'Duduk tenang dengan punggung tegak dan telapak tangan di atas paha dekat lutut.',
    ar: 'اَلتَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلّٰهِ',
    lat: 'At-taḥiyyātul-mubārakātuṣ-ṣalawātuṭ-ṭayyibātu lillāh',
  },
  {
    pose: 'salamKanan',
    title: '6. Salam Kanan & Kiri',
    summary: 'Tolehkan wajah ke bahu kanan lalu ke bahu kiri dengan penuh ketenangan.',
    ar: 'اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ',
    lat: 'As-salāmu ‘alaikum wa raḥmatullāh',
  },
];

function SkyBannerSvg({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 240 96" className="prayer-sky-svg" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      {id === 'subuh' && (
        <g>
          <circle cx="44" cy="22" r="1.8" fill="#FFF9DB" />
          <circle cx="195" cy="18" r="2" fill="#FFF9DB" />
          <circle cx="176" cy="68" r="24" fill="#FFE082" opacity="0.88" />
        </g>
      )}
      {id === 'dzuhur' && (
        <g>
          <circle cx="188" cy="28" r="17" fill="#FFE047" />
          <circle cx="188" cy="28" r="24" fill="#FFE047" opacity="0.25" />
          <path d="M24 54h48a10 10 0 0 0 0-20 14 14 0 0 0-27-4 11 11 0 0 0-21 24z" fill="#FFFFFF" opacity="0.82" />
        </g>
      )}
      {id === 'ashar' && (
        <g>
          <circle cx="182" cy="36" r="16" fill="#FFF3BF" />
          <path d="M22 60h56a11 11 0 0 0 0-22 15 15 0 0 0-29-4 12 12 0 0 0-27 26z" fill="#FFFFFF" opacity="0.76" />
        </g>
      )}
      {id === 'maghrib' && (
        <g>
          <circle cx="170" cy="68" r="25" fill="#FFD166" opacity="0.92" />
          <circle cx="48" cy="22" r="1.8" fill="#FFF3BF" />
          <circle cx="96" cy="18" r="1.5" fill="#FFF3BF" />
        </g>
      )}
      {id === 'isya' && (
        <g>
          <path d="M180 14a15 15 0 1 0 13 22 12 12 0 1 1-13-22z" fill="#FFE066" />
          <circle cx="38" cy="22" r="2" fill="#FFF9DB" />
          <circle cx="88" cy="32" r="1.6" fill="#FFF9DB" />
          <circle cx="128" cy="18" r="2.1" fill="#FFF9DB" />
        </g>
      )}
      <g fill={id === 'ashar' ? 'rgba(120,53,15,0.13)' : 'rgba(255,255,255,0.2)'}>
        <path d="M0 84Q75 74 148 82T240 80V98H0Z" />
        <rect x="142" y="54" width="6" height="32" rx="1.5" />
        <path d="M141 55c0-4 2-6.5 4-8 2 1.5 4 4 4 8z" />
        <path d="M153 84V72c0-11 8-18 19-21 11 3 19 10 19 21v12z" />
        <rect x="196" y="58" width="5.5" height="28" rx="1.5" />
        <path d="M195 59c0-3.5 1.8-6 3.7-7.5 1.9 1.5 3.7 4 3.7 7.5z" />
      </g>
    </svg>
  );
}

export default function Shalat() {
  const user = useUserSession();
  const profile = useProfile();
  const studentId = user?.id ?? profile?.id ?? 'tamu';
  const age = profile?.age ?? '4-5';
  const allRaports = useRaport();
  const v = useVoice();

  const [sectionTab, setSectionTab] = useState<CurriculumSectionKey>('latihan');
  const [materiIdx, setMateriIdx] = useState(0);

  const [outfit, setOutfit] = useState<Outfit>(() => (localStorage.getItem('eg.outfit') === 'mukena' ? 'mukena' : 'koko'));
  const [practiceMode, setPracticeMode] = useState<PracticeMode>('camera');
  const [previewTime, setPreviewTime] = useState<string>('subuh');
  const [kind, setKind] = useState<ShalatKind | null>(null);
  const [idx, setIdx] = useState(0);
  const [tasbih, setTasbih] = useState(0);
  const [autoFlow, setAutoFlow] = useState(false);
  const [showArti, setShowArti] = useState(age !== '4-5');
  const [practicedAudio, setPracticedAudio] = useState(0);
  const [snapshots, setSnapshots] = useState<PoseSnapshot[]>([]);
  const [motionScores, setMotionScores] = useState<Record<string, MotionStepScore>>({});
  const [recitationScores, setRecitationScores] = useState<Record<string, RecitationEvaluation>>({});
  const [sessionSummary, setSessionSummary] = useState<MotionSessionSummary | null>(null);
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
    setSectionTab('latihan');
    setKind(k);
    if (initialMode) setPracticeMode(initialMode);
    setIdx(0);
    setTasbih(0);
    setPracticedAudio(0);
    setSnapshots([]);
    setMotionScores({});
    setRecitationScores({});
    setSessionSummary(null);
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

  const onStepScored = useCallback((scored: MotionStepScore) => {
    setMotionScores((prev) => {
      const old = prev[scored.stepKey];
      // Simpan skor terbaik agar tidak turun jika anak re-capture
      if (old && old.status === 'pass' && scored.score < old.score) {
        return { ...prev, [scored.stepKey]: { ...old, attempts: old.attempts + 1 } };
      }
      return { ...prev, [scored.stepKey]: scored };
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

  const finishFlow = async () => {
    if (!kind) return;
    stop();
    const dur = Math.max(10, Math.round((Date.now() - startedAt.current) / 1000));
    const recList = Object.values(recitationScores);
    const avgRecitation = recList.length
      ? Math.round(recList.reduce((sum, r) => sum + r.score, 0) / recList.length)
      : null;

    const summary = buildMotionSessionSummary({
      studentId,
      activityTitle: `Salat ${kind.name} (${kind.rakaat} Rakaat)`,
      totalSteps: steps.length,
      stepScores: Object.values(motionScores),
      recitationScore: avgRecitation,
    });
    await saveMotionSession(summary);
    setSessionSummary(summary);

    const score = summary.combinedScore;
    const stars = score >= 88 ? 3 : score >= 70 ? 2 : 1;
    const avgPose = snapshots.length
      ? `${summary.motionScore}/100 (${summary.passCount} pass · ${snapshots.length} potret)`
      : `${summary.motionScore}/100 (panduan gerakan)`;
    const micDetail =
      avgRecitation !== null
        ? `${avgRecitation}/100 (${recList.length} langkah bacaan dinilai)`
        : `${practicedAudio}× didengar / diikuti`;

    const entry = addRaport({
      area: 'shalat',
      title: `Salat ${kind.name} (${kind.rakaat} Rakaat)`,
      score,
      stars,
      durationSec: dur,
      details: [
        { label: 'Alur Gerakan', value: `${steps.length}/${steps.length} tuntas berurutan (Niat → Salam)` },
        { label: 'Skor Gerakan AI', value: avgPose },
        { label: 'Skor Bacaan Mic', value: micDetail },
        { label: 'Ringkasan Status', value: `${summary.passCount} Pass · ${summary.retryCount} Retry · ${summary.missCount} Miss` },
      ],
      badge: `Sahabat Salat ${kind.name}`,
      snapshots: snapshots.length ? snapshots : undefined,
    });

    markCurriculumSectionDone(studentId, 'salat', 'latihan');
    await recordFeaturePracticeGrade({
      studentId,
      classId: user?.classId,
      subjectId: 'sub-salat',
      score,
      note: `Salat ${kind.name}: Gerakan ${summary.motionScore}${avgRecitation !== null ? `, Bacaan Mic ${avgRecitation}` : ''}.`,
    });

    setDoneEntry(entry);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    chime('fanfare');
    speak(
      `Alhamdulillah, MasyaAllah hebat sekali! Salat ${kind.name} selesai tuntas dengan nilai ${score}. Ini raport bintangmu!`,
    );
  };

  const goNext = (fromAuto = false) => {
    if (!step) return;
    if (!fromAuto && needTasbih > 0 && tasbih < needTasbih) {
      const nextCount = tasbih + 1;
      setTasbih(nextCount);
      setPracticedAudio((c) => c + 1);
      chime('tasbih');
      const lat = step.reading?.lat[0] ?? '';
      speak(step.reading?.ar[0] ?? lat, { lang: 'ar-SA', fallback: lat });
      return;
    }
    if (idx + 1 >= steps.length) {
      void finishFlow();
    } else {
      setIdx((i) => i + 1);
    }
  };

  const tapBead = (n: number) => {
    if (!step?.reading) return;
    setTasbih(Math.max(tasbih, n));
    setPracticedAudio((c) => c + 1);
    chime('tasbih');
    speak(step.reading.ar[0], { lang: 'ar-SA', fallback: step.reading.lat[0] });
  };

  /* -------------------- BAGIAN 2: MATERI SALAT KIDS -------------------- */
  const activeMateri = MATERI_POSES[materiIdx] ?? MATERI_POSES[0];
  const materiNode = (
    <div className="salat-materi-wrap">
      <section className="clean-card salat-materi-stage">
        <div className="salat-materi-left">
          <span className="world-kicker is-teal">۞ Materi Inti · 6 Gerakan & Bacaan Kunci Salat</span>
          <h2>{activeMateri.title}</h2>
          <p>{activeMateri.summary}</p>

          <div className="salat-materi-reading">
            <span className="ar" lang="ar" dir="rtl">{activeMateri.ar}</span>
            <small>{activeMateri.lat}</small>
          </div>

          <div className="salat-materi-actions">
            <button
              type="button"
              className="btn btn-leaf btn-sm"
              onClick={() => speak(activeMateri.ar, { lang: 'ar-SA', rate: 0.78, fallback: activeMateri.lat })}
            >
              <Icon name="sound" size={16} /> Dengar Bacaan
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => speak(`${activeMateri.title}. ${activeMateri.summary}`)}
            >
              <Icon name="play" size={15} /> Dengar Penjelasan
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => changeOutfit(outfit === 'koko' ? 'mukena' : 'koko')}
            >
              {outfit === 'koko' ? '👳 Ganti Mukena' : '🧕 Ganti Koko'}
            </button>
          </div>

          <div className="salat-materi-pills" role="tablist" aria-label="Pilih materi gerakan salat">
            {MATERI_POSES.map((m, i) => (
              <button
                key={m.title}
                type="button"
                role="tab"
                aria-selected={i === materiIdx}
                className={`pocket ${i === materiIdx ? 'is-on' : ''}`}
                onClick={() => setMateriIdx(i)}
              >
                {m.title}
              </button>
            ))}
          </div>
        </div>

        <div className="salat-materi-visual">
          <PrayerFigure pose={activeMateri.pose} outfit={outfit} timeId="subuh" size={230} />
          <span className="preview-caption">Peragaan {POSE_LABEL[activeMateri.pose]}</span>
        </div>
      </section>

      <section className="clean-card salat-waktu-table">
        <h3>🕌 Mengenal 5 Waktu Salat Fardu</h3>
        <div className="salat-waktu-chips">
          {SHALAT.map((s) => (
            <button
              key={s.id}
              type="button"
              className="waktu-mini-card"
              onClick={() => speak(`Salat ${s.name}, ${s.rakaat} rakaat. ${s.niat}`)}
            >
              <strong>Salat {s.name}</strong>
              <span>{s.rakaat} Rakaat</span>
              <small>{TIME_META[s.id]?.sky}</small>
            </button>
          ))}
        </div>
      </section>
    </div>
  );

  /* -------------------- BAGIAN 3: LATIHAN SALAT KIDS (KAMERA AI + MIC) -------------------- */
  let latihanNode: JSX.Element;

  if (!kind) {
    const activeSky = TIME_META[previewTime] ?? TIME_META.subuh;
    latihanNode = (
      <>
        <section className="shalat-courtyard has-garland">
          <FestiveGarland />
          <div className="courtyard-main">
            <div className="courtyard-copy">
              <div className="courtyard-tunas">
                <CharacterStage mood="calm" speaking={v.speaking} size={82} activeTab={sectionTab} />
                <span className="world-kicker is-teal">۞ Mushola EduGrow · Alur Niat → Salam</span>
              </div>
              <h1 className="storybook-title">Mengenal Ibadah Salat</h1>
              <p>
                Pilih teman peragamu dan cara latihan — praktek langsung di depan <strong>Kamera Live AI</strong>{' '}
                (dengan kalibrasi & setelan parameter), <strong>Kirim Foto Gerakan</strong>, serta{' '}
                <strong>Deteksi Bacaan Mic</strong> pada setiap langkah doa!
              </p>

              <div className="courtyard-controls">
                <div className="pref-box">
                  <small>Pakaian Peraga</small>
                  <div className="pref-pills">
                    <button
                      type="button"
                      className={outfit === 'koko' ? 'is-on' : ''}
                      onClick={() => changeOutfit('koko')}
                    >
                      👳 Koko & Peci
                    </button>
                    <button
                      type="button"
                      className={outfit === 'mukena' ? 'is-on' : ''}
                      onClick={() => changeOutfit('mukena')}
                    >
                      🧕 Mukena
                    </button>
                  </div>
                </div>

                <div className="pref-box">
                  <small>Mode Kamera Praktek</small>
                  <div className="pref-pills">
                    <button
                      type="button"
                      className={practiceMode !== 'upload' ? 'is-on' : ''}
                      onClick={() => setPracticeMode('camera')}
                    >
                      <Icon name="camera" size={15} /> Kamera Live
                    </button>
                    <button
                      type="button"
                      className={practiceMode === 'upload' ? 'is-on' : ''}
                      onClick={() => setPracticeMode('upload')}
                    >
                      <Icon name="photo" size={15} /> Kirim Foto
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="courtyard-preview">
              <PrayerFigure pose="takbir" outfit={outfit} timeId={previewTime} size={215} />
              <span className="preview-caption">Suasana {activeSky.sky}</span>
            </div>
          </div>
        </section>

        <section aria-label="Pilih waktu salat" className="shalat-sky-grid">
          {SHALAT.map((s) => {
            const doneCount = shalatRaports.filter((r) => r.title.includes(s.name)).length;
            const meta = TIME_META[s.id] ?? TIME_META.subuh;
            return (
              <article
                key={s.id}
                className={`sky-prayer-card ${doneCount > 0 ? 'is-done' : ''}`}
                onMouseEnter={() => {
                  setPreviewTime(s.id);
                  speak(`Salat ${s.name}, ${s.rakaat} rakaat.`);
                }}
                onClick={() => startShalat(s)}
              >
                <div
                  className={`sky-card-banner ${meta.dark ? 'is-dark' : ''}`}
                  style={{ background: meta.grad }}
                >
                  <SkyBannerSvg id={s.id} />
                  <span className="sky-rakaat-pill">{s.rakaat} Rakaat</span>
                  <div className="sky-card-title">
                    <small>{meta.sky}</small>
                    <h2>Salat {s.name}</h2>
                  </div>
                </div>

                <div className="sky-card-foot">
                  <p>{meta.desc}</p>
                  <div className="sky-card-cta-row">
                    {doneCount > 0 ? (
                      <span className="sky-done-badge">⭐ Lulus {doneCount}×</span>
                    ) : (
                      <span className="sky-ready-text">Kamera AI + Mic</span>
                    )}
                    <button
                      type="button"
                      className="btn btn-sky btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        startShalat(s);
                      }}
                    >
                      START <Icon name="play" size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {shalatRaports.length > 0 && (
          <section className="shalat-history">
            <div className="sec-head">
              <h2>Raport Salat Terakhir di Perangkat Ini</h2>
              <Link to="/profil" className="btn btn-ghost">Semua Raport</Link>
            </div>
            <RaportCard entry={shalatRaports[0]} profile={profile} />
          </section>
        )}
      </>
    );
  } else if (doneEntry) {
    latihanNode = (
      <section className="shalat-finish">
        <Burst show />
        <div className="shalat-finish-hero sticker">
          <CharacterStage mood="cheer" speaking={v.speaking} size={115} activeTab={sectionTab} completed />
          <div className="shalat-finish-copy">
            <span className="finish-eyebrow">Alhamdulillah, Selesai Sampai Salam!</span>
            <h1>Hebat! Salat {kind.name} Tuntas</h1>
            <p>
              Seluruh urutan gerakan dan bacaan Salat {kind.name} telah dinilai. Skor akhir otomatis masuk ke Raport
              Anak dan layanan penilaian kelas (`Salat Kids`).
            </p>
          </div>
        </div>

        {sessionSummary && (
          <div className="motion-summary-strip clean-card">
            <div className="ms-stat">
              <small>Skor Gerakan AI</small>
              <strong>{sessionSummary.motionScore}/100</strong>
            </div>
            <div className="ms-stat">
              <small>Skor Bacaan Mic</small>
              <strong>{sessionSummary.recitationScore !== null ? `${sessionSummary.recitationScore}/100` : '—'}</strong>
            </div>
            <div className="ms-stat is-accent">
              <small>Skor Akhir Gabungan</small>
              <strong>{sessionSummary.combinedScore}/100</strong>
            </div>
            <div className="ms-stat">
              <small>Status Gerakan</small>
              <span>
                {sessionSummary.passCount} Pass · {sessionSummary.retryCount} Retry · {sessionSummary.missCount} Miss
              </span>
            </div>
          </div>
        )}

        <RaportCard entry={doneEntry} profile={profile} highlight />

        <div className="finish-actions no-print">
          <button type="button" className="btn btn-leaf btn-big" onClick={() => startShalat(kind)}>
            <Icon name="replay" /> Ulangi Salat {kind.name}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-big"
            onClick={() => {
              stop();
              setKind(null);
              setDoneEntry(null);
            }}
          >
            Pilih Waktu Salat Lain
          </button>
          <Link to="/profil" className="btn btn-ghost btn-big">Buka Buku Raport</Link>
        </div>
      </section>
    );
  } else {
    const rakaatList = Array.from({ length: kind.rakaat }, (_, i) => i + 1);
    const currentStepMotion = motionScores[step.key];
    const currentVerified = snapshots.some((s) => s.label === step.name) || currentStepMotion?.status === 'pass';
    const currentRecitation = recitationScores[step.key] ?? null;

    latihanNode = (
      <>
        <div className="flow-top">
          <button type="button" className="btn btn-back" onClick={() => { stop(); setKind(null); }}>
            <Icon name="back" /> Waktu Salat
          </button>

          <div className="rakaat-ribbon" aria-label={`Salat ${kind.name}, rakaat ${step.rakaat} dari ${kind.rakaat}`}>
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

        <ol className="step-river" aria-label="Urutan gerakan salat berurutan">
          {steps.map((s, i) => {
            const active = i === idx;
            const passed = i < idx || motionScores[s.key]?.status === 'pass';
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
          {/* LEFT PANEL: Animated Mushola Illustration & Step Instruction */}
          <div className="sajadah-card">
            <div className="pose-tag">
              <span>Langkah {idx + 1} dari {steps.length}</span>
              <strong>{step.name}</strong>
            </div>

            <div className="visual-duo">
              <div className="figure-wrap">
                <PrayerFigure
                  pose={step.pose}
                  outfit={outfit}
                  timeId={kind.id}
                  size={276}
                />
                {currentVerified && (
                  <span className="verified-pill">
                    ✓ Gerakan Pass {currentStepMotion ? `(${currentStepMotion.score}%)` : ''}
                  </span>
                )}
              </div>
            </div>

            <div className="guide-strip">
              <p>{step.guide}</p>
              <button type="button" className="icon-round" onClick={() => sayStep(step)} aria-label="Dengar panduan gerakan">
                <Icon name="sound" />
              </button>
            </div>
          </div>

          {/* RIGHT PANEL: Live Camera AI (Tunable) / Photo Upload Practice */}
          <div className="camera-card">
            <div className="pose-tag">
              <span>Studio Praktek AI</span>
              <strong>Cek Postur {POSE_LABEL[step.pose]}</strong>
            </div>

            <div className="practice-tabs is-two" role="tablist" aria-label="Pilihan kamera atau kirim foto">
              <button
                type="button"
                role="tab"
                aria-selected={practiceMode !== 'upload'}
                className={`prac-tab ${practiceMode !== 'upload' ? 'is-on' : ''}`}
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

            <PoseStudio
              pose={step.pose}
              stepKey={step.key}
              stepName={step.name}
              mode={practiceMode === 'upload' ? 'upload' : 'camera'}
              onModeChange={setPracticeMode}
              onVerified={onPoseVerified}
              onStepScored={onStepScored}
            />

            {snapshots.length > 0 && (
              <div className="mini-snaps-bar">
                <span>Potret tersimpan ({snapshots.length}):</span>
                <div className="mini-snaps-row">
                  {snapshots.map((s, i) => (
                    <img key={i} src={s.img} alt={s.label} title={`${s.label} (${s.confidence}%)`} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* BOTTOM FULL-WIDTH WIDE BAR: Bacaan / Niat + Deteksi Bacaan Mic + Tasbih + Flow Controls */}
          <div className="bacaan-card is-bottom-wide">
            {step.reading ? (
              <>
                <div className="bacaan-wide-top">
                  <div className="bacaan-title-group">
                    <h2>Bacaan · {step.name}</h2>
                    <div className="bacaan-tools">
                      <button type="button" className="btn btn-leaf btn-sm" onClick={() => sayReading(step)}>
                        <Icon name="sound" size={17} /> Dengarkan Bacaan
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowArti((s) => !s)} aria-pressed={showArti}>
                        {showArti ? 'Tutup Arti' : 'Lihat Arti'}
                      </button>
                    </div>
                  </div>

                  {needTasbih > 0 && (
                    <div className="tasbih-box is-inline" aria-label={`Hitung bacaan ${needTasbih} kali`}>
                      <span>Tasbih {needTasbih}×:</span>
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

                  <div className="flow-nav is-inline">
                    <button
                      type="button"
                      className="btn btn-ghost"
                      disabled={idx === 0}
                      onClick={() => { setAutoFlow(false); setIdx((i) => Math.max(0, i - 1)); }}
                    >
                      <Icon name="back" /> Sebelumnya
                    </button>
                    <button type="button" className="btn btn-leaf flow-next" onClick={() => goNext()}>
                      {needTasbih > 0 && tasbih < needTasbih ? (
                        <>Baca Tasbih ({tasbih + 1}/{needTasbih})</>
                      ) : idx + 1 >= steps.length ? (
                        <>Selesai Salam & Raport <Icon name="check" /></>
                      ) : (
                        <>Gerakan Berikutnya <Icon name="next" /></>
                      )}
                    </button>
                  </div>
                </div>

                <div className={`ayat-list is-wide ${step.reading.ar.length > 1 ? 'is-multi' : 'is-single'}`}>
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
                      <span className="lat">{step.reading!.lat[i]}</span>
                      <span className="ar" lang="ar" dir="rtl">{ar}</span>
                    </button>
                  ))}
                </div>

                {showArti && <p className="arti-box">Artinya: “{step.reading.arti}”</p>}

                {/* Kontrol Mic / Perekam Bacaan terintegrasi pada setiap langkah bacaan Salat Kids */}
                <RecitationMicPanel
                  studentId={studentId}
                  compact
                  target={{
                    stepKey: step.key,
                    stepLabel: step.name,
                    featureCode: 'salat_kids',
                    arabicText: step.reading.ar.join(' '),
                    latinText: step.reading.lat.join(' '),
                    lang: 'ar-SA',
                  }}
                  existingEval={currentRecitation}
                  onEvaluated={(ev) => {
                    setPracticedAudio((c) => c + 1);
                    setRecitationScores((prev) => ({ ...prev, [step.key]: ev }));
                  }}
                  onSkip={() => goNext()}
                />
              </>
            ) : (
              <div className="niat-wide-bar">
                <div className="niat-only is-flat">
                  <CharacterStage
                    character={outfit === 'mukena' ? 'aisyah' : 'santri'}
                    mood="calm"
                    speaking={v.speaking}
                    size={64}
                    pose={step.pose}
                    cameraActive={practiceMode === 'camera'}
                    motionStatus={currentStepMotion?.status}
                    activeTab={sectionTab}
                  />
                  <div>
                    <strong>Tenangkan Hati Menghadap Kiblat</strong>
                    <p>Berdiri tegak di atas sajadah, luruskan pandangan ke tempat sujud, dan siap mengangkat tangan untuk Takbiratul Ihram.</p>
                  </div>
                </div>

                <div className="flow-nav is-inline">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={idx === 0}
                    onClick={() => { setAutoFlow(false); setIdx((i) => Math.max(0, i - 1)); }}
                  >
                    <Icon name="back" /> Sebelumnya
                  </button>
                  <button type="button" className="btn btn-leaf flow-next" onClick={() => goNext()}>
                    Gerakan Berikutnya <Icon name="next" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  return (
    <div className={`page page-shalat ${kind && !doneEntry ? 'in-flow' : ''}`}>
      <FeatureSectionShell
        featureId="salat"
        activeTab={sectionTab}
        onTabChange={setSectionTab}
        hideHeader={Boolean(kind && !doneEntry)}
        materiContent={materiNode}
        latihanContent={latihanNode}
      />
    </div>
  );
}
