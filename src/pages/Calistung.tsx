import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Stars, Burst } from '../components/Tunas';
import { type Mood } from '../components/Mascot';
import { CharacterStage } from '../components/CharacterStage';
import { AnswerPanel, type Mode } from '../components/AnswerPanel';
import { StickerSeal } from '../components/ArtBadges';
import { FestiveGarland, TreehouseVignette } from '../components/IslamicDecor';
import { FeatureSectionShell } from '../components/FeatureSectionShell';
import { Icon } from '../components/Icon';
import { makeRound, isCorrect, type Question, type Track } from '../data/calistung';
import { addRaport, useProfile, useRaport } from '../lib/store';
import { useUserSession } from '../lib/auth';
import { markCurriculumSectionDone, type CurriculumSectionKey } from '../services/curriculumService';
import { recordFeaturePracticeGrade } from '../services/gradeService';
import { chime, speak, useVoice } from '../lib/voice';

const TRACKS: {
  t: Track;
  name: string;
  title: string;
  line: string;
  badge: string;
  btnClass: string;
}[] = [
  {
    t: 'baca',
    name: 'Baca',
    title: 'Pulau Buku Cerita',
    line: 'Kenali huruf awal & rangkai suku kata bergambar',
    badge: 'Pembaca Cilik',
    btnClass: 'btn-berry',
  },
  {
    t: 'tulis',
    name: 'Tulis',
    title: 'Studio Kanvas Ajaib',
    line: 'Coret huruf, angka & kata langsung di buku tulis digital',
    badge: 'Penulis Rapi',
    btnClass: 'btn-sun',
  },
  {
    t: 'hitung',
    name: 'Hitung',
    title: 'Kebun Angka & Buah',
    line: 'Sentuh benda sambil berhitung tambah & kurang',
    badge: 'Jago Hitung',
    btnClass: 'btn-leaf',
  },
];

const WARMUP_BUBBLES = [
  { label: 'A', say: 'Huruf A, Apel!', bg: '#FF6B8B' },
  { label: 'I', say: 'Huruf I, Ikan!', bg: '#FF9F43' },
  { label: 'U', say: 'Huruf U, Udang!', bg: '#FECA57' },
  { label: '1', say: 'Angka satu!', bg: '#2ECC71' },
  { label: '2', say: 'Angka dua!', bg: '#1DD1A1' },
  { label: '3', say: 'Angka tiga!', bg: '#54A0FF' },
];

const PRAISE = [
  'MasyaAllah, hebat sekali!',
  'Alhamdulillah, pintar! Kamu berhasil!',
  'Yeay, betul sekali! Keren!',
  'Barakallah, jawabanmu tepat! Terus semangat ya!',
  'Hore, mantap sekali sahabat pintar!',
];
const SOFT = [
  'Hampir tepat! Yuk kita coba sekali lagi dengan semangat!',
  'Tidak apa-apa, ayo coba lagi pelan-pelan ya!',
  'Sedikit lagi berhasil! Dengarkan baik-baik yuk!',
];

function TrackSceneArt({ track }: { track: Track }) {
  if (track === 'baca') {
    return (
      <svg viewBox="0 0 280 130" className="cal-world-svg" aria-hidden="true">
        <defs>
          <linearGradient id="bg-baca" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF7597" />
            <stop offset="100%" stopColor="#FFA8B8" />
          </linearGradient>
        </defs>
        <rect width="280" height="130" fill="url(#bg-baca)" />
        <circle cx="42" cy="30" r="22" fill="#FFFFFF" opacity="0.16" />
        <circle cx="242" cy="96" r="34" fill="#FFFFFF" opacity="0.14" />
        {/* Open Pop-up Storybook */}
        <path d="M68 98l72-12V38L68 50z" fill="#FFF5F7" />
        <path d="M212 98l-72-12V38l72 12z" fill="#FFE4EC" />
        <path d="M140 38v48" stroke="#F48FB1" strokeWidth="3" />
        <path d="M82 62h42M82 74h34M156 62h42M156 74h30" stroke="#F06292" strokeWidth="4" strokeLinecap="round" />
        {/* Floating Alphabet Bubbles */}
        <g className="art-swing">
          <rect x="34" y="42" width="34" height="34" rx="11" fill="#FFFFFF" />
          <text x="51" y="66" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="20" fill="#E91E63">Ba</text>
        </g>
        <g className="art-swing-alt">
          <rect x="210" y="34" width="36" height="34" rx="11" fill="#FFE066" />
          <text x="228" y="58" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="20" fill="#8D2B4C">Ca</text>
        </g>
      </svg>
    );
  }
  if (track === 'tulis') {
    return (
      <svg viewBox="0 0 280 130" className="cal-world-svg" aria-hidden="true">
        <defs>
          <linearGradient id="bg-tulis" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFB129" />
            <stop offset="100%" stopColor="#FFD56B" />
          </linearGradient>
        </defs>
        <rect width="280" height="130" fill="url(#bg-tulis)" />
        <circle cx="235" cy="28" r="24" fill="#FFFFFF" opacity="0.2" />
        {/* Notebook Canvas Sheet */}
        <rect x="64" y="24" width="144" height="86" rx="14" fill="#FFFDF7" />
        <line x1="78" y1="54" x2="194" y2="54" stroke="#CBD5E1" strokeWidth="2" strokeDasharray="5 5" />
        <line x1="78" y1="84" x2="194" y2="84" stroke="#94A3B8" strokeWidth="2" />
        <path d="M92 82q18-42 36 0t36-18" fill="none" stroke="#7C4DFF" strokeWidth="6" strokeLinecap="round" />
        {/* Giant Cute Crayon */}
        <g className="art-swing" transform="translate(172 24) rotate(24)">
          <rect x="0" y="14" width="22" height="58" rx="4" fill="#FF5252" />
          <rect x="0" y="24" width="22" height="10" fill="#FF8A80" />
          <polygon points="11,0 0,14 22,14" fill="#D32F2F" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 280 130" className="cal-world-svg" aria-hidden="true">
      <defs>
        <linearGradient id="bg-hitung" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#26C266" />
          <stop offset="100%" stopColor="#6BE59B" />
        </linearGradient>
      </defs>
      <rect width="280" height="130" fill="url(#bg-hitung)" />
      <circle cx="48" cy="96" r="30" fill="#FFFFFF" opacity="0.16" />
      {/* Playful Number & Apple Blocks */}
      <g className="art-swing">
        <rect x="46" y="38" width="52" height="52" rx="16" fill="#FFFFFF" />
        <text x="72" y="74" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="30" fill="#1E9E52">2</text>
      </g>
      <circle cx="136" cy="64" r="18" fill="#FFE066" />
      <text x="136" y="72" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="24" fill="#1E2D45">+</text>
      <g className="art-swing-alt">
        <rect x="174" y="38" width="56" height="52" rx="16" fill="#FFFFFF" />
        <circle cx="192" cy="64" r="9" fill="#FF5252" />
        <circle cx="212" cy="64" r="9" fill="#FF5252" />
        <circle cx="202" cy="50" r="9" fill="#FF5252" />
        <path d="M202 41q3-4 6-2" stroke="#2ECC71" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>
      <path d="M0 116Q90 104 185 114T280 112V132H0Z" fill="rgba(255,255,255,0.18)" />
    </svg>
  );
}

function QuestionView({ q }: { q: Question }) {
  const s = q.show;
  const [counted, setCounted] = useState<number[]>([]);
  useEffect(() => setCounted([]), [q.id]);

  if (s.type === 'count')
    return (
      <div className="q-basket" aria-label="Gambar untuk dihitung">
        {Array.from({ length: s.n }, (_, i) => (
          <button
            key={i}
            className={`q-thing ${counted.includes(i) ? 'is-counted' : ''}`}
            onClick={() => {
              if (!counted.includes(i)) {
                const next = [...counted, i];
                setCounted(next);
                speak(String(next.length));
              }
            }}
            aria-label={`Gambar ${i + 1}`}
          >
            {s.emoji}
            {counted.includes(i) && <b>{counted.indexOf(i) + 1}</b>}
          </button>
        ))}
      </div>
    );
  if (s.type === 'sum')
    return (
      <div className="q-sum">
        <span className="q-group">
          {Array.from({ length: s.a }, (_, i) => (
            <i key={i}>{s.emoji}</i>
          ))}
        </span>
        <span className="q-op">{s.op === '+' ? '+' : '−'}</span>
        <span className={`q-group ${s.op === '-' ? 'is-taken' : ''}`}>
          {Array.from({ length: s.b }, (_, i) => (
            <i key={i}>{s.emoji}</i>
          ))}
        </span>
        <span className="q-eq">
          {s.a} {s.op === '+' ? '+' : '−'} {s.b} = ?
        </span>
      </div>
    );
  if (s.type === 'first')
    return (
      <div className="q-picture">
        <span className="q-emoji" aria-hidden="true">{s.emoji}</span>
        <span className="q-word">
          <span className="q-blank">?</span>
          {s.word.slice(1)}
        </span>
      </div>
    );
  if (s.type === 'word')
    return (
      <div className="q-picture">
        <span className="q-emoji" aria-hidden="true">{s.emoji}</span>
        <span className="q-syllables">
          {s.syllables.map((sy, i) => (
            <button key={i} className={`syl ${s.hide === i ? 'is-hidden' : ''}`} onClick={() => s.hide !== i && speak(sy)}>
              {s.hide === i ? '?' : sy}
            </button>
          ))}
        </span>
      </div>
    );
  return (
    <div className="q-picture">
      {s.emoji && <span className="q-emoji" aria-hidden="true">{s.emoji}</span>}
      <span className="q-target">{s.word ? '🔊' : s.target}</span>
    </div>
  );
}

export default function Calistung() {
  const user = useUserSession();
  const profile = useProfile();
  const studentId = user?.id ?? profile?.id ?? 'tamu';
  const raports = useRaport();
  const age = profile?.age ?? '4-5';
  const v = useVoice();

  const [sectionTab, setSectionTab] = useState<CurriculumSectionKey>('latihan');
  const [track, setTrack] = useState<Track | null>(null);
  const [round, setRound] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [tries, setTries] = useState(0);
  const [results, setResults] = useState<number[]>([]);
  const [state, setState] = useState<'ask' | 'right' | 'reveal' | 'done'>('ask');
  const [mood, setMood] = useState<Mood>('happy');
  const [line, setLine] = useState('');
  const [mode, setMode] = useState<Mode>(age === '4-5' ? 'draw' : 'type');
  const started = useRef(0);
  const q = round[idx];

  const myCalRaports = useMemo(
    () => raports.filter((r) => r.area === 'calistung' && (!profile || r.profileId === profile.id)),
    [raports, profile],
  );

  const start = (t: Track) => {
    setTrack(t);
    setRound(makeRound(t, age));
    setIdx(0);
    setTries(0);
    setResults([]);
    setState('ask');
    started.current = Date.now();
    if (t === 'tulis') setMode('draw');
  };

  useEffect(() => {
    if (q && state === 'ask' && tries === 0) {
      setMood('happy');
      setLine(q.say);
      speak(q.say);
    }
  }, [q, state, tries]);

  const right = () => {
    const stars = tries === 0 ? 3 : tries === 1 ? 2 : 1;
    setResults((r) => [...r, stars]);
    setState('right');
    setMood('cheer');
    const p = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    setLine(p);
    chime('good');
    speak(p);
  };
  const wrong = () => {
    const t = tries + 1;
    setTries(t);
    setMood('think');
    chime('soft');
    if (t >= 3) {
      setResults((r) => [...r, 1]);
      setState('reveal');
      const msg = `Jawabannya ${q.answer}. Ayo ucapkan bersama: ${q.answer}!`;
      setLine(msg);
      speak(msg);
    } else {
      const msg = t === 2 ? `${SOFT[1]} Petunjuk: ${q.hint}` : SOFT[Math.floor(Math.random() * SOFT.length)];
      setLine(msg);
      speak(msg);
    }
  };

  const next = () => {
    if (idx + 1 >= round.length) {
      const all = results;
      const total = all.reduce((a, b) => a + b, 0);
      const score = Math.round((total / (round.length * 3)) * 100);
      const stars = score >= 85 ? 3 : score >= 55 ? 2 : 1;
      const tr = TRACKS.find((x) => x.t === track)!;
      addRaport({
        area: 'calistung',
        title: `Calistung ${tr.name}`,
        score,
        stars,
        durationSec: Math.round((Date.now() - started.current) / 1000),
        details: [
          { label: 'Soal', value: String(round.length) },
          { label: 'Benar Percobaan Pertama', value: String(all.filter((x) => x === 3).length) },
          { label: 'Mode Jawaban', value: mode === 'mic' ? 'Bicara (Mic)' : mode === 'type' ? 'Ketik' : 'Tulis Kanvas' },
          { label: 'Kelompok Usia', value: `${age} tahun` },
        ],
        badge: stars >= 2 ? tr.badge : undefined,
      });
      markCurriculumSectionDone(studentId, 'calistung', 'latihan');
      void recordFeaturePracticeGrade({
        studentId,
        classId: user?.classId,
        subjectId: 'sub-calistung',
        score,
        note: `Calistung ${tr.name}: ${stars} bintang (skor ${score}).`,
      });
      setState('done');
      setMood('cheer');
      chime('fanfare');
      const msg = `Alhamdulillah, selesai! Kamu dapat ${stars} bintang! ${stars >= 2 ? `Yeay, medali ${tr.badge} untukmu!` : 'Terus semangat, besok kita main lagi ya!'}`;
      setLine(msg);
      speak(msg);
      return;
    }
    setIdx(idx + 1);
    setTries(0);
    setState('ask');
  };

  const totalStars = useMemo(() => results.reduce((a, b) => a + b, 0), [results]);

  const materiNode = (
    <div className="cal-materi-wrap">
      <section className="cal-hero has-garland">
        <FestiveGarland />
        <div className="cal-hero-main">
          <CharacterStage mood="cheer" speaking={v.speaking} size={96} activeTab={sectionTab} />
          <div className="cal-hero-copy">
            <span className="world-kicker">Materi Inti · Literasi & Numerasi Usia {age} Tahun</span>
            <h1>Kenali Bunyi Huruf, Garis Tulis & Konsep Hitung</h1>
            <p>
              Ketuk balon bunyi di bawah untuk melatih pelafalan vokal & angka, lalu simak 3 kunci belajar sebelum
              mulai bermain di tab Latihan.
            </p>
            <div className="warmup-strip" aria-label="Balon bunyi pemanasan">
              {WARMUP_BUBBLES.map((b) => (
                <button
                  key={b.label}
                  type="button"
                  className="warmup-bubble"
                  style={{ background: b.bg }}
                  onClick={() => {
                    chime('good');
                    speak(b.say);
                  }}
                >
                  {b.label}
                </button>
              ))}
              <span className="warmup-hint">← Sentuh balon bunyi!</span>
            </div>
          </div>
          <div className="hero-side-art hide-sm">
            <TreehouseVignette size={136} />
          </div>
        </div>
      </section>

      <div className="materi-three-grid">
        {TRACKS.map((t) => (
          <article key={t.t} className="clean-card materi-mini-card">
            <span className="pill-tag">{t.name}</span>
            <h3>{t.title}</h3>
            <p>{t.line}</p>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => speak(`${t.title}. ${t.line}`)}
            >
              <Icon name="sound" size={15} /> Dengar Penjelasan
            </button>
          </article>
        ))}
      </div>
    </div>
  );

  if (!track) {
    return (
      <div className="page page-calistung">
        <FeatureSectionShell
          featureId="calistung"
          activeTab={sectionTab}
          onTabChange={setSectionTab}
          materiContent={materiNode}
          latihanContent={
            <>
              {/* Scenic Orchard Adventure Banner */}
              <section className="cal-hero has-garland">
                <FestiveGarland />
                <div className="cal-hero-main">
                  <CharacterStage mood="cheer" speaking={v.speaking} size={104} activeTab={sectionTab} />
                  <div className="cal-hero-copy">
                    <span className="world-kicker">Kebun Rumah Pohon · Usia {age} Tahun</span>
                    <h1>Petualangan Calistung Ceria</h1>
                    <p>
                      Sentuh balon bunyi untuk pemanasan, lalu pilih dunia permainanmu! Kamu bebas menjawab dengan{' '}
                      <strong>Suara</strong>, <strong>Ketikan</strong>, atau <strong>Menulis di Kanvas</strong>.
                    </p>

                    <div className="warmup-strip" aria-label="Balon bunyi pemanasan">
                      {WARMUP_BUBBLES.map((b) => (
                        <button
                          key={b.label}
                          type="button"
                          className="warmup-bubble"
                          style={{ background: b.bg }}
                          onClick={() => {
                            chime('good');
                            speak(b.say);
                          }}
                        >
                          {b.label}
                        </button>
                      ))}
                      <span className="warmup-hint">← Sentuh balon bunyi!</span>
                    </div>
                  </div>

                  <div className="hero-side-art hide-sm">
                    <TreehouseVignette size={148} />
                  </div>
                </div>
              </section>

              {/* 3 Vivid Illustrated Play Worlds */}
              <section className="cal-worlds" aria-label="Pilih permainan Calistung">
                {TRACKS.map((t) => {
                  const played = myCalRaports.filter((r) => r.title.includes(t.name));
                  const bestStars = played.reduce((m, r) => Math.max(m, r.stars), 0);
                  return (
                    <article key={t.t} className={`cal-world-card world-${t.t}`}>
                      <div className="cal-world-art-wrap" onClick={() => start(t.t)}>
                        <TrackSceneArt track={t.t} />
                        <span className="cal-world-tag">{t.name}</span>
                      </div>
                      <div className="cal-world-body">
                        <div className="cal-world-title-row">
                          <h2>{t.title}</h2>
                          <Stars n={bestStars} size={18} />
                        </div>
                        <p>{t.line}</p>
                        <div className="cal-world-foot">
                          <StickerSeal label={t.badge} area="calistung" size={26} />
                          <button
                            type="button"
                            className={`btn ${t.btnClass}`}
                            onClick={() => start(t.t)}
                            onMouseEnter={() => speak(t.title)}
                          >
                            <Icon name="play" size={16} /> Main
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* Interactive Preferred Answer Mode Strip */}
              <section className="cal-mode-banner clean-card">
                <div>
                  <strong>Pilih Gaya Menjawab Favoritmu</strong>
                  <small>Bisa diganti kapan saja di tengah permainan</small>
                </div>
                <div className="cal-mode-picks">
                  <button
                    type="button"
                    className={`cal-mode-pill ${mode === 'mic' ? 'is-on' : ''}`}
                    onClick={() => { setMode('mic'); speak('Mode bicara dengan mikrofon aktif!'); }}
                  >
                    <Icon name="mic" size={18} /> Bicara Suara
                  </button>
                  <button
                    type="button"
                    className={`cal-mode-pill ${mode === 'type' ? 'is-on' : ''}`}
                    onClick={() => { setMode('type'); speak('Mode papan ketik aktif!'); }}
                  >
                    <Icon name="keys" size={18} /> Ketik Jawaban
                  </button>
                  <button
                    type="button"
                    className={`cal-mode-pill ${mode === 'draw' ? 'is-on' : ''}`}
                    onClick={() => { setMode('draw'); speak('Mode tulis di kanvas aktif!'); }}
                  >
                    <Icon name="pencil" size={18} /> Tulis di Kanvas
                  </button>
                </div>
              </section>
            </>
          }
        />
      </div>
    );
  }

  return (
    <div className={`page page-calistung play track-${track}`}>
      <div className="play-top">
        <button className="btn btn-back" onClick={() => setTrack(null)}>
          <Icon name="back" /> Ganti Permainan
        </button>
        <ol className="caterpillar" aria-label={`Soal ${Math.min(idx + 1, round.length)} dari ${round.length}`}>
          {round.map((r, i) => (
            <li key={r.id} className={i < results.length ? 'is-done' : i === idx ? 'is-now' : ''} />
          ))}
        </ol>
        <span className="star-count">
          <Icon name="star" className="star-on" /> {totalStars}
        </span>
      </div>

      {state === 'done' ? (
        <section className="finish sticker">
          <Burst show />
          <CharacterStage mood="cheer" speaking={v.speaking} size={140} activeTab={sectionTab} completed />
          <h1>Selesai!</h1>
          <Stars
            n={
              results.reduce((a, b) => a + b, 0) >= round.length * 3 * 0.85
                ? 3
                : results.reduce((a, b) => a + b, 0) >= round.length * 3 * 0.55
                  ? 2
                  : 1
            }
            size={44}
          />
          <p>{line}</p>
          <div className="finish-actions">
            <button className="btn btn-leaf btn-big" onClick={() => start(track)}>
              Main Lagi
            </button>
            <Link className="btn btn-ghost btn-big" to="/profil">
              Lihat Raport
            </Link>
          </div>
        </section>
      ) : (
        q && (
          <div className="workspace">
            <section className="stage" aria-live="polite">
              <div className="stage-tunas">
                <CharacterStage
                  mood={mood}
                  speaking={v.speaking}
                  size={78}
                  activeTab={sectionTab}
                  motionStatus={state === 'right' ? 'pass' : state === 'reveal' ? 'retry' : 'idle'}
                />
                <p className="stage-line">{line}</p>
                <button className="icon-round" onClick={() => speak(q.say)} aria-label="Dengar soal lagi">
                  <Icon name="sound" />
                </button>
              </div>
              <div className="stage-q">
                <Burst show={state === 'right'} />
                <QuestionView q={q} />
              </div>
            </section>
            <section className="bench">
              {state === 'ask' ? (
                <AnswerPanel
                  kind={q.kind}
                  answer={q.answer}
                  guide={q.track === 'tulis' ? q.answer : undefined}
                  mode={mode}
                  setMode={setMode}
                  onSubmit={(val) => (isCorrect(val, q) ? right() : wrong())}
                  onSelfCheck={(ok) => (ok ? right() : speak('Ayo tulis lagi pelan-pelan.'))}
                />
              ) : (
                <div className="after">
                  <p className="after-answer">{q.answer}</p>
                  <button className="btn btn-leaf btn-big" onClick={next} autoFocus>
                    {idx + 1 >= round.length ? 'Lihat Hasil' : 'Soal Berikutnya'} <Icon name="next" />
                  </button>
                </div>
              )}
            </section>
          </div>
        )
      )}
    </div>
  );
}
