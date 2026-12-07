import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TunasSays, Stars, Burst } from '../components/Tunas';
import { Mascot, type Mood } from '../components/Mascot';
import { AnswerPanel, type Mode } from '../components/AnswerPanel';
import { Icon } from '../components/Icon';
import { makeRound, isCorrect, type Question, type Track } from '../data/calistung';
import { addRaport, useProfile } from '../lib/store';
import { chime, speak, useVoice } from '../lib/voice';

const TRACKS: { t: Track; name: string; line: string; badge: string }[] = [
  { t: 'baca', name: 'Baca', line: 'Huruf dan kata', badge: 'Pembaca Cilik' },
  { t: 'tulis', name: 'Tulis', line: 'Coret di kanvas', badge: 'Penulis Rapi' },
  { t: 'hitung', name: 'Hitung', line: 'Angka dan benda', badge: 'Jago Hitung' },
];
const PRAISE = ['Hebat sekali!', 'Pintar! Kamu berhasil!', 'Yeay, betul!', 'Mantap, terus semangat!', 'Keren, jawabanmu tepat!'];
const SOFT = ['Hampir! Coba sekali lagi, ya.', 'Tidak apa-apa, ayo coba lagi.', 'Sedikit lagi! Dengarkan baik-baik.'];

function QuestionView({ q }: { q: Question }) {
  const s = q.show;
  const [counted, setCounted] = useState<number[]>([]);
  useEffect(() => setCounted([]), [q.id]);

  if (s.type === 'count')
    return (
      <div className="q-basket" aria-label="Gambar untuk dihitung">
        {Array.from({ length: s.n }, (_, i) => (
          <button key={i} className={`q-thing ${counted.includes(i) ? 'is-counted' : ''}`} style={{ '--i': i } as React.CSSProperties}
            onClick={() => { if (!counted.includes(i)) { const next = [...counted, i]; setCounted(next); speak(String(next.length)); } }}
            aria-label={`Gambar ${i + 1}`}>
            {s.emoji}
            {counted.includes(i) && <b>{counted.indexOf(i) + 1}</b>}
          </button>
        ))}
      </div>
    );
  if (s.type === 'sum')
    return (
      <div className="q-sum">
        <span className="q-group">{Array.from({ length: s.a }, (_, i) => <i key={i} style={{ '--i': i } as React.CSSProperties}>{s.emoji}</i>)}</span>
        <span className="q-op">{s.op === '+' ? '+' : '−'}</span>
        <span className={`q-group ${s.op === '-' ? 'is-taken' : ''}`}>{Array.from({ length: s.b }, (_, i) => <i key={i} style={{ '--i': i + s.a } as React.CSSProperties}>{s.emoji}</i>)}</span>
        <span className="q-eq">{s.a} {s.op === '+' ? '+' : '−'} {s.b} = ?</span>
      </div>
    );
  if (s.type === 'first')
    return (
      <div className="q-picture">
        <span className="q-emoji" aria-hidden="true">{s.emoji}</span>
        <span className="q-word"><span className="q-blank">?</span>{s.word.slice(1)}</span>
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
  const profile = useProfile();
  const age = profile?.age ?? '4-5';
  const v = useVoice();
  const [track, setTrack] = useState<Track | null>(null);
  const [round, setRound] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [tries, setTries] = useState(0);
  const [results, setResults] = useState<number[]>([]); // stars per question
  const [state, setState] = useState<'ask' | 'right' | 'reveal' | 'done'>('ask');
  const [mood, setMood] = useState<Mood>('happy');
  const [line, setLine] = useState('');
  const [mode, setMode] = useState<Mode>(age === '4-5' ? 'draw' : 'type');
  const started = useRef(0);
  const q = round[idx];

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
        area: 'calistung', title: `Calistung ${tr.name}`, score, stars, durationSec: Math.round((Date.now() - started.current) / 1000),
        details: [
          { label: 'Soal', value: String(round.length) },
          { label: 'Benar di percobaan pertama', value: String(all.filter((x) => x === 3).length) },
          { label: 'Cara menjawab terakhir', value: mode === 'mic' ? 'Bicara' : mode === 'type' ? 'Ketik' : 'Tulis' },
          { label: 'Kelompok usia', value: age },
        ],
        badge: stars >= 2 ? tr.badge : undefined,
      });
      setState('done');
      setMood('cheer');
      const msg = `Selesai! Kamu dapat ${stars} bintang. ${stars >= 2 ? `Stiker ${tr.badge} untukmu!` : 'Besok kita main lagi, ya!'}`;
      setLine(msg);
      speak(msg);
      return;
    }
    setIdx(idx + 1);
    setTries(0);
    setState('ask');
  };

  const totalStars = useMemo(() => results.reduce((a, b) => a + b, 0), [results]);

  if (!track)
    return (
      <div className="page page-calistung">
        <header className="page-head">
          <TunasSays text="Mau latihan apa hari ini? Pilih salah satu permainan Calistung!" size={88} />
        </header>
        <div className="track-cards">
          {TRACKS.map((t) => (
            <button key={t.t} className={`track-card door-${t.t}`} onClick={() => start(t.t)} onMouseEnter={() => speak(t.name)}>
              <span className="track-badge" aria-hidden="true">{t.t === 'baca' ? 'Aa' : t.t === 'tulis' ? '✎' : '1+2'}</span>
              <div className="track-copy">
                <strong>Latihan {t.name}</strong>
                <small>{t.line} · Hadiah: {t.badge}</small>
              </div>
              <span className="track-go"><Icon name="play" size={17} /></span>
            </button>
          ))}
        </div>
        {!profile && <p className="empty-note">Soal otomatis menyesuaikan umurmu.</p>}
      </div>
    );

  return (
    <div className={`page page-calistung play track-${track}`}>
      <div className="play-top">
        <button className="btn btn-back" onClick={() => setTrack(null)}><Icon name="back" /> Ganti permainan</button>
        <ol className="caterpillar" aria-label={`Soal ${Math.min(idx + 1, round.length)} dari ${round.length}`}>
          {round.map((r, i) => (
            <li key={r.id} className={i < results.length ? 'is-done' : i === idx ? 'is-now' : ''} />
          ))}
        </ol>
        <span className="star-count"><Icon name="star" className="star-on" /> {totalStars}</span>
      </div>

      {state === 'done' ? (
        <section className="finish sticker">
          <Burst show />
          <Mascot mood="cheer" talking={v.speaking} size={150} />
          <h1>Selesai!</h1>
          <Stars n={results.reduce((a, b) => a + b, 0) >= round.length * 3 * 0.85 ? 3 : results.reduce((a, b) => a + b, 0) >= round.length * 3 * 0.55 ? 2 : 1} size={48} />
          <p>{line}</p>
          <div className="finish-actions">
            <button className="btn btn-leaf btn-big" onClick={() => start(track)}>Main lagi</button>
            <Link className="btn btn-ghost btn-big" to="/profil">Lihat raport</Link>
          </div>
        </section>
      ) : (
        q && (
          <div className="workspace">
            <section className="stage" aria-live="polite">
              <div className="stage-tunas">
                <Mascot mood={mood} talking={v.speaking} size={84} />
                <p className="stage-line">{line}</p>
                <button className="icon-round" onClick={() => speak(q.say)} aria-label="Dengar soal lagi"><Icon name="sound" /></button>
              </div>
              <div className="stage-q">
                <Burst show={state === 'right'} />
                <QuestionView q={q} />
              </div>
            </section>
            <section className="bench">
              {state === 'ask' ? (
                <AnswerPanel kind={q.kind} answer={q.answer} guide={q.track === 'tulis' ? q.answer : undefined} mode={mode} setMode={setMode}
                  onSubmit={(val) => (isCorrect(val, q) ? right() : wrong())}
                  onSelfCheck={(ok) => (ok ? right() : speak('Ayo tulis lagi pelan-pelan.'))} />
              ) : (
                <div className="after">
                  <p className="after-answer">{q.answer}</p>
                  <button className="btn btn-leaf btn-big" onClick={next} autoFocus>
                    {idx + 1 >= round.length ? 'Lihat hasil' : 'Soal berikutnya'} <Icon name="next" />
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
