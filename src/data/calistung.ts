import type { AgeGroup } from '../lib/store';

export type Track = 'baca' | 'tulis' | 'hitung';
export type AnswerKind = 'number' | 'letter' | 'word';

export type Show =
  | { type: 'count'; emoji: string; n: number }
  | { type: 'sum'; emoji: string; a: number; b: number; op: '+' | '-' }
  | { type: 'word'; word: string; emoji: string; syllables: string[]; hide?: number }
  | { type: 'first'; word: string; emoji: string }
  | { type: 'write'; target: string; emoji?: string; word?: string };

export interface Question {
  id: string;
  track: Track;
  say: string;
  show: Show;
  answer: string;
  kind: AnswerKind;
  hint: string;
}

const WORDS = [
  { w: 'bola', e: '⚽', s: ['bo', 'la'] },
  { w: 'buku', e: '📘', s: ['bu', 'ku'] },
  { w: 'sapi', e: '🐄', s: ['sa', 'pi'] },
  { w: 'topi', e: '🧢', s: ['to', 'pi'] },
  { w: 'kuda', e: '🐴', s: ['ku', 'da'] },
  { w: 'roti', e: '🍞', s: ['ro', 'ti'] },
  { w: 'susu', e: '🥛', s: ['su', 'su'] },
  { w: 'ikan', e: '🐟', s: ['i', 'kan'] },
  { w: 'apel', e: '🍎', s: ['a', 'pel'] },
  { w: 'kaki', e: '🦶', s: ['ka', 'ki'] },
  { w: 'gajah', e: '🐘', s: ['ga', 'jah'] },
  { w: 'pisang', e: '🍌', s: ['pi', 'sang'] },
  { w: 'kelinci', e: '🐰', s: ['ke', 'lin', 'ci'] },
  { w: 'sepatu', e: '👟', s: ['se', 'pa', 'tu'] },
  { w: 'jeruk', e: '🍊', s: ['je', 'ruk'] },
];
const THINGS = ['🍎', '🐥', '⭐', '🎈', '🐟', '🍓', '🚗', '🌼'];

export const NUM_WORDS = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas', 'dua puluh'];
const LETTER_NAMES: Record<string, string[]> = {
  a: ['a', 'ah'], b: ['be', 'b'], c: ['ce', 'c'], d: ['de', 'd'], e: ['e'], f: ['ef'], g: ['ge'], h: ['ha'], i: ['i'], j: ['je'], k: ['ka'],
  l: ['el'], m: ['em'], n: ['en'], o: ['o'], p: ['pe'], q: ['ki'], r: ['er'], s: ['es'], t: ['te'], u: ['u'], v: ['ve', 'fe'], w: ['we'], x: ['eks'], y: ['ye'], z: ['zet'],
};

const rnd = (n: number) => Math.floor(Math.random() * n);
const pick = <T,>(a: T[]) => a[rnd(a.length)];
const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

export function normalize(raw: string, kind: AnswerKind): string {
  let s = raw.toLowerCase().trim().replace(/[.,!?'"]/g, '').replace(/\s+/g, ' ');
  if (kind === 'number') {
    const idx = NUM_WORDS.indexOf(s);
    if (idx >= 0) return String(idx);
    const d = s.match(/\d+/);
    if (d) return d[0];
    const w = NUM_WORDS.findIndex((nw) => s.split(' ').includes(nw) || s.endsWith(nw));
    return w >= 0 ? String(w) : s;
  }
  if (kind === 'letter') {
    s = s.replace(/^huruf\s+/, '');
    for (const [l, names] of Object.entries(LETTER_NAMES)) if (s === l || names.includes(s)) return l;
    return s.charAt(0);
  }
  return s.replace(/\s|-/g, '');
}

export function isCorrect(raw: string | string[], q: Question) {
  const tries = Array.isArray(raw) ? raw : [raw];
  return tries.some((t) => normalize(t, q.kind) === normalize(q.answer, q.kind));
}

let n = 0;
const id = () => `q${++n}`;

function hitung(age: AgeGroup): Question {
  if (age === '4-5') {
    const k = 1 + rnd(5) + (Math.random() > 0.5 ? 2 : 0);
    const e = pick(THINGS);
    return { id: id(), track: 'hitung', kind: 'number', show: { type: 'count', emoji: e, n: Math.min(k, 7) }, answer: String(Math.min(k, 7)), say: 'Ada berapa gambarnya? Ayo hitung bersama!', hint: 'Sentuh gambarnya satu per satu sambil berhitung.' };
  }
  const max = age === '6-7' ? 10 : 20;
  const op: '+' | '-' = age === '6-7' ? (Math.random() > 0.3 ? '+' : '-') : Math.random() > 0.5 ? '+' : '-';
  let a = 1 + rnd(max / 2), b = 1 + rnd(max / 2);
  if (op === '-' && b > a) [a, b] = [b, a];
  const ans = op === '+' ? a + b : a - b;
  const e = pick(THINGS);
  return {
    id: id(), track: 'hitung', kind: 'number', show: { type: 'sum', emoji: e, a, b, op }, answer: String(ans),
    say: op === '+' ? `${a} ditambah ${b}, jadi berapa?` : `Ada ${a}, diambil ${b}. Sisa berapa?`,
    hint: op === '+' ? 'Hitung semua gambarnya dari awal sampai akhir.' : 'Hitung gambar yang tidak dicoret.',
  };
}

function baca(age: AgeGroup): Question {
  const w = pick(WORDS);
  if (age === '4-5')
    return { id: id(), track: 'baca', kind: 'letter', show: { type: 'first', word: w.w, emoji: w.e }, answer: w.w[0], say: `Ini ${w.w}. Huruf depannya apa?`, hint: `Dengarkan bunyi awalnya: ${w.s[0]}…` };
  if (age === '6-7')
    return { id: id(), track: 'baca', kind: 'word', show: { type: 'word', word: w.w, emoji: w.e, syllables: w.s }, answer: w.w, say: 'Coba baca kata ini. Sentuh suku katanya kalau mau dengar.', hint: `Gabungkan: ${w.s.join(' - ')}` };
  const hide = rnd(w.s.length);
  return { id: id(), track: 'baca', kind: 'word', show: { type: 'word', word: w.w, emoji: w.e, syllables: w.s, hide }, answer: w.w, say: 'Ada suku kata yang hilang. Kata apa ini?', hint: `Lihat gambarnya. Suku kata yang hilang: ${w.s[hide][0]}…` };
}

function tulis(age: AgeGroup): Question {
  if (age === '4-5') {
    const useNum = Math.random() > 0.5;
    const t = useNum ? String(1 + rnd(9)) : pick('abcdeikmostu'.split(''));
    return { id: id(), track: 'tulis', kind: useNum ? 'number' : 'letter', show: { type: 'write', target: t }, answer: t, say: useNum ? `Ayo tulis angka ${NUM_WORDS[+t]}.` : `Ayo tulis huruf ${t}.`, hint: 'Ikuti garis tipis di kanvas pelan-pelan.' };
  }
  const w = pick(WORDS.filter((x) => (age === '6-7' ? x.w.length <= 4 : true)));
  return { id: id(), track: 'tulis', kind: 'word', show: { type: 'write', target: w.w, emoji: w.e, word: w.w }, answer: w.w, say: `Dengarkan, lalu tulis: ${w.w}.`, hint: `Suku katanya: ${w.s.join(' - ')}` };
}

export function makeRound(track: Track, age: AgeGroup, count = 5): Question[] {
  const gen = track === 'hitung' ? hitung : track === 'baca' ? baca : tulis;
  const out: Question[] = [];
  let guard = 0;
  while (out.length < count && guard++ < 50) {
    const q = gen(age);
    if (!out.some((o) => o.answer === q.answer)) out.push(q);
  }
  return shuffle(out);
}
