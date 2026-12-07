import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TunasSays, Burst, Stars } from '../components/Tunas';
import { Mascot } from '../components/Mascot';
import { DrawCanvas, type DrawHandle } from '../components/DrawCanvas';
import { Icon } from '../components/Icon';
import { IQRO_STAGES, type IqroStage, type IqroTile } from '../data/ngaji';
import { addRaport, setProgress, useProfile, useProgress } from '../lib/store';
import { canRecord, startRecording } from '../lib/listen';
import { chime, speak, stop, useVoice } from '../lib/voice';

type Station = 'lentera' | 'tebak' | 'giliranku';

export default function Ngaji() {
  const profile = useProfile();
  const progress = useProgress();
  const v = useVoice();

  const unlocked = Math.max(1, (progress['ngaji.level'] ?? 1));
  const [stage, setStage] = useState<IqroStage | null>(null);
  const [station, setStation] = useState<Station>('lentera');
  const [litSet, setLitSet] = useState<string[]>([]);
  const [activeTile, setActiveTile] = useState<IqroTile | null>(null);
  const [playingRow, setPlayingRow] = useState(false);

  // Quiz ("Tangkap Bunyi") state
  const [qIdx, setQIdx] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [pickedAr, setPickedAr] = useState<string | null>(null);

  // Voice recording ("Giliranku") state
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

  const sayTile = (t: IqroTile) =>
    speak(t.ar, { lang: 'ar-SA', rate: 0.76, fallback: t.say });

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

  // Build 4-question listening quiz from stage tiles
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
    setFinishedStars(stars);
    chime('good');
    speak(`Barakallah! Kamu menyalakan ${stage.badge} dan membuka tahap berikutnya!`);
  };

  if (!stage) {
    return (
      <div className="page page-ngaji">
        <header className="page-head">
          <TunasSays
            text="Selamat datang di Rumah Lentera Iqro! Nyalakan lentera bacaan bertahap dari huruf tunggal sampai bacaan panjang."
            mood="happy"
            size={102}
          />
        </header>

        <ol className="iqro-map" aria-label="Tahapan belajar Iqro">
          {IQRO_STAGES.map((s) => {
            const isOpen = s.level <= unlocked + 1; // let kids/parents peek 1 level ahead too
            const isDone = s.level < unlocked;
            return (
              <li key={s.id} className={`iqro-node ${isDone ? 'is-done' : ''} ${isOpen ? '' : 'is-dim'}`}>
                <button
                  type="button"
                  className="iqro-card"
                  onClick={() => openStage(s)}
                  onMouseEnter={() => speak(s.title)}
                >
                  <span className="iqro-sample" lang="ar" dir="rtl">{s.traceSample}</span>
                  <div className="iqro-info">
                    <span className="iqro-step">Jilid Bertahap {s.level} {isDone ? '· ⭐ Lulus' : ''}</span>
                    <strong>{s.title}</strong>
                    <small>{s.subtitle}</small>
                  </div>
                  <span className="iqro-go"><Icon name="play" /></span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  if (finishedStars !== null) {
    const nextStage = IQRO_STAGES.find((x) => x.level === stage.level + 1);
    return (
      <div className="page page-ngaji">
        <section className="finish sticker">
          <Burst show />
          <Mascot mood="cheer" talking={v.speaking} size={140} />
          <h1>Alhamdulillah, Lentera Menyala!</h1>
          <Stars n={finishedStars} size={46} />
          <p>Stiker <strong>{stage.badge}</strong> sudah masuk ke buku raportmu{profile ? `, ${profile.name}` : ''}!</p>
          <div className="finish-actions">
            {nextStage && (
              <button type="button" className="btn btn-leaf btn-big" onClick={() => openStage(nextStage)}>
                Lanjut ke {nextStage.title} <Icon name="next" />
              </button>
            )}
            <button type="button" className="btn btn-ghost btn-big" onClick={() => setStage(null)}>
              Peta Lentera
            </button>
            <Link to="/profil" className="btn btn-ghost btn-big">Lihat Raport</Link>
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
            <Mascot mood="happy" talking={v.speaking} size={90} />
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
            <Mascot mood="happy" talking={v.speaking} size={96} />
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
        <div className="ngaji-desk">
          <section className="recite-box sticker">
            <h2>Suaraku Mengaji</h2>
            <p>Dengarkan contoh Kak Tunas, lalu rekam suaramu membaca baris ini dengan lantang:</p>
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
