/**
 * recitationAudioService:
 * Abstraksi perekaman suara & deteksi bacaan untuk Salat Kids & Tahsin:
 * - Web Audio API AnalyserNode (live level audio & 12-band waveform)
 * - Web Speech API (SpeechRecognition / webkitSpeechRecognition, ar-SA / id-ID)
 * - MediaRecorder (audio playback lokal & payload blob untuk backend ASR/storage)
 * - Hook evaluasi ASR eksternal via API_ENDPOINTS.recitation.evaluate (tanpa hardcode key!)
 * - Deteksi izin mikrofon, noise/silence timeout, dan fallback observasi manual guru/orang tua.
 */
import { API_CONFIG, API_ENDPOINTS } from '../config/api';
import { read, uid, useStored, write } from '../lib/store';

export type RecitationFeature = 'salat_kids' | 'tahsin' | 'ngaji_kids';
export type RecitationMatchStatus = 'match' | 'partial' | 'retry' | 'manual_pass';
export type FluencyLabel = 'lancar' | 'cukup' | 'perlu_latihan';
export type RecitationEvalSource = 'web-speech' | 'external-asr' | 'manual-teacher' | 'local-recorder';

export interface RecitationTarget {
  stepKey: string;
  stepLabel: string;
  featureCode: RecitationFeature;
  arabicText: string;
  latinText: string;
  keywords?: string[];
  lang?: 'ar-SA' | 'id-ID';
}

export interface RecitationEvaluation {
  id: string;
  studentId: string;
  featureCode: RecitationFeature;
  stepKey: string;
  stepLabel: string;
  expectedArabic: string;
  expectedLatin: string;
  transcript: string;
  status: RecitationMatchStatus;
  fluency: FluencyLabel;
  score: number; // 0..100
  durationMs: number;
  source: RecitationEvalSource;
  audioUrl?: string;
  feedback: string;
  createdAt: string;
}

export interface ActiveRecitationSession {
  stop: () => Promise<{
    blob: Blob | null;
    audioUrl?: string;
    transcript: string;
    durationMs: number;
    hadSpeechSignal: boolean;
    endedReason: 'manual' | 'silence_timeout' | 'max_duration' | 'speech_end';
  }>;
  cancel: () => void;
}

export const RECITATION_LOGS_KEY = 'eg.recitation.logs.v1';

const SpeechRecCtor: any =
  typeof window !== 'undefined'
    ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    : null;

export const recitationCapabilities = {
  hasMediaDevices: typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia,
  hasMediaRecorder: typeof MediaRecorder !== 'undefined',
  hasSpeechRecognition: !!SpeechRecCtor,
  hasWebAudio:
    typeof window !== 'undefined' &&
    Boolean((window as any).AudioContext || (window as any).webkitAudioContext),
};

export function getRecitationLogs(): RecitationEvaluation[] {
  return read<RecitationEvaluation[]>(RECITATION_LOGS_KEY, []);
}

export const useRecitationLogs = () => useStored<RecitationEvaluation[]>(RECITATION_LOGS_KEY, []);

function saveRecitationLog(entry: RecitationEvaluation) {
  const next = [entry, ...getRecitationLogs()].slice(0, 120);
  write(RECITATION_LOGS_KEY, next);
  if (!API_CONFIG.useMockData) {
    void fetch(API_ENDPOINTS.recitation.logs, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...entry, audioUrl: undefined }),
    }).catch(() => {
      /* offline-safe */
    });
  }
}

/** Normalisasi huruf Arab (buang harakat/tasykil) & huruf Latin untuk pencocokan fleksibel */
function normalizeArabic(s: string): string {
  return s
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\u0621-\u064A\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeLatin(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenOverlap(spoken: string, target: string): number {
  const sTokens = spoken.split(' ').filter((w) => w.length >= 2);
  const tTokens = target.split(' ').filter((w) => w.length >= 2);
  if (!sTokens.length || !tTokens.length) return 0;

  let hits = 0;
  for (const t of tTokens) {
    const matched = sTokens.some(
      (s) => s === t || (s.length >= 3 && t.length >= 3 && (s.includes(t.slice(0, 3)) || t.includes(s.slice(0, 3)))),
    );
    if (matched) hits += 1;
  }
  return hits / tTokens.length;
}

/** Evaluasi transkrip ucapan terhadap target bacaan Arab & Latin */
export function scoreRecitationLocally(input: {
  studentId: string;
  target: RecitationTarget;
  transcript: string;
  durationMs: number;
  hadSpeechSignal: boolean;
  audioUrl?: string;
}): RecitationEvaluation {
  const cleanTranscript = input.transcript.trim();
  const normSpokenAr = normalizeArabic(cleanTranscript);
  const normTargetAr = normalizeArabic(input.target.arabicText);
  const normSpokenLat = normalizeLatin(cleanTranscript);
  const normTargetLat = normalizeLatin(
    [input.target.latinText, ...(input.target.keywords ?? [])].join(' '),
  );

  let ratio = 0;
  let source: RecitationEvalSource = 'web-speech';

  if (cleanTranscript) {
    const arRatio = normSpokenAr ? tokenOverlap(normSpokenAr, normTargetAr) : 0;
    const latRatio = normSpokenLat ? tokenOverlap(normSpokenLat, normTargetLat) : 0;
    ratio = Math.max(arRatio, latRatio);
  } else if (input.hadSpeechSignal && input.durationMs >= 1100) {
    // Suara anak jelas terekam tetapi browser tidak mengembalikan transkrip Arab
    source = 'local-recorder';
    ratio = input.durationMs >= 2200 ? 0.78 : 0.66;
  }

  let score: number;
  let status: RecitationMatchStatus;
  let fluency: FluencyLabel;
  let feedback: string;

  if (!input.hadSpeechSignal && !cleanTranscript) {
    score = 45;
    status = 'retry';
    fluency = 'perlu_latihan';
    feedback = 'Suara belum terdengar jelas di mikrofon. Coba dekatkan suara atau pilih Observasi Guru.';
  } else if (ratio >= 0.6) {
    score = Math.min(98, Math.round(84 + ratio * 14));
    status = 'match';
    fluency = 'lancar';
    feedback =
      source === 'local-recorder'
        ? 'Suaramu terdengar lantang & jelas! Putar ulang rekaman untuk menyimak makhraj bersama guru.'
        : 'MasyaAllah, bacaanmu cocok dan lancar! Lanjutkan dengan tenang.';
  } else if (ratio >= 0.28 || (input.hadSpeechSignal && input.durationMs >= 1300)) {
    score = Math.round(70 + ratio * 22);
    status = 'partial';
    fluency = 'cukup';
    feedback = 'Bagus, kamu berani melafalkan! Dengarkan contoh audio lalu ulangi perlahan agar makin fasih.';
  } else {
    score = Math.max(52, Math.round(55 + ratio * 30));
    status = 'retry';
    fluency = 'perlu_latihan';
    feedback = 'Yuk dengarkan dulu contoh bacaannya, lalu ulangi pelan-pelan dengan suara yang jelas ya.';
  }

  const record: RecitationEvaluation = {
    id: `rec-${uid()}`,
    studentId: input.studentId,
    featureCode: input.target.featureCode,
    stepKey: input.target.stepKey,
    stepLabel: input.target.stepLabel,
    expectedArabic: input.target.arabicText,
    expectedLatin: input.target.latinText,
    transcript: cleanTranscript || (input.hadSpeechSignal ? '(Audio terekam jelas)' : '(Hening / tidak terdengar)'),
    status,
    fluency,
    score,
    durationMs: input.durationMs,
    source,
    audioUrl: input.audioUrl,
    feedback,
    createdAt: new Date().toISOString(),
  };

  saveRecitationLog(record);
  return record;
}

/**
 * Evaluasi lewat backend ASR eksternal (Whisper / Google STT / Azure Speech proxy) bila tersedia,
 * otomatis fallback ke evaluasi lokal bila offline / endpoint belum di-wire.
 */
export async function evaluateRecitationAudio(input: {
  studentId: string;
  target: RecitationTarget;
  blob: Blob | null;
  transcript: string;
  durationMs: number;
  hadSpeechSignal: boolean;
  audioUrl?: string;
}): Promise<RecitationEvaluation> {
  if (!API_CONFIG.useMockData && API_CONFIG.asrEvaluateUrl && input.blob) {
    try {
      const form = new FormData();
      form.append('audio', input.blob, `recitation-${input.target.stepKey}.webm`);
      form.append('expectedArabic', input.target.arabicText);
      form.append('expectedLatin', input.target.latinText);
      form.append('featureCode', input.target.featureCode);
      form.append('studentId', input.studentId);

      const res = await fetch(API_ENDPOINTS.recitation.evaluate, {
        method: 'POST',
        body: form,
      });
      if (res.ok) {
        const data = (await res.json()) as Partial<RecitationEvaluation>;
        if (typeof data.score === 'number') {
          const entry: RecitationEvaluation = {
            id: `rec-${uid()}`,
            studentId: input.studentId,
            featureCode: input.target.featureCode,
            stepKey: input.target.stepKey,
            stepLabel: input.target.stepLabel,
            expectedArabic: input.target.arabicText,
            expectedLatin: input.target.latinText,
            transcript: data.transcript || input.transcript || '(Diproses ASR)',
            status: data.status || (data.score >= 82 ? 'match' : data.score >= 68 ? 'partial' : 'retry'),
            fluency: data.fluency || (data.score >= 82 ? 'lancar' : data.score >= 68 ? 'cukup' : 'perlu_latihan'),
            score: Math.round(data.score),
            durationMs: input.durationMs,
            source: 'external-asr',
            audioUrl: input.audioUrl,
            feedback: data.feedback || 'Hasil evaluasi ASR berhasil diterima.',
            createdAt: new Date().toISOString(),
          };
          saveRecitationLog(entry);
          return entry;
        }
      }
    } catch {
      /* jatuh ke evaluator lokal secara mulus */
    }
  }

  return scoreRecitationLocally(input);
}

/** Fallback manual/observasi guru atau orang tua bila mikrofon tidak tersedia atau ruang bising */
export function recordManualRecitation(input: {
  studentId: string;
  target: RecitationTarget;
  fluency: FluencyLabel;
  note?: string;
}): RecitationEvaluation {
  const scoreMap: Record<FluencyLabel, number> = {
    lancar: 92,
    cukup: 78,
    perlu_latihan: 64,
  };
  const fbMap: Record<FluencyLabel, string> = {
    lancar: 'Dinilai lancar melalui observasi langsung pendamping/guru.',
    cukup: 'Bacaan cukup baik, terus ulangi agar makin lancar.',
    perlu_latihan: 'Dicatat perlu bimbingan lanjutan pada lafaz & makhraj.',
  };

  const entry: RecitationEvaluation = {
    id: `rec-${uid()}`,
    studentId: input.studentId,
    featureCode: input.target.featureCode,
    stepKey: input.target.stepKey,
    stepLabel: input.target.stepLabel,
    expectedArabic: input.target.arabicText,
    expectedLatin: input.target.latinText,
    transcript: input.note?.trim() || 'Penilaian observasi langsung guru/orang tua',
    status: input.fluency === 'perlu_latihan' ? 'retry' : 'manual_pass',
    fluency: input.fluency,
    score: scoreMap[input.fluency],
    durationMs: 0,
    source: 'manual-teacher',
    feedback: fbMap[input.fluency],
    createdAt: new Date().toISOString(),
  };

  saveRecitationLog(entry);
  return entry;
}

/** Mulai sesi rekaman live dengan meter level audio, waveform 12-bar, speech recognition, & silence timeout */
export async function startRecitationCapture(options: {
  lang?: 'ar-SA' | 'id-ID';
  silenceTimeoutMs?: number;
  maxDurationMs?: number;
  onAudioLevel?: (level01: number, bars: number[]) => void;
  onInterimTranscript?: (text: string) => void;
  onAutoStop?: (reason: 'silence_timeout' | 'max_duration') => void;
}): Promise<ActiveRecitationSession> {
  if (!recitationCapabilities.hasMediaDevices) {
    throw new Error('mic_unsupported');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });

  const startedAt = Date.now();
  const silenceTimeoutMs = options.silenceTimeoutMs ?? API_CONFIG.recitationSilenceTimeoutMs;
  const maxDurationMs = options.maxDurationMs ?? API_CONFIG.recitationMaxDurationMs;

  let audioCtx: AudioContext | null = null;
  let rafId = 0;
  let lastVoiceAt = startedAt;
  let hadSpeechSignal = false;
  let transcript = '';
  let finished = false;
  let endedReason: 'manual' | 'silence_timeout' | 'max_duration' | 'speech_end' = 'manual';

  // MediaRecorder (opsional, untuk playback lokal & upload ASR)
  const chunks: Blob[] = [];
  let mediaRec: MediaRecorder | null = null;
  if (recitationCapabilities.hasMediaRecorder) {
    try {
      mediaRec = new MediaRecorder(stream);
      mediaRec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      mediaRec.start(250);
    } catch {
      mediaRec = null;
    }
  }

  // Web Speech API (opsional, tidak memblokir rekaman jika browser tidak mendukung)
  let speechRec: any = null;
  if (SpeechRecCtor) {
    try {
      speechRec = new SpeechRecCtor();
      speechRec.lang = options.lang || 'ar-SA';
      speechRec.continuous = true;
      speechRec.interimResults = true;
      speechRec.maxAlternatives = 3;
      speechRec.onresult = (e: any) => {
        let full = '';
        for (let i = 0; i < e.results.length; i += 1) {
          full += `${e.results[i][0]?.transcript ?? ''} `;
        }
        transcript = full.trim();
        if (transcript) {
          hadSpeechSignal = true;
          lastVoiceAt = Date.now();
          options.onInterimTranscript?.(transcript);
        }
      };
      speechRec.onerror = () => {
        /* biarkan MediaRecorder & AnalyserNode tetap jalan tanpa crash */
      };
      speechRec.start();
    } catch {
      speechRec = null;
    }
  }

  // Web Audio AnalyserNode untuk waveform & deteksi hening (silence timeout)
  if (recitationCapabilities.hasWebAudio) {
    try {
      const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
      audioCtx = new Ctx();
      const source = audioCtx!.createMediaStreamSource(stream);
      const analyser = audioCtx!.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      const timeData = new Uint8Array(analyser.fftSize);
      const freqData = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        if (finished) return;
        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);

        let sumSq = 0;
        for (let i = 0; i < timeData.length; i += 1) {
          const norm = (timeData[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / timeData.length);
        const level = Math.min(1, rms * 3.8);

        if (level > 0.085) {
          hadSpeechSignal = true;
          lastVoiceAt = Date.now();
        }

        const bars: number[] = [];
        for (let i = 0; i < 12; i += 1) {
          const bin = freqData[Math.min(freqData.length - 1, i + 1)] ?? 0;
          bars.push(Math.max(0.12, Math.min(1, bin / 185)));
        }
        options.onAudioLevel?.(level, bars);

        const nowMs = Date.now();
        if (nowMs - startedAt >= maxDurationMs) {
          endedReason = 'max_duration';
          options.onAutoStop?.('max_duration');
          return;
        }
        // Silence timeout setelah anak sempat mulai berbicara atau hening terlalu lama
        const silentFor = nowMs - lastVoiceAt;
        if (silentFor >= silenceTimeoutMs && nowMs - startedAt >= 2600) {
          endedReason = 'silence_timeout';
          options.onAutoStop?.('silence_timeout');
          return;
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    } catch {
      /* fallback tanpa visualizer */
    }
  }

  const cleanup = () => {
    finished = true;
    if (rafId) cancelAnimationFrame(rafId);
    try {
      speechRec?.stop();
    } catch {
      /* ignore */
    }
    try {
      audioCtx?.close();
    } catch {
      /* ignore */
    }
    stream.getTracks().forEach((t) => t.stop());
  };

  return {
    stop: () =>
      new Promise((resolve) => {
        if (finished && !mediaRec) {
          resolve({
            blob: null,
            transcript,
            durationMs: Date.now() - startedAt,
            hadSpeechSignal,
            endedReason,
          });
          return;
        }
        const durationMs = Math.max(300, Date.now() - startedAt);
        if (mediaRec && mediaRec.state !== 'inactive') {
          mediaRec.onstop = () => {
            cleanup();
            const blob = chunks.length ? new Blob(chunks, { type: mediaRec?.mimeType || 'audio/webm' }) : null;
            const audioUrl = blob ? URL.createObjectURL(blob) : undefined;
            resolve({ blob, audioUrl, transcript, durationMs, hadSpeechSignal, endedReason });
          };
          try {
            mediaRec.stop();
          } catch {
            cleanup();
            resolve({ blob: null, transcript, durationMs, hadSpeechSignal, endedReason });
          }
        } else {
          cleanup();
          resolve({ blob: null, transcript, durationMs, hadSpeechSignal, endedReason });
        }
      }),
    cancel: () => {
      try {
        if (mediaRec && mediaRec.state !== 'inactive') mediaRec.stop();
      } catch {
        /* ignore */
      }
      cleanup();
    },
  };
}
