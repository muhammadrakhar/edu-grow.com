import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { DrawCanvas, type DrawHandle } from './DrawCanvas';
import { canListen, listenOnce } from '../lib/listen';
import { speak, stop } from '../lib/voice';
import type { AnswerKind } from '../data/calistung';

export type Mode = 'mic' | 'type' | 'draw';
const coarse = () => window.matchMedia('(pointer: coarse)').matches;

function Keypad({ kind, onKey }: { kind: AnswerKind; onKey: (k: string) => void }) {
  const keys = kind === 'number' ? '1234567890'.split('') : 'abcdefghijklmnopqrstuvwxyz'.split('');
  return (
    <div className={`keypad keypad-${kind === 'number' ? 'num' : 'abc'}`} role="group" aria-label="Papan ketik">
      {keys.map((k) => (
        <button type="button" key={k} onClick={() => onKey(k)}>{k}</button>
      ))}
      <button type="button" className="key-del" onClick={() => onKey('⌫')} aria-label="Hapus satu">⌫</button>
    </div>
  );
}

export function AnswerPanel({ kind, answer, guide, onSubmit, onSelfCheck, disabled, mode, setMode }: {
  kind: AnswerKind;
  answer: string;
  guide?: string;
  onSubmit: (v: string | string[]) => void;
  onSelfCheck: (ok: boolean) => void;
  disabled?: boolean;
  mode: Mode;
  setMode: (m: Mode) => void;
}) {
  const [text, setText] = useState('');
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [reveal, setReveal] = useState(false);
  const [touch] = useState(coarse);
  const inputRef = useRef<HTMLInputElement>(null);
  const drawRef = useRef<DrawHandle>(null);

  useEffect(() => {
    setText('');
    setHeard('');
    setReveal(false);
    drawRef.current?.clear();
  }, [answer]);

  useEffect(() => {
    if (mode === 'type' && !touch) inputRef.current?.focus();
  }, [mode, answer, touch]);

  const mic = async () => {
    stop();
    setListening(true);
    setHeard('');
    try {
      const alts = await listenOnce('id-ID');
      setHeard(alts[0] ?? '');
      if (alts.length) onSubmit(alts);
      else speak('Kak Zidan belum dengar. Coba bicara lebih dekat, ya.');
    } catch {
      speak('Mikrofonnya belum bisa dipakai. Coba mengetik atau menulis, ya.');
    } finally {
      setListening(false);
    }
  };

  const TABS: { m: Mode; icon: 'mic' | 'keys' | 'pencil'; label: string }[] = [
    { m: 'mic', icon: 'mic', label: 'Bicara' },
    { m: 'type', icon: 'keys', label: 'Ketik' },
    { m: 'draw', icon: 'pencil', label: 'Tulis' },
  ];

  return (
    <div className="answer">
      <div className="mode-tabs" role="tablist" aria-label="Cara menjawab">
        {TABS.map((t) => (
          <button key={t.m} role="tab" aria-selected={mode === t.m} className={`mode-tab mode-${t.m} ${mode === t.m ? 'is-on' : ''}`} onClick={() => setMode(t.m)} disabled={t.m === 'mic' && !canListen} title={t.m === 'mic' && !canListen ? 'Browser ini belum mendukung mikrofon' : undefined}>
            <Icon name={t.icon} size={26} />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="answer-body">
        {mode === 'mic' && (
          <div className="mic-zone">
            <button className={`mic-orb ${listening ? 'is-live' : ''}`} onClick={mic} disabled={disabled || listening} aria-label="Tekan lalu ucapkan jawaban">
              <Icon name="mic" size={46} />
            </button>
            <p className="mic-note">{listening ? 'Aku mendengarkan…' : heard ? `Kak Zidan dengar: “${heard}”` : 'Tekan, lalu ucapkan jawabanmu.'}</p>
          </div>
        )}

        {mode === 'type' && (
          <form
            className="type-zone"
            onSubmit={(e) => {
              e.preventDefault();
              if (text.trim()) onSubmit(text);
            }}
          >
            <input
              ref={inputRef}
              className="type-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              inputMode={touch ? 'none' : kind === 'number' ? 'numeric' : 'text'}
              readOnly={touch}
              aria-label="Jawabanmu"
              placeholder={kind === 'number' ? '?' : 'ketik di sini'}
              maxLength={12}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
            {touch && <Keypad kind={kind} onKey={(k) => setText((t) => (k === '⌫' ? t.slice(0, -1) : (t + k).slice(0, 12)))} />}
            <button className="btn btn-leaf btn-big" type="submit" disabled={disabled || !text.trim()}>
              <Icon name="check" /> Jawab
            </button>
          </form>
        )}

        {mode === 'draw' && (
          <div className="draw-zone">
            {!reveal ? (
              <>
                <DrawCanvas ref={drawRef} guide={guide} label="Tulis jawabanmu di sini" />
                <button className="btn btn-leaf btn-big" disabled={disabled} onClick={() => { if (drawRef.current?.hasInk()) { setReveal(true); speak(`Bandingkan dengan contoh: ${answer}. Sudah mirip?`); } else speak('Tulis dulu jawabanmu di kanvas, ya.'); }}>
                  <Icon name="check" /> Selesai menulis
                </button>
              </>
            ) : (
              <div className="compare">
                <p>Ini contohnya:</p>
                <span className="compare-model">{answer}</span>
                <div className="compare-actions">
                  <button className="btn btn-leaf btn-big" onClick={() => onSelfCheck(true)}>Sudah mirip!</button>
                  <button className="btn btn-ghost btn-big" onClick={() => { setReveal(false); onSelfCheck(false); }}>Tulis lagi</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
