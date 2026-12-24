/**
 * PoseStudio:
 * Studio Praktek Kamera AI & Upload Foto untuk Salat Kids dengan:
 * - Parameter kamera AI terpusat & dapat di-tune (confidenceThreshold, visibilityThreshold,
 *   smoothingWindow, angleToleranceDeg, holdDurationMs, fpsCap) via `motionScoringService`
 * - Kalibrasi pencahayaan & jarak tubuh secara real-time
 * - Frame-drop auto-throttle agar animasi halaman tidak pernah freeze di perangkat lemah
 * - Graceful fallback (izin kamera ditolak -> pindah ke Kirim Foto atau Penilaian Manual)
 */
import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { POSE_LABEL, type Pose } from '../data/shalat';
import {
  analyzePhotoElementTuned,
  analyzeVideoFrameTuned,
  captureThumbnail,
  drawPoseOverlay,
} from '../lib/pose';
import {
  applyAiCameraPreset,
  ConfidenceSmoother,
  saveAiCameraConfig,
  useAiCameraConfig,
  type CameraPresetId,
  type MotionStepScore,
  type TunedPoseEvaluation,
} from '../services/motionScoringService';
import type { PoseSnapshot } from '../lib/store';
import { chime, speak } from '../lib/voice';

export type PracticeMode = 'guide' | 'camera' | 'upload';

interface Props {
  pose: Pose;
  stepKey: string;
  stepName: string;
  mode: PracticeMode;
  onModeChange?: (mode: PracticeMode) => void;
  onVerified: (snap: PoseSnapshot, evaluation: TunedPoseEvaluation) => void;
  onStepScored?: (score: MotionStepScore) => void;
}

const LIGHT_LABEL: Record<string, string> = {
  ideal: '☀️ Cahaya Pas',
  terlalu_gelap: '🌑 Agak Gelap',
  terlalu_terang: '🔆 Terlalu Silau',
};

const DIST_LABEL: Record<string, string> = {
  ideal: '📏 Jarak Pas',
  terlalu_dekat: '↔️ Mundur Sedikit',
  terlalu_jauh: '↔️ Maju Sedikit',
  tidak_terdeteksi: '👤 Masuk Bingkai',
};

export function PoseStudio({
  pose,
  stepKey,
  stepName,
  mode,
  onModeChange,
  onVerified,
  onStepScored,
}: Props) {
  const config = useAiCameraConfig();
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const photoCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const smootherRef = useRef<ConfidenceSmoother>(new ConfidenceSmoother(config.smoothingWindow));
  const holdStartRef = useRef<number | null>(null);
  const attemptsRef = useRef<number>(0);
  const bestScoreRef = useRef<number>(0);

  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [camReady, setCamReady] = useState(false);
  const [camErr, setCamErr] = useState('');
  const [check, setCheck] = useState<TunedPoseEvaluation | null>(null);
  const [holdPct, setHoldPct] = useState(0);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showTuning, setShowTuning] = useState(false);
  const [throttledNotice, setThrottledNotice] = useState(false);
  const verifiedStepRef = useRef('');

  const mirrored = facing === 'user';

  useEffect(() => {
    smootherRef.current.setWindow(config.smoothingWindow);
  }, [config.smoothingWindow]);

  // Reset per-step hold state when pose/stepKey changes
  useEffect(() => {
    setHoldPct(0);
    setCheck(null);
    setPhotoUrl(null);
    setThrottledNotice(false);
    verifiedStepRef.current = '';
    holdStartRef.current = null;
    attemptsRef.current = 0;
    bestScoreRef.current = 0;
    smootherRef.current.reset();
  }, [pose, stepKey, stepName, mode]);

  // Start / stop live camera stream with graceful permission fallback
  useEffect(() => {
    if (mode !== 'camera') {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCamReady(false);
      return;
    }

    let active = true;
    setCamErr('');
    setCamReady(false);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCamErr('Browser ini belum mendukung Kamera Live. Kamu bisa memakai Kirim Foto atau Observasi Manual.');
      return;
    }

    (async () => {
      try {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });
        if (!active) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          await videoRef.current.play();
          setCamReady(true);
        }
      } catch {
        if (active) {
          setCamErr('Izin kamera belum diberikan atau perangkat tidak memiliki kamera. Beralih ke Kirim Foto atau Penilaian Manual yuk!');
        }
      }
    })();

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [mode, facing]);

  // Adaptive non-blocking live inference loop respecting fpsCap + frame-drop throttle
  useEffect(() => {
    if (mode !== 'camera' || !camReady) return;
    let alive = true;
    let timeoutId = 0;
    let slowFrames = 0;
    let effectiveFps = config.fpsCap;

    const tick = async () => {
      if (!alive) return;
      const vid = videoRef.current;
      const cv = overlayRef.current;
      const t0 = performance.now();

      if (vid && vid.readyState >= 2) {
        const res = await analyzeVideoFrameTuned(vid, pose, config, mirrored, smootherRef.current);
        if (!alive) return;
        setCheck(res);
        bestScoreRef.current = Math.max(bestScoreRef.current, res.score);

        if (cv) {
          cv.width = vid.clientWidth || 360;
          cv.height = vid.clientHeight || 270;
          drawPoseOverlay(cv, res.landmarks, res.matched, mirrored);
        }

        if (res.matched) {
          const nowMs = performance.now();
          if (holdStartRef.current === null) holdStartRef.current = nowMs;
          const elapsed = nowMs - holdStartRef.current;
          const pct = Math.min(100, Math.round((elapsed / Math.max(300, config.holdDurationMs)) * 100));
          setHoldPct(pct);

          if (elapsed >= config.holdDurationMs && verifiedStepRef.current !== stepKey) {
            verifiedStepRef.current = stepKey;
            attemptsRef.current += 1;
            const img = captureThumbnail(vid, mirrored);
            chime('good');
            speak(res.feedback);
            onVerified({ label: stepName, img, confidence: res.smoothedConfidence }, res);
            onStepScored?.({
              stepKey,
              stepName,
              pose,
              score: res.smoothedConfidence,
              status: 'pass',
              attempts: attemptsRef.current,
              bestConfidence: Math.max(bestScoreRef.current, res.smoothedConfidence),
              feedback: res.feedback,
              mode: 'camera',
              updatedAt: new Date().toISOString(),
            });
          }
        } else {
          holdStartRef.current = null;
          setHoldPct((p) => Math.max(0, p - 18));
        }

        // Frame-drop guard: jika 1 frame memakan >220ms berturut-turut, turunkan FPS otomatis
        const elapsedInfer = performance.now() - t0;
        if (elapsedInfer > 220) {
          slowFrames += 1;
          if (slowFrames >= 3 && effectiveFps > 2) {
            effectiveFps = 2;
            setThrottledNotice(true);
          }
        } else {
          slowFrames = 0;
        }
      }

      const targetInterval = Math.max(85, Math.round(1000 / Math.max(2, effectiveFps)));
      const delay = Math.max(60, targetInterval - (performance.now() - t0));
      timeoutId = window.setTimeout(tick, delay);
    };

    timeoutId = window.setTimeout(tick, 180);
    return () => {
      alive = false;
      clearTimeout(timeoutId);
    };
  }, [mode, camReady, pose, stepKey, stepName, mirrored, config, onVerified, onStepScored]);

  const manualSnapCamera = async () => {
    const vid = videoRef.current;
    if (!vid || !camReady) return;
    setBusy(true);
    attemptsRef.current += 1;
    const res = await analyzeVideoFrameTuned(vid, pose, config, mirrored, smootherRef.current);
    setCheck(res);
    const img = captureThumbnail(vid, mirrored);
    verifiedStepRef.current = stepKey;
    setHoldPct(res.matched ? 100 : 65);
    chime(res.matched ? 'good' : 'soft');
    speak(res.feedback);
    onVerified({ label: stepName, img, confidence: res.smoothedConfidence }, res);
    onStepScored?.({
      stepKey,
      stepName,
      pose,
      score: res.smoothedConfidence,
      status: res.status,
      attempts: attemptsRef.current,
      bestConfidence: Math.max(bestScoreRef.current, res.smoothedConfidence),
      feedback: res.feedback,
      mode: 'camera',
      updatedAt: new Date().toISOString(),
    });
    setBusy(false);
  };

  const markManualObservation = () => {
    attemptsRef.current += 1;
    verifiedStepRef.current = stepKey;
    const manualEval: TunedPoseEvaluation = {
      matched: true,
      status: 'pass',
      rawConfidence: 88,
      smoothedConfidence: 88,
      score: 88,
      feedback: `Gerakan ${POSE_LABEL[pose]} diverifikasi melalui observasi langsung guru/orang tua.`,
      tips: 'Tetap jaga tuma’ninah dan ketenangan pada setiap pergantian gerakan.',
      calibration: {
        lighting: 'ideal',
        brightness: 120,
        distance: 'ideal',
        torsoRatio: 0.3,
        ready: true,
        hint: 'Mode observasi langsung aktif.',
      },
      engine: 'manual',
    };
    setCheck(manualEval);
    setHoldPct(100);
    chime('good');
    onStepScored?.({
      stepKey,
      stepName,
      pose,
      score: 88,
      status: 'pass',
      attempts: attemptsRef.current,
      bestConfidence: 88,
      feedback: manualEval.feedback,
      mode: 'manual',
      updatedAt: new Date().toISOString(),
    });
  };

  const onUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    setBusy(true);

    const imgEl = new Image();
    imgEl.onload = async () => {
      attemptsRef.current += 1;
      const res = await analyzePhotoElementTuned(imgEl, pose, config);
      setCheck(res);
      const cv = photoCanvasRef.current;
      if (cv) {
        cv.width = 360;
        cv.height = 270;
        const ctx = cv.getContext('2d');
        if (ctx) {
          const scale = Math.max(cv.width / imgEl.naturalWidth, cv.height / imgEl.naturalHeight);
          const dw = imgEl.naturalWidth * scale;
          const dh = imgEl.naturalHeight * scale;
          ctx.clearRect(0, 0, cv.width, cv.height);
          ctx.drawImage(imgEl, (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh);
        }
        if (res.landmarks?.length && ctx) {
          const temp = document.createElement('canvas');
          temp.width = cv.width;
          temp.height = cv.height;
          drawPoseOverlay(temp, res.landmarks, res.matched, false);
          ctx.drawImage(temp, 0, 0);
        }
      }
      const thumb = captureThumbnail(imgEl, false);
      chime(res.matched ? 'good' : 'soft');
      speak(res.feedback);
      onVerified({ label: stepName, img: thumb, confidence: res.smoothedConfidence }, res);
      onStepScored?.({
        stepKey,
        stepName,
        pose,
        score: res.smoothedConfidence,
        status: res.status,
        attempts: attemptsRef.current,
        bestConfidence: Math.max(bestScoreRef.current, res.smoothedConfidence),
        feedback: res.feedback,
        mode: 'upload',
        updatedAt: new Date().toISOString(),
      });
      setBusy(false);
    };
    imgEl.src = url;
  };

  if (mode === 'guide') return null;

  return (
    <div className="pose-studio">
      {/* Compact AI Parameter & Calibration Toolbar */}
      <div className="ai-tune-strip">
        <div className="ai-calib-pills">
          <span className={`calib-pill ${check?.calibration.lighting === 'ideal' ? 'is-ok' : ''}`}>
            {LIGHT_LABEL[check?.calibration.lighting ?? 'ideal']}
          </span>
          <span className={`calib-pill ${check?.calibration.distance === 'ideal' ? 'is-ok' : ''}`}>
            {DIST_LABEL[check?.calibration.distance ?? 'tidak_terdeteksi']}
          </span>
          {throttledNotice && <span className="calib-pill is-warn">⚡ Mode Ringan (2 FPS)</span>}
        </div>
        <button
          type="button"
          className={`ai-tune-toggle ${showTuning ? 'is-on' : ''}`}
          onClick={() => setShowTuning((s) => !s)}
          aria-expanded={showTuning}
        >
          <Icon name="sliders" size={14} /> Parameter AI
        </button>
      </div>

      {showTuning && (
        <div className="ai-tune-drawer">
          <div className="ai-preset-row">
            {(['hemat', 'seimbang', 'presisi'] as CameraPresetId[]).map((pid) => (
              <button
                key={pid}
                type="button"
                className={`ai-preset-btn ${config.preset === pid ? 'is-on' : ''}`}
                onClick={() => applyAiCameraPreset(pid)}
              >
                {pid === 'hemat' ? '🔋 Hemat' : pid === 'seimbang' ? '⚖️ Seimbang' : '🎯 Presisi'}
              </button>
            ))}
          </div>
          <div className="ai-slider-grid">
            <label>
              <span>Ambang Skor ({Math.round(config.confidenceThreshold * 100)}%)</span>
              <input
                type="range"
                min={50}
                max={92}
                step={2}
                value={Math.round(config.confidenceThreshold * 100)}
                onChange={(e) => saveAiCameraConfig({ confidenceThreshold: Number(e.target.value) / 100 })}
              />
            </label>
            <label>
              <span>Visibilitas Sendi ({Math.round(config.visibilityThreshold * 100)}%)</span>
              <input
                type="range"
                min={20}
                max={70}
                step={2}
                value={Math.round(config.visibilityThreshold * 100)}
                onChange={(e) => saveAiCameraConfig({ visibilityThreshold: Number(e.target.value) / 100 })}
              />
            </label>
            <label>
              <span>Smoothing ({config.smoothingWindow} frame)</span>
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={config.smoothingWindow}
                onChange={(e) => saveAiCameraConfig({ smoothingWindow: Number(e.target.value) })}
              />
            </label>
            <label>
              <span>Toleransi Sudut ({config.angleToleranceDeg}°)</span>
              <input
                type="range"
                min={8}
                max={32}
                step={2}
                value={config.angleToleranceDeg}
                onChange={(e) => saveAiCameraConfig({ angleToleranceDeg: Number(e.target.value) })}
              />
            </label>
            <label>
              <span>Durasi Tahan ({(config.holdDurationMs / 1000).toFixed(1)} dtk)</span>
              <input
                type="range"
                min={500}
                max={2200}
                step={100}
                value={config.holdDurationMs}
                onChange={(e) => saveAiCameraConfig({ holdDurationMs: Number(e.target.value) })}
              />
            </label>
            <label>
              <span>Batas FPS ({config.fpsCap} fps)</span>
              <input
                type="range"
                min={2}
                max={10}
                step={1}
                value={config.fpsCap}
                onChange={(e) => saveAiCameraConfig({ fpsCap: Number(e.target.value) })}
              />
            </label>
          </div>
        </div>
      )}

      {mode === 'camera' && (
        <div className="cam-box">
          <div className="cam-viewport">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`cam-video ${mirrored ? 'is-mirror' : ''}`}
            />
            <canvas ref={overlayRef} className="cam-overlay" />

            <div className="cam-hud-top">
              <span className={`pose-badge ${check?.matched ? 'is-ok' : ''}`}>
                {check?.matched ? '⭐ Gerakan Sesuai!' : `Target: ${POSE_LABEL[pose]}`}
              </span>
              <button
                type="button"
                className="cam-flip-btn"
                onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}
                title="Putar kamera depan/belakang"
                aria-label="Ganti kamera depan atau belakang"
              >
                <Icon name="flip" size={18} />
              </button>
            </div>

            {camReady && (
              <div className="cam-meter" aria-label="Progres tahan gerakan">
                <div className="cam-meter-fill" style={{ width: `${holdPct}%` }} />
              </div>
            )}

            {!camReady && !camErr && <div className="cam-placeholder">Menyalakan kamera praktek…</div>}
            {camErr && (
              <div className="cam-placeholder is-err">
                <p>{camErr}</p>
                <div className="cam-fallback-btns">
                  {onModeChange && (
                    <button type="button" className="btn btn-sun btn-sm" onClick={() => onModeChange('upload')}>
                      <Icon name="photo" size={15} /> Pakai Kirim Foto
                    </button>
                  )}
                  <button type="button" className="btn btn-leaf btn-sm" onClick={markManualObservation}>
                    <Icon name="check" size={15} /> Verifikasi Guru
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="cam-actions">
            <button
              type="button"
              className="btn btn-sun"
              disabled={!camReady || busy}
              onClick={manualSnapCamera}
            >
              <Icon name="camera" size={18} /> Potret & Nilai
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={markManualObservation}
              title="Tandai lulus melalui pengamatan guru/orang tua"
            >
              👩‍🏫 Nilai Manual
            </button>
          </div>
        </div>
      )}

      {mode === 'upload' && (
        <div className="upload-box">
          <div className="upload-preview">
            {photoUrl ? (
              <canvas ref={photoCanvasRef} className="upload-canvas" />
            ) : (
              <label className="upload-drop">
                <span className="upload-icon-circle">
                  <Icon name="photo" size={34} />
                </span>
                <strong>Kirim Foto Gerakan {POSE_LABEL[pose]}</strong>
                <small>Ambil foto langsung dari HP atau pilih dari galeri untuk dicek AI</small>
                <input type="file" accept="image/*" capture="environment" onChange={onUploadFile} hidden />
              </label>
            )}
          </div>

          <div className="cam-actions">
            <label className="btn btn-sun">
              <Icon name="photo" size={18} /> {photoUrl ? 'Ganti Foto Gerakan' : 'Pilih / Ambil Foto'}
              <input type="file" accept="image/*" onChange={onUploadFile} hidden />
            </label>
            <button type="button" className="btn btn-ghost btn-sm" onClick={markManualObservation}>
              👩‍🏫 Nilai Manual
            </button>
          </div>
        </div>
      )}

      {check && (
        <div className={`pose-feedback ${check.status === 'pass' ? 'is-ok' : 'is-guide'}`} role="status">
          <div className="pf-head">
            <strong>
              {check.status === 'pass'
                ? '✓ PASS · MasyaAllah, Tepat!'
                : check.status === 'retry'
                  ? '↺ RETRY · Sedikit Lagi!'
                  : '• MISS · Panduan Gerakan'}
            </strong>
            <span className="pf-score">Skor {check.smoothedConfidence}%</span>
          </div>
          <p>{check.feedback}</p>
          <small>💡 {check.tips}</small>
        </div>
      )}
    </div>
  );
}
