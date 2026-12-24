/**
 * RecitationMicPanel:
 * Komponen Mic / Perekam Bacaan untuk Salat Kids & Tahsin:
 * - Mendukung Push-to-Talk (Tekan & Tahan) maupun Toggle Rekam (Klik Mulai/Stop)
 * - Indikator level audio / 12-bar waveform real-time + timer durasi
 * - Penanganan izin mikrofon, noise/silence timeout, tombol Ulang & Lewati (Skip)
 * - Fallback Observasi Manual Guru/Orang Tua bila mic tidak tersedia / kelas bising
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import {
  evaluateRecitationAudio,
  recitationCapabilities,
  recordManualRecitation,
  startRecitationCapture,
  type ActiveRecitationSession,
  type FluencyLabel,
  type RecitationEvaluation,
  type RecitationTarget,
} from '../services/recitationAudioService';
import { chime, stop as stopTts } from '../lib/voice';

interface RecitationMicPanelProps {
  studentId: string;
  target: RecitationTarget;
  existingEval?: RecitationEvaluation | null;
  compact?: boolean;
  onEvaluated: (result: RecitationEvaluation) => void;
  onSkip?: () => void;
}

const IDLE_BARS = [0.16, 0.22, 0.18, 0.26, 0.2, 0.3, 0.24, 0.18, 0.26, 0.2, 0.16, 0.14];

const STATUS_META: Record<RecitationEvaluation['status'], { label: string; cls: string }> = {
  match: { label: '⭐ Bacaan Sesuai', cls: 'is-pass' },
  manual_pass: { label: '✓ Observasi Guru', cls: 'is-pass' },
  partial: { label: '✨ Hampir Tepat', cls: 'is-warn' },
  retry: { label: '🔁 Yuk Ulangi', cls: 'is-retry' },
};

const FLUENCY_LABEL: Record<FluencyLabel, string> = {
  lancar: 'Lancar',
  cukup: 'Cukup Lancar',
  perlu_latihan: 'Perlu Latihan',
};

export function RecitationMicPanel({
  studentId,
  target,
  existingEval = null,
  compact = false,
  onEvaluated,
  onSkip,
}: RecitationMicPanelProps) {
  const sessionRef = useRef<ActiveRecitationSession | null>(null);
  const timerRef = useRef<number | null>(null);

  const [inputMode, setInputMode] = useState<'toggle' | 'ptt'>('toggle');
  const [recording, setRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [level, setLevel] = useState(0);
  const [bars, setBars] = useState<number[]>(IDLE_BARS);
  const [interimText, setInterimText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showManual, setShowManual] = useState(!recitationCapabilities.hasMediaDevices);
  const [result, setResult] = useState<RecitationEvaluation | null>(existingEval);

  // Sinkronkan saat berpindah langkah bacaan
  useEffect(() => {
    sessionRef.current?.cancel();
    sessionRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
    setRecording(false);
    setAnalyzing(false);
    setElapsedMs(0);
    setLevel(0);
    setBars(IDLE_BARS);
    setInterimText('');
    setErrorMsg('');
    setResult(existingEval);
  }, [target.stepKey, existingEval]);

  useEffect(() => {
    return () => {
      sessionRef.current?.cancel();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const finalizeRecording = useCallback(
    async (autoNotice?: string) => {
      const active = sessionRef.current;
      if (!active) return;
      sessionRef.current = null;
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setRecording(false);
      setAnalyzing(true);
      setBars(IDLE_BARS);
      setLevel(0);

      try {
        const captured = await active.stop();
        const evaluated = await evaluateRecitationAudio({
          studentId,
          target,
          blob: captured.blob,
          transcript: captured.transcript,
          durationMs: captured.durationMs,
          hadSpeechSignal: captured.hadSpeechSignal,
          audioUrl: captured.audioUrl,
        });

        if (autoNotice) {
          setErrorMsg(autoNotice);
        } else if (captured.endedReason === 'silence_timeout' && !captured.hadSpeechSignal) {
          setErrorMsg('Mikrofon berhenti otomatis karena hening. Coba ulangi lebih dekat atau pakai Observasi Guru.');
        }

        setResult(evaluated);
        chime(evaluated.status === 'match' ? 'good' : 'soft');
        onEvaluated(evaluated);
      } catch {
        setErrorMsg('Gagal memproses rekaman. Kamu bisa mencoba ulang atau memakai Observasi Guru.');
      } finally {
        setAnalyzing(false);
      }
    },
    [studentId, target, onEvaluated],
  );

  const beginRecording = async () => {
    if (recording || analyzing) return;
    setErrorMsg('');
    setInterimText('');
    stopTts();

    try {
      const started = Date.now();
      const session = await startRecitationCapture({
        lang: target.lang ?? 'ar-SA',
        onAudioLevel: (lv, nextBars) => {
          setLevel(lv);
          setBars(nextBars);
        },
        onInterimTranscript: (txt) => setInterimText(txt),
        onAutoStop: (reason) => {
          const msg =
            reason === 'max_duration'
              ? 'Durasi rekam maksimal tercapai — bacaan langsung dinilai!'
              : undefined;
          void finalizeRecording(msg);
        },
      });
      sessionRef.current = session;
      setRecording(true);
      setElapsedMs(0);
      timerRef.current = window.setInterval(() => {
        setElapsedMs(Date.now() - started);
      }, 150);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'mic_unsupported') {
        setErrorMsg('Perangkat/browser ini belum mendukung perekam mikrofon. Gunakan mode Observasi Guru di bawah.');
      } else {
        setErrorMsg('Izin mikrofon belum aktif. Izinkan mikrofon di browser atau pakai mode Observasi Guru.');
      }
      setShowManual(true);
    }
  };

  const handleManualPick = (fluency: FluencyLabel) => {
    const res = recordManualRecitation({ studentId, target, fluency });
    setResult(res);
    setErrorMsg('');
    chime(fluency === 'perlu_latihan' ? 'soft' : 'good');
    onEvaluated(res);
  };

  const fmtTimer = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className={`recite-mic-panel ${compact ? 'is-compact' : ''} ${recording ? 'is-live' : ''}`}>
      <div className="rmp-head">
        <div className="rmp-title">
          <span className="rmp-icon">
            <Icon name="mic" size={17} />
          </span>
          <div>
            <strong>Deteksi Bacaan Mic · {target.stepLabel}</strong>
            <small>
              {recording
                ? 'Sedang menyimak bacaanmu…'
                : inputMode === 'ptt'
                  ? 'Tekan & tahan tombol mic saat membaca'
                  : 'Klik tombol mic untuk mulai & berhenti merekam'}
            </small>
          </div>
        </div>

        <div className="rmp-mode-switch" role="group" aria-label="Mode tombol mikrofon">
          <button
            type="button"
            className={inputMode === 'toggle' ? 'is-on' : ''}
            onClick={() => setInputMode('toggle')}
            disabled={recording}
          >
            Klik Rekam
          </button>
          <button
            type="button"
            className={inputMode === 'ptt' ? 'is-on' : ''}
            onClick={() => setInputMode('ptt')}
            disabled={recording}
          >
            Tekan & Tahan
          </button>
        </div>
      </div>

      {/* Live Waveform + Timer + Main Controls */}
      <div className="rmp-controls-row">
        {inputMode === 'toggle' ? (
          <button
            type="button"
            className={`btn ${recording ? 'btn-berry' : 'btn-grape'} rmp-main-btn`}
            disabled={analyzing}
            onClick={() => (recording ? void finalizeRecording() : void beginRecording())}
          >
            <Icon name={recording ? 'stop' : 'mic'} size={18} />
            <span>{analyzing ? 'Menilai…' : recording ? 'Selesai & Nilai' : result ? 'Rekam Ulang' : 'Mulai Baca (Mic)'}</span>
          </button>
        ) : (
          <button
            type="button"
            className={`btn ${recording ? 'btn-berry' : 'btn-grape'} rmp-main-btn`}
            disabled={analyzing}
            onPointerDown={() => void beginRecording()}
            onPointerUp={() => recording && void finalizeRecording()}
            onPointerLeave={() => recording && void finalizeRecording()}
          >
            <Icon name="mic" size={18} />
            <span>{analyzing ? 'Menilai…' : recording ? 'Lepas untuk Selesai' : 'Tahan & Baca'}</span>
          </button>
        )}

        <div className="rmp-meter-box" aria-label="Indikator level suara">
          <div className="rmp-waveform">
            {bars.map((h, i) => (
              <span
                key={i}
                className={`rmp-bar ${recording ? 'is-active' : ''}`}
                style={{ height: `${Math.round(h * 100)}%` }}
              />
            ))}
          </div>
          <div className="rmp-timer-row">
            <span className={`rmp-dot ${recording ? 'is-live' : ''}`} />
            <b>{fmtTimer(elapsedMs)}</b>
            <small>{recording ? `Level ${Math.round(level * 100)}%` : 'Siap'}</small>
          </div>
        </div>

        <div className="rmp-secondary-actions">
          {result && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setResult(null);
                setInterimText('');
                setErrorMsg('');
              }}
              title="Ulangi evaluasi bacaan"
            >
              <Icon name="replay" size={15} /> Ulang
            </button>
          )}
          <button
            type="button"
            className={`btn btn-ghost btn-sm ${showManual ? 'is-active-soft' : ''}`}
            onClick={() => setShowManual((m) => !m)}
            title="Mode penilaian manual oleh guru atau orang tua"
          >
            👩‍🏫 Observasi
          </button>
          {onSkip && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={onSkip} title="Lewati langkah mic ini">
              <Icon name="skip" size={15} /> Lewati
            </button>
          )}
        </div>
      </div>

      {interimText && recording && (
        <div className="rmp-interim">
          <small>Terdengar:</small> <span>{interimText}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rmp-alert" role="alert">
          <span>⚠️ {errorMsg}</span>
        </div>
      )}

      {/* Fallback Manual / Observasi Guru */}
      {showManual && (
        <div className="rmp-manual-box">
          <div className="rmp-manual-copy">
            <strong>Penilaian Manual / Observasi Guru & Orang Tua</strong>
            <small>Gunakan bila izin mikrofon tidak aktif atau ruangan sedang ramai:</small>
          </div>
          <div className="rmp-manual-btns">
            <button type="button" className="btn btn-leaf btn-sm" onClick={() => handleManualPick('lancar')}>
              ⭐ Lancar (92)
            </button>
            <button type="button" className="btn btn-sun btn-sm" onClick={() => handleManualPick('cukup')}>
              👍 Cukup (78)
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleManualPick('perlu_latihan')}>
              🔁 Latihan Lagi (64)
            </button>
          </div>
        </div>
      )}

      {/* Structured Evaluation Result */}
      {result && (
        <div className={`rmp-result ${STATUS_META[result.status].cls}`} role="status">
          <div className="rmp-result-top">
            <div className="rmp-result-badges">
              <span className="rmp-status-pill">{STATUS_META[result.status].label}</span>
              <span className="rmp-fluency-pill">Kelancaran: {FLUENCY_LABEL[result.fluency]}</span>
            </div>
            <strong className="rmp-score-chip">Nilai Bacaan: {result.score}/100</strong>
          </div>
          <p className="rmp-feedback">{result.feedback}</p>
          <div className="rmp-result-meta">
            <span>Transkrip: <em>{result.transcript}</em></span>
            {result.audioUrl && <audio controls src={result.audioUrl} className="rmp-audio-player" />}
          </div>
        </div>
      )}
    </div>
  );
}
