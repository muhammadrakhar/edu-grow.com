/**
 * EduGrow Human-Like Cheerful Voice & Authentic Qari Murottal Engine.
 *
 * Audio Priority:
 *  1) Quranic Verses (Al-Fatihah, Al-Ikhlas, Al-Kautsar, Basmalah):
 *     ALWAYS authentic Qari Murottal MP3s (`public/audio/murottal/` — Sheikh Mishary Alafasy),
 *     NEVER synthetic AI speech. Multi-ayah recitations play sequentially ayah-by-ayah.
 *  2) Pre-generated Studio Neural MP3 clips (`public/audio/id-ceria/`, `id-hangat/`, `ar/`)
 *     generated via `id-ID-GadisNeural` & `ar-SA-ZariyahNeural` for 0ms human narration.
 *  3) Live Cached Neural Studio TTS (`/api?action=tts`) for dynamic text (names, math sums, AI pose feedback).
 *  4) Smooth Web Speech fallback (zero robotic pitch-shift distortion, natural clause pauses).
 */
import { useSyncExternalStore } from 'react';
import rawManifest from '../data/audioManifest.json';
import { pushSpeechAmplitude } from '../services/characterAnimationService';

export type Lang = 'id-ID' | 'ar-SA';
export type VoiceStyle = 'ceria' | 'hangat';

export interface SpeakOpts {
  lang?: Lang;
  rate?: number;
  pitch?: number;
  /** Fallback text (Latin) used only if audio & Arabic TTS are unavailable offline. */
  fallback?: string;
}

interface State {
  muted: boolean;
  speaking: boolean;
  hasLast: boolean;
  style: VoiceStyle;
  voiceLabel: string;
}

type AudioRef = string | string[];

interface StructuredManifest {
  murottal?: Record<string, AudioRef>;
  ceria?: Record<string, AudioRef>;
  hangat?: Record<string, AudioRef>;
  ar?: Record<string, AudioRef>;
}

const MUTE_KEY = 'eg.muted';
const STYLE_KEY = 'eg.voice.style';

const readInitialStyle = (): VoiceStyle =>
  typeof localStorage !== 'undefined' && localStorage.getItem(STYLE_KEY) === 'hangat' ? 'hangat' : 'ceria';

let state: State = {
  muted: typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1',
  speaking: false,
  hasLast: false,
  style: readInitialStyle(),
  voiceLabel: 'Kak Gadis & Murottal ✨',
};

const subs = new Set<() => void>();
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  subs.forEach((f) => f());
};

let last: { text: string; opts: SpeakOpts } | null = null;
let audioEl: HTMLAudioElement | null = null;
let token = 0;
const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;

let ampTimer: number | null = null;
function startAmplitudePulse(el?: HTMLAudioElement) {
  if (ampTimer !== null) window.clearInterval(ampTimer);
  ampTimer = window.setInterval(() => {
    if (!state.speaking) {
      pushSpeechAmplitude(0);
      if (ampTimer !== null) {
        window.clearInterval(ampTimer);
        ampTimer = null;
      }
      return;
    }
    const base = el && !el.paused ? 0.52 + 0.4 * Math.abs(Math.sin(performance.now() * 0.015)) : 0.45;
    pushSpeechAmplitude(base);
  }, 55);
}

const normKey = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[۞✦✧★☆]/g, '')
    .replace(/[’‘`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const normArKey = (s: string) =>
  s
    .trim()
    .replace(/[۞✦✧★☆]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const stripHarakat = (s: string) =>
  normArKey(s)
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي');

// Separate normalized lookup tables bundled synchronously (0ms load, zero stale cache)
const murottalMap = new Map<string, AudioRef>();
const ceriaMap = new Map<string, AudioRef>();
const hangatMap = new Map<string, AudioRef>();
const arMap = new Map<string, AudioRef>();
const liveAudioCache = new Map<string, string>(); // in-memory cached Blob URLs for dynamic TTS

const addEntries = (target: Map<string, AudioRef>, rec: Record<string, AudioRef> | undefined, isArabic = false) => {
  if (!rec) return;
  for (const [k, v] of Object.entries(rec)) {
    target.set(k, v);
    if (isArabic) {
      target.set(normArKey(k), v);
      target.set(stripHarakat(k), v);
    } else {
      target.set(normKey(k), v);
    }
  }
};

(() => {
  const m = rawManifest as StructuredManifest;
  addEntries(murottalMap, m.murottal, true);
  addEntries(ceriaMap, m.ceria, false);
  addEntries(hangatMap, m.hangat, false);
  addEntries(arMap, m.ar, true);
})();

let voices: SpeechSynthesisVoice[] = [];
let voiceChoiceIdx = 0;

function shortVoiceLabel(hasStudio = true): string {
  if (hasStudio) return state.style === 'ceria' ? 'Kak Gadis & Qari ✨' : 'Suara Hangat & Qari';
  const v = pickVoice('id-ID');
  if (!v) return state.style === 'ceria' ? 'Ceria AI' : 'Hangat AI';
  if (/gadis/i.test(v.name)) return 'Kak Gadis ✨';
  if (/google/i.test(v.name)) return 'Kak Ceria ✨';
  if (/damayanti/i.test(v.name)) return 'Kak Damayanti';
  return v.name.replace(/Microsoft |Google |Online |\(Natural\)|- Indonesian.*/gi, '').trim() || 'Suara AI';
}

const loadVoices = () => {
  voices = synth?.getVoices() ?? [];
};
loadVoices();
synth?.addEventListener?.('voiceschanged', loadVoices);

function ensureVoices(): Promise<void> {
  if (!synth || voices.length > 0) return Promise.resolve();
  loadVoices();
  if (voices.length > 0) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth?.removeEventListener?.('voiceschanged', onVoices);
      loadVoices();
      resolve();
    };
    const onVoices = () => finish();
    synth?.addEventListener?.('voiceschanged', onVoices);
    setTimeout(finish, 360);
  });
}

function rankVoices(lang: Lang): SpeechSynthesisVoice[] {
  const base = lang.slice(0, 2).toLowerCase();
  const list = voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base));
  const score = (v: SpeechSynthesisVoice) =>
    (/natural|neural/i.test(v.name) ? 14 : 0) +
    (/online/i.test(v.name) ? 8 : 0) +
    (/gadis|zariyah/i.test(v.name) ? 6 : 0) +
    (/google/i.test(v.name) ? 6 : 0) +
    (/damayanti|female|wanita/i.test(v.name) ? 4 : 0) +
    (/andika/i.test(v.name) && !/online|natural/i.test(v.name) ? -8 : 0) +
    (v.lang.replace('_', '-') === lang ? 2 : 0);
  return [...list].sort((a, b) => score(b) - score(a));
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | undefined {
  const ranked = rankVoices(lang);
  if (ranked.length === 0) return undefined;
  if (lang === 'id-ID') return ranked[voiceChoiceIdx % ranked.length];
  return ranked[0];
}

export const hasArabicVoice = () => {
  loadVoices();
  return rankVoices('ar-SA').length > 0;
};

/**
 * Naturalize Indonesian & Islamic pronunciation for TTS (studio /api?action=tts & Web Speech)
 * without ever altering visible Indonesian text on screen.
 * - Tafkhim (tebal): Allah -> Awloh, MasyaAllah -> Masya Awloh, Allahu Akbar -> Awlohu Akbar, etc.
 * - Tarqiq (tipis setelah kasrah): Bismillah -> Bismillaah, Alhamdulillah -> Alhamdulillaah, Lillahi -> Lillaahi.
 * - Istilah salat/ngaji/tahsin & angka/jeda dibuat mengalir natural khas penutur Indonesia.
 */
function naturalizeIndonesian(raw: string): string {
  return raw
    .replace(/[۞✦✧★☆→←↔•]/g, ' ')
    .replace(/\s*·\s*/g, ', ')
    .replace(/\(\s*[\u0600-\u06FF\s]+\s*\)/g, '')
    .replace(/[\u0600-\u06FF]+/g, ' ')
    .replace(/[’‘`]/g, "'")
    // Salam & ungkapan Islami (urutan majemuk lebih dulu agar tarqiq tidak tertimpa tafkhim)
    .replace(/Assalamu'?alaikum[!.,]?/gi, 'Assalaamu alaikum,')
    .replace(/Wa'?alaikumussala+m[!.,]?/gi, 'Wa alaikumussalaam,')
    .replace(/\bBismilla+h\b/gi, 'Bismillaah')
    .replace(/\bAlhamdulilla+h\b/gi, 'Alhamdulillaah')
    .replace(/\bLilla+hi\s+ta'?a+la\b/gi, 'Lillaahi Taala')
    .replace(/\bLilla+hi\b/gi, 'Lillaahi')
    .replace(/\bLilla+h\b/gi, 'Lillaah')
    .replace(/\bMa+syaa?\s*Allah\b/gi, 'Masya Awloh')
    .replace(/\bIn\s*syaa?\s*Allah\b/gi, 'Insya Awloh')
    .replace(/\bSubha+nallah\b/gi, 'Subhanawloh')
    .replace(/\bBa+rakallah\b/gi, 'Barokawloh')
    .replace(/\bAstaghfirullah\b/gi, 'Astaghfiruwloh')
    .replace(/\bJaza+kallah\b/gi, 'Jazakawloh')
    .replace(/\bAllahu\s*Akbar\b/gi, 'Awlohu Akbar')
    .replace(/\bAllahumma\b/gi, 'Awlohumma')
    .replace(/\bAllah\s+Ta'?ala\b/gi, 'Awloh Taala')
    .replace(/\bYa+\s+Allah\b/gi, 'Yaa Awloh')
    .replace(/\bAllah\b/gi, 'Awloh')
    .replace(/\bMahabesar\b/gi, 'Maha Besar')
    .replace(/\bMahasuci\b/gi, 'Maha Suci')
    // Istilah salat, doa & waktu salat
    .replace(/\bRakaat\s*1\./gi, 'Rokaat pertama,')
    .replace(/\bRakaat\s*2\./gi, 'Rokaat kedua,')
    .replace(/\bRakaat\s*3\./gi, 'Rokaat ketiga,')
    .replace(/\bRakaat\s*4\./gi, 'Rokaat keempat,')
    .replace(/\bke-2\b/gi, 'kedua')
    .replace(/\bke-3\b/gi, 'ketiga')
    .replace(/\bke-4\b/gi, 'keempat')
    .replace(/\b2\s+rakaat\b/gi, 'dua rokaat')
    .replace(/\b3\s+rakaat\b/gi, 'tiga rokaat')
    .replace(/\b4\s+rakaat\b/gi, 'empat rokaat')
    .replace(/\b1\s+rakaat\b/gi, 'satu rokaat')
    .replace(/\bShalat\b|\bSalat\b/gi, 'Solat')
    .replace(/\bShalawat\b|\bSalawat\b/gi, 'Solawat')
    .replace(/\bIbrahimiyah\b/gi, 'Ibrohimiyah')
    .replace(/\bTakbiratul\s+ihram\b/gi, 'Takbirotul ihrom')
    .replace(/\bIftitah\b/gi, 'Iftitaah')
    .replace(/\bRakaat\b/gi, 'Rokaat')
    .replace(/\bDzuhur\b/gi, 'Zuhur')
    .replace(/\bAshar\b/gi, 'Asar')
    .replace(/\bMaghrib\b/gi, 'Magrib')
    .replace(/\bRukuk\b/gi, 'Ruku')
    .replace(/\bI'?tidal\b/gi, 'Itidal')
    .replace(/\bTasyahud\b/gi, 'Tasyahhud')
    .replace(/\bAl-Fatihah\b/gi, 'Al Fatihah')
    .replace(/\bAl-Ikhlas\b/gi, 'Al Ikhlas')
    .replace(/\bAl-Kautsar\b/gi, 'Al Kausar')
    .replace(/\bAl-Falaq\b/gi, 'Al Falaq')
    .replace(/\bAn-Nas\b/gi, 'An Nas')
    // Istilah Ngaji, Iqro & Tahsin
    .replace(/\bAl-Halq\b/gi, 'Al Halq')
    .replace(/\bAl-Lisan\b/gi, 'Al Lisan')
    .replace(/\bAsy-Syafatan\b/gi, 'Asy Syafatan')
    .replace(/\bMakharijul\b/gi, 'Makhorijul')
    .replace(/\bMakhraj\b/gi, 'Makhroj')
    .replace(/\bHarakat\b/gi, 'Harokat')
    .replace(/\bKasrah\b/gi, 'Kasroh')
    .replace(/\bDhammah\b|\bDhommah\b/gi, 'Dommah')
    .replace(/\bQalqalah\b/gi, 'Qolqolah')
    .replace(/\bGhunnah\b/gi, 'Gunnah')
    .replace(/\bThabi'?i\b/gi, 'Tobii')
    .replace(/\bTawassuth\b/gi, 'Tawasut')
    .replace(/\bIsti'?la\b/gi, 'Istila')
    .replace(/\bHijaiyah\b/gi, 'Hijaiyyah')
    .replace(/\bQaf\b/gi, 'Qof')
    .replace(/\bShad\b/gi, 'Sod')
    .replace(/\bDzal\b/gi, 'Zal')
    .replace(/\bTho\b/gi, 'To')
    .replace(/\bWawu\b/gi, 'Wau')
    // Bahasa Indonesia natural & singkatan
    .replace(/\bEduGrow\b/gi, 'Edu Grou')
    .replace(/\braport\b/gi, 'rapor')
    .replace(/\bpraktek\b/gi, 'praktik')
    .replace(/\bTahap\s*1\b/gi, 'Tahap satu')
    .replace(/\bTahap\s*2\b/gi, 'Tahap dua')
    .replace(/\bTahap\s*3\b/gi, 'Tahap tiga')
    .replace(/\bTahap\s*4\b/gi, 'Tahap empat')
    .replace(/\bTahap\s*5\b/gi, 'Tahap lima')
    .replace(/\b2\s+ketukan\b/gi, 'dua ketukan')
    .replace(/\b1\s+ketukan\b/gi, 'satu ketukan')
    .replace(/\b(Yeay|Hore|Wah|Nah|Yuk|Ayo)\b(?!,)/gi, '$1,')
    .replace(/(\d+)\s*[×x]\b/gi, '$1 kali')
    .replace(/(\d+)\s*[–-]\s*(\d+)/g, '$1 sampai $2')
    .replace(/\/100\b/g, ' dari seratus')
    .replace(/\bthn\b/gi, 'tahun')
    .replace(/\bRPP\b/g, 'R P P')
    .replace(/\bXP\b/g, 'poin semangat')
    .replace(/\bAI\b/g, 'pintar')
    // Jeda baca natural
    .replace(/:\s*$/g, '.')
    .replace(/:\s+/g, ', ')
    .replace(/\s+,/g, ',')
    .replace(/,+/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
}

function lookupAudio(text: string, lang: Lang): { ref: AudioRef; isMurottal: boolean } | undefined {
  const raw = text.trim();
  const arNorm = normArKey(raw);
  const arBare = stripHarakat(raw);
  const idNorm = normKey(raw);

  // 1. ALWAYS check real Qari Murottal first for Quranic ayahs / surahs (never AI voice)
  const murottal = murottalMap.get(raw) ?? murottalMap.get(arNorm) ?? murottalMap.get(arBare);
  if (murottal) return { ref: murottal, isMurottal: true };

  // 2. Non-Quranic Arabic dhikr / doa / Iqro tiles
  if (lang === 'ar-SA') {
    const ar = arMap.get(raw) ?? arMap.get(arNorm) ?? arMap.get(arBare);
    return ar ? { ref: ar, isMurottal: false } : undefined;
  }

  // 3. Indonesian Studio Human Voices (style-specific)
  const styleMap = state.style === 'hangat' ? hangatMap : ceriaMap;
  const idRef = styleMap.get(raw) ?? styleMap.get(idNorm) ?? ceriaMap.get(raw) ?? ceriaMap.get(idNorm);
  return idRef ? { ref: idRef, isMurottal: false } : undefined;
}

function playAudioSequence(urls: string[], myToken: number, rate = 1): Promise<boolean> {
  return new Promise((resolve) => {
    const playNext = (i: number) => {
      if (myToken !== token) {
        resolve(true);
        return;
      }
      if (i >= urls.length) {
        resolve(true);
        return;
      }
      const el = new Audio(urls[i]);
      audioEl = el;
      el.playbackRate = rate;
      el.onplay = () => startAmplitudePulse(el);
      el.onended = () => {
        pushSpeechAmplitude(0);
        playNext(i + 1);
      };
      el.onerror = () => {
        pushSpeechAmplitude(0);
        resolve(false);
      };
      el.play().catch((err) => {
        // Autoplay policy blocked before user interaction: stop silently instead of falling back to robotic Web Speech
        if (err && (err.name === 'NotAllowedError' || /user didn't interact/i.test(String(err.message)))) {
          resolve(true);
        } else {
          resolve(false);
        }
      });
    };
    playNext(0);
  });
}

async function fetchLiveNeuralTts(text: string, lang: Lang, myToken: number): Promise<string | null> {
  const clean = lang === 'id-ID' ? naturalizeIndonesian(text) : normArKey(text);
  if (!clean || clean.length > 400) return null;
  const cacheKey = `${lang}|${state.style}|${clean}`;
  const cached = liveAudioCache.get(cacheKey);
  if (cached) return cached;

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3500);
    const url = `/api?action=tts&text=${encodeURIComponent(clean)}&lang=${encodeURIComponent(lang)}&style=${encodeURIComponent(state.style)}`;
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok || myToken !== token) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('audio')) return null;
    const blob = await res.blob();
    if (blob.size < 800 || myToken !== token) return null;
    const objUrl = URL.createObjectURL(blob);
    liveAudioCache.set(cacheKey, objUrl);
    return objUrl;
  } catch {
    return null;
  }
}

interface ProsodyPart {
  text: string;
  rate: number;
  pitch: number;
}

const CHEER_RE =
  /!|assalaamu|masyaa|alhamdulillah|subhanallah|hebat|pintar|yeay|hore|keren|mantap|bagus|berhasil|selamat|ayo|yuk|semangat/i;

function buildExpressiveParts(text: string, lang: Lang, opts: SpeakOpts): ProsodyPart[] {
  if (lang === 'ar-SA') {
    const parts = text.match(/[^.!?،؛]+[.!?،؛]*|.+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];
    return parts.map((p) => ({
      text: p,
      rate: opts.rate ?? 0.82,
      pitch: Math.min(1.04, opts.pitch ?? 1.0),
    }));
  }

  const clean = naturalizeIndonesian(text);
  const rawClauses = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? [clean];

  const isCeria = state.style === 'ceria';
  // Keep Web Speech pitch close to 1.0 so neural/SAPI voices NEVER get metallic vocoder artifacts
  const baseRate = opts.rate ?? (isCeria ? 1.02 : 0.94);
  const basePitch = opts.pitch ?? (isCeria ? 1.05 : 0.99);

  return rawClauses.map((clause) => {
    const isExclaim = clause.endsWith('!') || CHEER_RE.test(clause);
    const isQuestion = clause.endsWith('?');
    let rate = baseRate;
    let pitch = basePitch;

    if (isExclaim) {
      rate = opts.rate ?? (isCeria ? 1.05 : 0.96);
      pitch = opts.pitch ?? (isCeria ? 1.08 : 1.01);
    } else if (isQuestion) {
      rate = opts.rate ?? (isCeria ? 1.0 : 0.94);
      pitch = opts.pitch ?? (isCeria ? 1.07 : 1.01);
    }

    return {
      text: clause,
      rate: Math.min(1.16, Math.max(0.78, rate)),
      pitch: Math.min(1.09, Math.max(0.92, pitch)),
    };
  });
}

export function stop() {
  token++;
  synth?.cancel();
  if (audioEl) {
    audioEl.pause();
    audioEl = null;
  }
  set({ speaking: false });
}

export async function speak(text: string, opts: SpeakOpts = {}): Promise<void> {
  last = { text, opts };
  set({ hasLast: true });
  stop();
  if (state.muted || !text) return;
  const my = ++token;
  set({ speaking: true });
  const done = () => my === token && set({ speaking: false });

  const lang: Lang = opts.lang ?? 'id-ID';

  // 1) Pre-generated Studio Clips & Authentic Qari Murottal (zero robot, synchronous lookup!)
  const found = lookupAudio(text, lang);
  if (found) {
    set({ voiceLabel: shortVoiceLabel(true) });
    const list = Array.isArray(found.ref) ? found.ref : [found.ref];
    const isWarmFallback = !found.isMurottal && lang === 'id-ID' && state.style === 'hangat' && !hangatMap.has(text.trim());
    const ok = await playAudioSequence(list, my, isWarmFallback ? 0.94 : 1);
    if (ok) {
      done();
      return;
    }
  }

  // 2) Live Neural Studio TTS endpoint (/api?action=tts) for dynamic phrases
  const liveUrl = await fetchLiveNeuralTts(text, lang, my);
  if (my !== token) return;
  if (liveUrl) {
    set({ voiceLabel: shortVoiceLabel(true) });
    const ok = await playAudioSequence([liveUrl], my, 1);
    if (ok) {
      done();
      return;
    }
  }

  // 3) Smooth Web Speech Fallback (strictly pitch-capped for natural warmth)
  if (!synth) {
    done();
    return;
  }

  await ensureVoices();
  if (my !== token) return;

  let fbLang: Lang = lang;
  let say = text;
  if (fbLang === 'ar-SA' && !hasArabicVoice()) {
    fbLang = 'id-ID';
    say = opts.fallback ?? text;
  }

  const voice = pickVoice(fbLang);
  set({ voiceLabel: shortVoiceLabel(false) });
  const parts = buildExpressiveParts(say, fbLang, opts);

  return new Promise((res) => {
    const next = (i: number) => {
      if (my !== token || i >= parts.length) {
        done();
        res();
        return;
      }
      const part = parts[i];
      const u = new SpeechSynthesisUtterance(part.text);
      u.lang = fbLang;
      if (voice) u.voice = voice;
      u.rate = part.rate;
      u.pitch = part.pitch;
      u.volume = 1;
      u.onend = () => {
        if (my !== token) {
          res();
          return;
        }
        if (i + 1 < parts.length) {
          setTimeout(() => next(i + 1), 105);
        } else {
          next(i + 1);
        }
      };
      u.onerror = () => {
        done();
        res();
      };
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

export function toggleVoiceStyle() {
  const nextStyle: VoiceStyle = state.style === 'ceria' ? 'hangat' : 'ceria';
  localStorage.setItem(STYLE_KEY, nextStyle);
  const ranked = rankVoices('id-ID');
  if (ranked.length > 1 && nextStyle === 'ceria') {
    voiceChoiceIdx = (voiceChoiceIdx + 1) % Math.min(2, ranked.length);
  }
  set({ style: nextStyle, voiceLabel: shortVoiceLabel(true) });
  chime('pop');
  speak(
    nextStyle === 'ceria'
      ? 'Yeay! Mode suara ceria aktif! Ayo kita belajar dengan semangat!'
      : 'Assalamu’alaikum, mode suara hangat dan lembut siap menemani belajar.',
  );
}

export function useVoice() {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => state,
  );
}

export type ChimeKind = 'good' | 'soft' | 'pop' | 'fanfare' | 'tasbih';

/** Warm musical Kalimba/Marimba UI sound effects (no external audio assets required). */
export function chime(kind: ChimeKind = 'good') {
  if (state.muted) return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const now = ctx.currentTime;

    if (kind === 'pop') {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(520, now);
      o.frequency.exponentialRampToValueAtTime(880, now + 0.075);
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.14, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      o.connect(g).connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.12);
      setTimeout(() => ctx.close(), 260);
      return;
    }

    const sequences: Record<Exclude<ChimeKind, 'pop'>, { notes: number[]; step: number; dur: number; gain: number }> = {
      good: { notes: [523.25, 659.25, 783.99, 1046.5], step: 0.085, dur: 0.28, gain: 0.16 },
      fanfare: { notes: [523.25, 659.25, 783.99, 987.77, 1046.5], step: 0.095, dur: 0.42, gain: 0.18 },
      tasbih: { notes: [783.99, 1174.66], step: 0.07, dur: 0.24, gain: 0.13 },
      soft: { notes: [392.0, 440.0], step: 0.11, dur: 0.28, gain: 0.13 },
    };

    const seq = sequences[kind];
    seq.notes.forEach((f, i) => {
      const t = now + i * seq.step;
      [1, 2].forEach((mult, idx) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = idx === 0 ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f * mult, t);
        const peak = idx === 0 ? seq.gain : seq.gain * 0.28;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, t + seq.dur);
        o.connect(g).connect(ctx.destination);
        o.start(t);
        o.stop(t + seq.dur + 0.03);
      });
    });
    setTimeout(() => ctx.close(), 1100);
  } catch {
    /* audio context unavailable */
  }
}
