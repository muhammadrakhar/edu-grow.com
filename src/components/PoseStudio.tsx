import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { POSE_LABEL, type Pose } from '../data/shalat';
import {
  analyzePhotoElement,
  analyzeVideoFrame,
  captureThumbnail,
  drawPoseOverlay,
  type PoseCheck,
} from '../lib/pose';
import type { PoseSnapshot } from '../lib/store';
import { chime, speak } from '../lib/voice';

export type PracticeMode = 'guide' | 'camera' | 'upload';

interface Props {
  pose: Pose;
  stepName: string;
  mode: PracticeMode;
  onVerified: (snap: PoseSnapshot, check: PoseCheck) => void;
}

export function PoseStudio({ pose, stepName, mode, onVerified }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const photoCanvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facing, setFacing] = useState<'user' | 'environment'>('user');
  const [camReady, setCamReady] = useState(false);
  const [camErr, setCamErr] = useState('');
  const [check, setCheck] = useState<PoseCheck | null>(null);
  const [holdPct, setHoldPct] = useState(0);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const verifiedStepRef = useRef('');

  const mirrored = facing === 'user';

  // Reset per-step hold state when pose/stepName changes
  useEffect(() => {
    setHoldPct(0);
    setCheck(null);
    setPhotoUrl(null);
    verifiedStepRef.current = '';
  }, [pose, stepName, mode]);

  // Start / stop live camera stream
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
          setCamErr('Kamera belum diizinkan atau tidak ditemukan. Kamu bisa memakai tab Kirim Foto ya!');
        }
      }
    })();

    return () => {
      active = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [mode, facing]);

  // Continuous live pose detection loop (~5 fps so CPU/battery stays cool)
  useEffect(() => {
    if (mode !== 'camera' || !camReady) return;
    let alive = true;
    let streak = 0;

    const timer = window.setInterval(async () => {
      const vid = videoRef.current;
      const cv = overlayRef.current;
      if (!alive || !vid || vid.readyState < 2) return;

      const res = await analyzeVideoFrame(vid, pose, mirrored);
      if (!alive) return;
      setCheck(res);

      if (cv) {
        cv.width = vid.clientWidth || 360;
        cv.height = vid.clientHeight || 270;
        drawPoseOverlay(cv, res.landmarks, res.matched, mirrored);
      }

      if (res.matched) {
        streak = Math.min(5, streak + 1);
        setHoldPct(streak * 20);
        if (streak >= 5 && verifiedStepRef.current !== stepName) {
          verifiedStepRef.current = stepName;
          const img = captureThumbnail(vid, mirrored);
          chime('good');
          speak(res.feedback);
          onVerified({ label: stepName, img, confidence: res.confidence }, res);
        }
      } else {
        streak = Math.max(0, streak - 1);
        setHoldPct(streak * 20);
      }
    }, 240);

    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [mode, camReady, pose, stepName, mirrored, onVerified]);

  const manualSnapCamera = async () => {
    const vid = videoRef.current;
    if (!vid || !camReady) return;
    setBusy(true);
    const res = await analyzeVideoFrame(vid, pose, mirrored);
    setCheck(res);
    const img = captureThumbnail(vid, mirrored);
    verifiedStepRef.current = stepName;
    setHoldPct(100);
    chime(res.matched ? 'good' : 'soft');
    speak(res.feedback);
    onVerified({ label: stepName, img, confidence: res.confidence }, res);
    setBusy(false);
  };

  const onUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
    setBusy(true);

    const imgEl = new Image();
    imgEl.onload = async () => {
      const res = await analyzePhotoElement(imgEl, pose);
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
        // Overlay detected keypoints onto a second pass without wiping the photo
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
      onVerified({ label: stepName, img: thumb, confidence: res.confidence }, res);
      setBusy(false);
    };
    imgEl.src = url;
  };

  if (mode === 'guide') return null;

  return (
    <div className="pose-studio">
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
            {camErr && <div className="cam-placeholder is-err">{camErr}</div>}
          </div>

          <div className="cam-actions">
            <button
              type="button"
              className="btn btn-sun"
              disabled={!camReady || busy}
              onClick={manualSnapCamera}
            >
              <Icon name="camera" size={20} /> Potret & Cek Gerakan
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
                <small>Ambil foto langsung dari HP atau pilih dari galeri untuk dicek Kak Tunas</small>
                <input type="file" accept="image/*" capture="environment" onChange={onUploadFile} hidden />
              </label>
            )}
          </div>

          <div className="cam-actions">
            <label className="btn btn-sun">
              <Icon name="photo" size={20} /> {photoUrl ? 'Ganti Foto Gerakan' : 'Pilih / Ambil Foto'}
              <input type="file" accept="image/*" onChange={onUploadFile} hidden />
            </label>
          </div>
        </div>
      )}

      {check && (
        <div className={`pose-feedback ${check.matched ? 'is-ok' : 'is-guide'}`} role="status">
          <div className="pf-head">
            <strong>{check.matched ? 'MasyaAllah, Tepat!' : 'Panduan Kak Tunas'}</strong>
            <span className="pf-score">Akurasi {check.confidence}%</span>
          </div>
          <p>{check.feedback}</p>
          <small>💡 {check.tips}</small>
        </div>
      )}
    </div>
  );
}
