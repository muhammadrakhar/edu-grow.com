import { useEffect, useMemo } from 'react';
import { type Mood } from './Mascot';
import { CharacterStage } from './CharacterStage';
import { Icon } from './Icon';
import { speak, useVoice } from '../lib/voice';

/** Mascot + speech bubble. Text is spoken when `say` changes (if `auto`). */
export function TunasSays({ text, say, mood = 'happy', character = 'zidan', auto = true, size = 110, className = '' }: { text: string; say?: string; mood?: Mood; character?: 'zidan' | 'aisyah'; auto?: boolean; size?: number; className?: string }) {
  const v = useVoice();
  const spoken = say ?? text;
  useEffect(() => {
    if (auto) speak(spoken);
  }, [spoken, auto]);
  return (
    <div className={`tunas-says ${className}`}>
      <CharacterStage mood={mood} character={character} speaking={v.speaking} size={size} />
      <div className="bubble" aria-live="polite">
        <p>{text}</p>
        <button className="bubble-play" onClick={() => speak(spoken)} aria-label="Dengarkan panduan suara">
          <Icon name="sound" size={20} />
        </button>
      </div>
    </div>
  );
}

export function Stars({ n, of = 3, size = 28 }: { n: number; of?: number; size?: number }) {
  return (
    <span className="stars" aria-label={`${n} dari ${of} bintang`}>
      {Array.from({ length: of }, (_, i) => (
        <Icon key={i} name="star" size={size} className={i < n ? 'star-on' : 'star-off'} />
      ))}
    </span>
  );
}

/** One orchestrated celebration burst (respects reduced motion via CSS). */
export function Burst({ show }: { show: boolean }) {
  const bits = useMemo(
    () => Array.from({ length: 18 }, (_, i) => ({ a: (i / 18) * 360, d: 70 + (i % 3) * 30, c: ['#FFC83D', '#FF5A87', '#2DB36B', '#6C5CE7', '#1FA2C9'][i % 5] })),
    [],
  );
  if (!show) return null;
  return (
    <div className="burst" aria-hidden="true">
      {bits.map((b, i) => (
        <i key={i} style={{ '--a': `${b.a}deg`, '--d': `${b.d}px`, background: b.c } as React.CSSProperties} />
      ))}
    </div>
  );
}
