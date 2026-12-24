import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Burst, Stars } from '../components/Tunas';
import { CharacterStage } from '../components/CharacterStage';
import { DrawCanvas, type DrawHandle } from '../components/DrawCanvas';
import { StickerSeal } from '../components/ArtBadges';
import { RehalMushafArt } from '../components/IslamicDecor';
import { FeatureSectionShell } from '../components/FeatureSectionShell';
import { Icon } from '../components/Icon';
import { IQRO_STAGES, type IqroStage, type IqroTile } from '../data/ngaji';
import { addRaport, setProgress, useProfile, useProgress } from '../lib/store';
import { useUserSession } from '../lib/auth';
import { markCurriculumSectionDone, type CurriculumSectionKey } from '../services/curriculumService';
import { recordFeaturePracticeGrade } from '../services/gradeService';
import { canRecord, startRecording } from '../lib/listen';
import { chime, speak, stop, useVoice } from '../lib/voice';

type Station = 'lentera' | 'tebak' | 'giliranku';

const STAGE_THEMES = [
  { grad: 'linear-gradient(135deg, #F59E0B 0%, #FCD34D 100%)', lantern: '#FFF3BF', text: '#422006' },
  { grad: 'linear-gradient(135deg, #10B981 0%, #6EE7B7 100%)', lantern: '#ECFDF5', text: '#064E3B' },
  { grad: 'linear-gradient(135deg, #7C3AED 0%, #A78BFA 100%)', lantern: '#FFF8DC', text: '#FFFFFF' },
  { grad: 'linear-gradient(135deg, #EC4899 0%, #F9A8D4 100%)', lantern: '#FFF5F7', text: '#FFFFFF' },
  { grad: 'linear-gradient(135deg, #2563EB 0%, #60A5FA 100%)', lantern: '#FFF9DB', text: '#FFFFFF' },
];

const QUICK_HIJAIYAH = [
  { ar: 'اَ', say: 'a' },
  { ar: 'بَ', say: 'ba' },
  { ar: 'تَ', say: 'ta' },
  { ar: 'جَ', say: 'ja' },
  { ar: 'دَ', say: 'da' },
  { ar: 'رَ', say: 'ro' },
  { ar: 'سَ', say: 'sa' },
];

export default function Ngaji() {
  const user = useUserSession();
  const profile = useProfile();
  const studentId = user?.id ?? profile?.id ?? 'tamu';
  const progress = useProgress();
  const v = useVoice();

  const [sectionTab, setSectionTab] = useState<CurriculumSectionKey>('latihan');
  const unlocked = Math.max(1, progress['ngaji.level'] ?? 1);
  const [stage, setStage] = useState<IqroStage | null>(null);
  const [station, setStation] = useState<Station>('lentera');
  const [litSet, setLitSet] = useState<string[]>([]);
  const [activeTile, setActiveTile] = useState<IqroTile | null>(null);
  const [playingRow, setPlayingRow] = useState(false);

  const [qIdx, setQIdx] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [pickedAr, setPickedAr] = useState<string | null>(null);

  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const stopRecRef = useRef<(() => Promise<string>) | null>(null);
  const drawRef = useRef<DrawHandle>(null);
  const startedAt = useRef(0);
  const [finishedStars, setFinishedStars] = useState<number | null>(null);

  const openStage = (s: IqroStage) => {
    stop();
    setStage(s);
    setStation('lentera');
    setLitSet([]);
    setActiveTile(s.tiles[0]);
    setQIdx(0);
    setQuizCorrect(0);
    setPickedAr(null);
    setAudioUrl(null);
    setFinishedStars(null);
    startedAt.current = Date.now();
    speak(`${s.title}. ${s.story}`);
  };

  const sayTile = (t: IqroTile) => speak(t.ar, { lang: 'ar-SA', rate: 0.76, fallback: t.say });

  const tapLantern = async (t: IqroTile) => {
    setActiveTile(t);
    if (!litSet.includes(t.ar)) setLitSet((prev) => [...prev, t.ar]);
    chime('good');
    await sayTile(t);
  };

  const playRhythm = async () => {
    if (!stage || playingRow) return;
    setPlayingRow(true);
    for (const t of stage.tiles) {
      setActiveTile(t);
      setLitSet((prev) => (prev.includes(t.ar) ? prev : [...prev, t.ar]));
      await sayTile(t);
      await new Promise((r) => setTimeout(r, t.beats === 2 ? 650 : 320));
    }
    setPlayingRow(false);
  };

  const quizItems = useMemo(() => {
    if (!stage) return [];
    const pool = [...stage.tiles];
    const count = Math.min(4, pool.length);
    const targets = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
    return targets.map((target) => {
      const others = pool.filter((x) => x.ar !== target.ar).sort(() => Math.random() - 0.5).slice(0, 3);
      const choices = [target, ...others].sort(() => Math.random() - 0.5);
      return { target, choices };
    });
  }, [stage]);

  const currentQ = quizItems[qIdx];

  useEffect(() => {
    if (station === 'tebak' && currentQ) {
      setPickedAr(null);
      speak(`Manakah bacaan: ${currentQ.target.say}?`, { rate: 0.9 });
    }
  }, [station, qIdx, currentQ]);

  const pickQuiz = (c: IqroTile) => {
    if (!currentQ) return;
    setPickedAr(c.ar);
    if (c.ar === currentQ.target.ar) {
      chime('good');
      setQuizCorrect((n) => n + 1);
      speak(`MasyaAllah, tepat! Ini ${c.lat}.`);
      setTimeout(() => {
        if (qIdx + 1 < quizItems.length) {
          setQIdx((i) => i + 1);
        } else {
          setStation('giliranku');
          speak('Hebat! Sekarang giliranmu membaca dan menyalin hurufnya ya.');
        }
      }, 1100);
    } else {
      chime('soft');
      speak(`Itu bunyinya ${c.say}. Yuk cari yang bunyinya ${currentQ.target.say}.`);
    }
  };

  const toggleRecord = async () => {
    if (recording && stopRecRef.current) {
      const url = await stopRecRef.current();
      stopRecRef.current = null;
      setRecording(false);
      setAudioUrl(url);
      chime('good');
      speak('Wah suaramu sudah terekam! Tekan putar untuk mendengarkan bacaanmu.');
      return;
    }
    try {
      stop();
      const stopper = await startRecording();
      stopRecRef.current = stopper;
      setRecording(true);
    } catch {
      speak('Mikrofon belum diizinkan. Tidak apa-apa, kamu tetap bisa mengaji langsung bersama ayah atau bunda!');
    }
  };

  const completeStage = () => {
    if (!stage) return;
    const litRatio = litSet.length / stage.tiles.length;
    const quizRatio = quizItems.length ? quizCorrect / quizItems.length : 1;
    const bonus = (audioUrl ? 8 : 0) + (drawRef.current?.hasInk() ? 7 : 0);
    const score = Math.min(100, Math.round(55 + litRatio * 15 + quizRatio * 15 + bonus));
    const stars = score >= 85 ? 3 : score >= 65 ? 2 : 1;
    setProgress('ngaji.level', Math.min(IQRO_STAGES.length, stage.level + 1));
    addRaport({
      area: 'ngaji',
      title: `Ngaji Kids — ${stage.title}`,
      score,
      stars,
      durationSec: Math.max(10, Math.round((Date.now() - startedAt.current) / 1000)),
      details: [
        { label: 'Lentera Dinyalakan', value: `${litSet.length}/${stage.tiles.length} huruf/kata` },
        { label: 'Tangkap Bunyi', value: `${quizCorrect}/${quizItems.length} tepat` },
        { label: 'Rekaman & Tulis Hijaiyah', value: audioUrl || drawRef.current?.hasInk() ? 'Sudah dipraktikkan' : 'Baca mandiri' },
      ],
      badge: stage.badge,
    });
    markCurriculumSectionDone(studentId, 'ngaji', 'latihan');
    void recordFeaturePracticeGrade({
      studentId,
      classId: user?.classId,
      subjectId: 'sub-ngaji',
      score,
      note: `Ngaji Kids (${stage.title}): skor ${score}, ${stars} bintang.`,
    });
    setFinishedStars(stars);
    chime('fanfare');
    speak(`Alhamdulillah, Barakallah! Kamu berhasil menyalakan ${stage.badge} dan membuka tahap berikutnya!`);
  };

  const materiNode = (
    <div className="ngaji-materi-wrap">
      <section className="clean-card ngaji-materi-card">
        <div className="nm-head">
          <div>
            <span className="world-kicker">Materi Inti · Mengenal Huruf & Harakat Iqro</span>
            <h2>Panduan Cepat 5 Tahap Lentera Iqro</h2>
            <p>Sentuh huruf di bawah untuk mendengarkan bunyi aslinya sebelum menyalakan lentera di tab Latihan.</p>
          </div>
          <RehalMushafArt size={96} />
        </div>

        <div className="hijaiyah-quick-bar is-light" dir="rtl" aria-label="Coba bunyi huruf hijaiyah">
          {QUICK_HIJAIYAH.map((h) => (
            <button
              key={h.ar}
              type="button"
              className="hijaiyah-gem"
              onClick={() => {
                chime('good');
                speak(h.ar, { lang: 'ar-SA', rate: 0.78, fallback: h.say });
              }}
            >
              <span lang="ar">{h.ar}</span>
            </button>
          ))}
        </div>

        <div className="materi-three-grid">
          {IQRO_STAGES.map((st) => (
            <article key={st.id} className="clean-card materi-mini-card">
              <span className="pill-tag">Jilid {st.level}</span>
              <h3>{st.title.replace(/^Tahap \d+ · /, '')}</h3>
              <p>{st.story}</p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => speak(`${st.title}. ${st.story}`)}
              >
                <Icon name="sound" size={15} /> Dengar Ringkasan
              </button>
            </article>
          ))}
        </div>
      </section>
    </div>
  );

  if (!stage) {
    return (
      <div className="page page-ngaji">
        <FeatureSectionShell
          featureId="ngaji"
          activeTab={sectionTab}
          onTabChange={setSectionTab}
          materiContent={materiNode}
          latihanContent={
            <>
              {/* Magical Starry Twilight Lantern Hero */}
              <section className="ngaji-twilight-hero">
                <svg className="twilight-decor-svg" viewBox="0 0 900 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <circle cx="80" cy="40" r="2" fill="#FFF9DB" />
                  <circle cx="220" cy="28" r="1.8" fill="#FFF9DB" />
                  <circle cx="480" cy="36" r="2.2" fill="#FFF9DB" />
                  <circle cx="660" cy="54" r="1.8" fill="#FFF9DB" />
                  <path className="art-twinkle" d="M815 32a22 22 0 1 0 18 32 18 18 0 1 1-18-32z" fill="#FFE066" />
                  <g className="art-swing">
                    <line x1="720" y1="0" x2="720" y2="42" stroke="#FBBF24" strokeWidth="2.5" />
                    <rect x="706" y="42" width="28" height="7" rx="3.5" fill="#FBBF24" />
                    <path d="M704 49h32l5 36h-42z" fill="#FFE58A" opacity="0.92" />
                    <rect x="703" y="85" width="34" height="6" rx="3" fill="#F59E0B" />
                  </g>
                  <g className="art-swing-alt">
                    <line x1="772" y1="0" x2="772" y2="26" stroke="#FBBF24" strokeWidth="2" />
                    <path d="M761 26h22l4 24h-30z" fill="#FDE68A" opacity="0.82" />
                  </g>
                </svg>

                <div className="twilight-hero-content">
                  <CharacterStage character="aisyah" mood="happy" speaking={v.speaking} size={102} />
                  <div className="twilight-copy">
                    <span className="twilight-pill">✨ Rumah Lentera Iqro · {unlocked} dari 5 Jilid Terbuka</span>
                    <h1>Nyalakan Lentera Bacaan Iqro</h1>
                    <p>
                      Belajar mengaji bertahap dari huruf tunggal berharakat Fathah, huruf sambung, hingga ayunan panjang Mad 2 ketukan
                      dan Tanwin dengan panduan suara AI.
                    </p>

                    <div className="hijaiyah-quick-bar" dir="rtl" aria-label="Coba bunyi huruf hijaiyah">
                      {QUICK_HIJAIYAH.map((h) => (
                        <button
                          key={h.ar}
                          type="button"
                          className="hijaiyah-gem"
                          onClick={() => {
                            chime('good');
                            speak(h.ar, { lang: 'ar-SA', rate: 0.78, fallback: h.say });
                          }}
                        >
                          <span lang="ar">{h.ar}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="hero-side-art hide-sm">
                    <RehalMushafArt size={146} />
                  </div>
                </div>
              </section>

              {/* Colorful Lantern Pavilion Cards */}
              <section className="ngaji-pavilion-grid" aria-label="Tahapan belajar Iqro">
                {IQRO_STAGES.map((s, idx) => {
                  const theme = STAGE_THEMES[idx % STAGE_THEMES.length];
                  const isDone = s.level < unlocked;
                  return (
                    <article key={s.id} className={`pavilion-card ${isDone ? 'is-done' : ''}`}>
                      <div
                        className="pavilion-top"
                        style={{ background: theme.grad, color: theme.text }}
                        onClick={() => openStage(s)}
                      >
                        <div className="pavilion-head-meta">
                          <span className="pavilion-jilid">Jilid Bertahap {s.level}</span>
                          {isDone && <span className="pavilion-pass">⭐ Lulus</span>}
                        </div>

                        <div className="pavilion-main-row">
                          <div>
                            <h2>{s.title.replace(/^Tahap \d+ · /, '')}</h2>
                            <small>{s.subtitle}</small>
                          </div>
                          <div className="pavilion-lantern" style={{ background: theme.lantern }}>
                            <span lang="ar" dir="rtl">{s.traceSample}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pavilion-body">
                        <div className="pavilion-preview-tiles" dir="rtl" aria-label="Contoh bacaan tahap ini">
                          {s.tiles.slice(0, 4).map((t) => (
                            <button
                              key={t.ar}
                              type="button"
                              className="mini-ar-chip"
                              title={`Dengar: ${t.lat}`}
                              onClick={() => sayTile(t)}
                            >
                              <span lang="ar">{t.ar}</span>
                            </button>
                          ))}
                        </div>

                        <div className="pavilion-foot">
                          <StickerSeal label={s.badge} area="ngaji" size={26} />
                          <button type="button" className="btn btn-grape btn-sm" onClick={() => openStage(s)}>
                            <Icon name="play" size={15} /> Mulai Mengaji
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            </>
          }
        />
      </div>
    );
  }

  if (finishedStars !== null) {
    const nextStage = IQRO_STAGES.find((x) => x.level === stage.level + 1);
    return (
      <div className="page page-ngaji">
        <section className="finish sticker">
          <Burst show />
          <CharacterStage mood="cheer" speaking={v.speaking} size={140} completed />
          <h1>Alhamdulillah, Lentera Menyala!</h1>
          <Stars n={finishedStars} size={44} />
          <p>
            Stiker <strong>{stage.badge}</strong> sudah masuk ke buku raportmu{profile ? `, ${profile.name}` : ''}!
          </p>
          <div className="finish-actions">
            {nextStage && (
              <button type="button" className="btn btn-leaf btn-big" onClick={() => openStage(nextStage)}>
                Lanjut ke {nextStage.title} <Icon name="next" />
              </button>
            )}
            <button type="button" className="btn btn-ghost btn-big" onClick={() => setStage(null)}>
              Peta Lentera
            </button>
            <Link to="/profil" className="btn btn-ghost btn-big">
              Lihat Raport
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page page-ngaji in-stage">
      <div className="play-top">
        <button type="button" className="btn btn-back" onClick={() => { stop(); setStage(null); }}>
          <Icon name="back" /> Peta Iqro
        </button>
        <div className="station-tabs" role="tablist" aria-label="Mode latihan Iqro">
          <button role="tab" aria-selected={station === 'lentera'} className={`pocket ${station === 'lentera' ? 'is-on' : ''}`} onClick={() => setStation('lentera')}>
            1. Nyalakan Lentera
          </button>
          <button role="tab" aria-selected={station === 'tebak'} className={`pocket ${station === 'tebak' ? 'is-on' : ''}`} onClick={() => setStation('tebak')}>
            2. Tangkap Bunyi
          </button>
          <button role="tab" aria-selected={station === 'giliranku'} className={`pocket ${station === 'giliranku' ? 'is-on' : ''}`} onClick={() => setStation('giliranku')}>
            3. Giliranku
          </button>
        </div>
      </div>

      {station === 'lentera' && (
        <div className="ngaji-desk">
          <section className="lantern-board">
            <div className="board-head">
              <div>
                <h1>{stage.title}</h1>
                <p>{stage.story}</p>
              </div>
              <button type="button" className="btn btn-grape" onClick={playRhythm} disabled={playingRow}>
                <Icon name="play" size={18} /> {playingRow ? 'Sedang Melantun…' : 'Putar Irama Iqro'}
              </button>
            </div>

            <div className="lantern-grid" dir="rtl" aria-label="Kartu lentera hijaiyah, baca dari kanan ke kiri">
              {stage.tiles.map((t) => {
                const lit = litSet.includes(t.ar);
                const cur = activeTile?.ar === t.ar;
                return (
                  <button
                    key={t.ar}
                    type="button"
                    dir="ltr"
                    className={`lantern-tile ${lit ? 'is-lit' : ''} ${cur ? 'is-cur' : ''}`}
                    onClick={() => tapLantern(t)}
                  >
                    <span className="lt-ar" lang="ar" dir="rtl">{t.ar}</span>
                    <span className="lt-lat">{t.lat}</span>
                    {t.beats === 2 && <span className="lt-beat">2 ketuk</span>}
                  </button>
                );
              })}
            </div>

            <div className="drill-strip">
              <h3>Baris Latihan Irama (Kanan → Kiri)</h3>
              <div className="drill-items">
                {stage.drills.map((d) => (
                  <button
                    type="button"
                    key={d.ar}
                    className="drill-pill"
                    onClick={() => speak(d.ar, { lang: 'ar-SA', rate: 0.76, fallback: d.say })}
                  >
                    <span className="ar" lang="ar" dir="rtl">{d.ar}</span>
                    <small>{d.lat} 🔊</small>
                  </button>
                ))}
              </div>
            </div>
          </section>

          <aside className="makhraj-box sticker">
            <CharacterStage character="aisyah" mood="happy" speaking={v.speaking} size={86} />
            {activeTile && (
              <>
                <div className="makhraj-big" lang="ar" dir="rtl">{activeTile.ar}</div>
                <strong>Cara baca: {activeTile.lat}</strong>
                <p>{activeTile.tip}</p>
                <button type="button" className="btn btn-ghost" onClick={() => sayTile(activeTile)}>
                  <Icon name="sound" size={18} /> Dengar Sekali Lagi
                </button>
              </>
            )}
            <button type="button" className="btn btn-leaf btn-big" onClick={() => setStation('tebak')}>
              Lanjut Tebak Bunyi <Icon name="next" />
            </button>
          </aside>
        </div>
      )}

      {station === 'tebak' && currentQ && (
        <section className="ngaji-quiz sticker">
          <div className="quiz-prompt">
            <CharacterStage mood="happy" speaking={v.speaking} size={90} />
            <div>
              <span>Tebak Lentera ({qIdx + 1}/{quizItems.length})</span>
              <h2>Lentera mana yang berbunyi “{currentQ.target.lat}”?</h2>
            </div>
            <button type="button" className="btn btn-grape" onClick={() => sayTile(currentQ.target)}>
              <Icon name="sound" /> Dengar Suara
            </button>
          </div>

          <div className="quiz-choices">
            {currentQ.choices.map((c) => (
              <button
                type="button"
                key={c.ar}
                className={`lantern-tile is-quiz ${pickedAr === c.ar ? (c.ar === currentQ.target.ar ? 'is-lit' : 'is-try') : ''}`}
                onClick={() => pickQuiz(c)}
              >
                <span className="lt-ar" lang="ar" dir="rtl">{c.ar}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {station === 'giliranku' && (
        <div className="ngaji-desk is-equal">
          <section className="recite-box sticker">
            <h2>Suaraku Mengaji</h2>
            <p>Dengarkan contoh bacaan, lalu rekam suaramu membaca baris ini dengan lantang:</p>
            <div className="recite-banner" lang="ar" dir="rtl">
              {stage.drills[0]?.ar}
            </div>
            <p className="recite-lat">{stage.drills[0]?.lat}</p>

            <div className="recite-controls">
              <button
                type="button"
                className="btn btn-ghost btn-big"
                onClick={() => speak(stage.drills[0].ar, { lang: 'ar-SA', rate: 0.76, fallback: stage.drills[0].say })}
              >
                <Icon name="sound" /> Dengar Contoh
              </button>

              {canRecord && (
                <button
                  type="button"
                  className={`btn btn-big ${recording ? 'btn-berry' : 'btn-grape'}`}
                  onClick={toggleRecord}
                >
                  <Icon name="mic" /> {recording ? 'Selesai Rekam' : 'Rekam Suaraku'}
                </button>
              )}
            </div>

            {audioUrl && (
              <div className="recite-playback">
                <span>Rekaman bacaanmu:</span>
                <audio controls src={audioUrl} />
              </div>
            )}
          </section>

          <section className="trace-box sticker">
            <h2>Tebalkan Kaligrafi ({stage.traceSample})</h2>
            <DrawCanvas ref={drawRef} guide={stage.traceSample} arabic label={`Tulis huruf ${stage.traceSample}`} />
            <button type="button" className="btn btn-leaf btn-big" onClick={completeStage}>
              <Icon name="check" /> Selesai & Ambil Stiker Lentera
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
