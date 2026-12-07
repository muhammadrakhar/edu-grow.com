/**
 * Kak Tunas voice engine.
 * Priority: 1) pre-generated natural AI audio (public/audio/manifest.json, made by
 * `npm run audio:generate` with Gemini TTS)  2) the most natural neural voice the
 * device offers through the Web Speech API (Edge "Natural", Google, etc.).
 */
import { useSyncExternalStore } from 'react';

export type Lang = 'id-ID' | 'ar-SA';
export interface SpeakOpts {
  lang?: Lang;
  rate?: number;
  /** Fallback text (Latin) used when no Arabic voice exists on the device. */
  fallback?: string;
}

interface State {
  muted: boolean;
  speaking: boolean;
  hasLast: boolean;
}

const MUTE_KEY = 'eg.muted';
let state: State = { muted: localStorage.getItem(MUTE_KEY) === '1', speaking: false, hasLast: false };
const subs = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};

let last: { text: string; opts: SpeakOpts } | null = null;
let audioEl: HTMLAudioElement | null = null;
let manifest: Record<string, string> = {};
let token = 0;
const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;

fetch('/audio/manifest.json')
  .then((r) => (r.ok ? r.json() : {}))
  .then((m) => (manifest = m || {}))
  .catch(() => {});

let voices: SpeechSynthesisVoice[] = [];
const loadVoices = () => (voices = synth?.getVoices() ?? []);
loadVoices();
synth?.addEventListener?.('voiceschanged', loadVoices);

function pickVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  const base = lang.slice(0, 2);
  const list = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base));
  const score = (v: SpeechSynthesisVoice) =>
    (/natural|neural/i.test(v.name) ? 6 : 0) +
    (/online/i.test(v.name) ? 3 : 0) +
    (/google/i.test(v.name) ? 2 : 0) +
    (/gadis|zariyah|female|wanita|damayanti/i.test(v.name) ? 1 : 0) +
    (v.lang.replace('_', '-') === lang ? 1 : 0);
  return list.sort((a, b) => score(b) - score(a))[0];
}

export const hasArabicVoice = () => !!pickVoice('ar-SA');

/** Split long text so Chrome does not cut utterances off. */
const chunks = (t: string) => t.match(/[^.!?。]+[.!?]*|.+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [t];

export function stop() {
  token++;
  synth?.cancel();
  if (audioEl) {
    audioEl.pause();
    audioEl = null;
  }
  set({ speaking: false });
}

export function speak(text: string, opts: SpeakOpts = {}): Promise<void> {
  last = { text, opts };
  set({ hasLast: true });
  stop();
  if (state.muted || !text) return Promise.resolve();
  const my = ++token;
  set({ speaking: true });
  const done = () => my === token && set({ speaking: false });

  const file = manifest[text];
  if (file) {
    return new Promise((res) => {
      audioEl = new Audio(file);
      audioEl.onended = audioEl.onerror = () => (done(), res());
      audioEl.play().catch(() => (done(), res()));
    });
  }
  if (!synth) return (done(), Promise.resolve());

  let lang: Lang = opts.lang ?? 'id-ID';
  let say = text;
  if (lang === 'ar-SA' && !hasArabicVoice()) {
    lang = 'id-ID';
    say = opts.fallback ?? text;
  }
  const voice = pickVoice(lang);
  const parts = chunks(say);
  return new Promise((res) => {
    const next = (i: number) => {
      if (my !== token || i >= parts.length) return done(), res();
      const u = new SpeechSynthesisUtterance(parts[i]);
      u.lang = lang;
      if (voice) u.voice = voice;
      u.rate = opts.rate ?? (lang === 'ar-SA' ? 0.8 : 0.95);
      u.pitch = lang === 'ar-SA' ? 1 : 1.12;
      u.onend = () => next(i + 1);
      u.onerror = () => (done(), res());
      synth.speak(u);
    };
    next(0);
  });
}

export const isMuted = () => state.muted;

export const replay = () => (last ? speak(last.text, last.opts) : Promise.resolve());

export function setMuted(m: boolean) {
  localStorage.setItem(MUTE_KEY, m ? '1' : '0');
  if (m) stop();
  set({ muted: m });
}

export function useVoice() {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => state,
  );
}

/** Short UI sound for feedback (no files needed). */
export function chime(kind: 'good' | 'soft' = 'good') {
  if (state.muted) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const notes = kind === 'good' ? [523, 659, 784] : [392, 349];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.11);
      g.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + i * 0.11 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.11 + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.11);
      o.stop(ctx.currentTime + i * 0.11 + 0.32);
    });
    setTimeout(() => ctx.close(), 900);
  } catch {
    /* audio not available */
  }
}
