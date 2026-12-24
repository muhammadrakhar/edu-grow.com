/**
 * motionScoringService:
 * - Konfigurasi parameter kamera AI yang terpusat & dapat di-tune
 *   (confidenceThreshold, visibilityThreshold, smoothingWindow, angleToleranceDeg,
 *    holdDurationMs, fpsCap, serta kalibrasi pencahayaan & jarak).
 * - Mesin evaluasi pose sekuensial dengan status ('pass' | 'retry' | 'miss'),
 *   skor per gerakan, feedback koreksi real-time, dan ringkasan sesi untuk gradeService/raport.
 * - Fallback lokal/offline agar bisa langsung diuji tanpa server eksternal.
 */
import { API_CONFIG, API_ENDPOINTS } from '../config/api';
import type { Pose } from '../data/shalat';
import type { Landmark } from '../lib/pose';
import { read, uid, useStored, write } from '../lib/store';

export type CameraPresetId = 'seimbang' | 'hemat' | 'presisi';
export type MovementStatus = 'pass' | 'retry' | 'miss';
export type LightingStatus = 'ideal' | 'terlalu_gelap' | 'terlalu_terang';
export type DistanceStatus = 'ideal' | 'terlalu_dekat' | 'terlalu_jauh' | 'tidak_terdeteksi';

export interface AiCameraConfig {
  preset: CameraPresetId;
  /** Ambang kepercayaan minimal (0.45..0.95) agar gerakan dihitung sesuai */
  confidenceThreshold: number;
  /** Ambang visibilitas sendi MediaPipe (0.20..0.75) */
  visibilityThreshold: number;
  /** Jumlah frame untuk smoothing rata-rata bergerak (1..8) */
  smoothingWindow: number;
  /** Toleransi kemiringan sudut bahu/tubuh dalam derajat (6..35) */
  angleToleranceDeg: number;
  /** Lama menahan pose yang sesuai sebelum terkunci lulus (400..2400 ms) */
  holdDurationMs: number;
  /** Batas FPS inferensi agar animasi halaman tidak lag di perangkat lemah (2..12) */
  fpsCap: number;
  /** Kalibrasi kecerahan minimal & maksimal (0..255 luminance) */
  minBrightness: number;
  maxBrightness: number;
  /** Rasio tinggi torso terhadap frame untuk kalibrasi jarak tubuh */
  minTorsoRatio: number;
  maxTorsoRatio: number;
}

export interface CalibrationReport {
  lighting: LightingStatus;
  brightness: number;
  distance: DistanceStatus;
  torsoRatio: number;
  ready: boolean;
  hint: string;
}

export interface TunedPoseEvaluation {
  matched: boolean;
  status: MovementStatus;
  rawConfidence: number; // 0..100
  smoothedConfidence: number; // 0..100
  score: number; // 0..100
  feedback: string;
  tips: string;
  calibration: CalibrationReport;
  landmarks?: Landmark[];
  engine: 'ai-pose' | 'camera-ready' | 'manual';
}

export interface MotionStepScore {
  stepKey: string;
  stepName: string;
  pose: Pose;
  score: number; // 0..100
  status: MovementStatus;
  attempts: number;
  bestConfidence: number;
  feedback: string;
  mode: 'camera' | 'upload' | 'manual';
  updatedAt: string;
}

export interface MotionSessionSummary {
  id: string;
  studentId: string;
  featureCode: 'salat_kids';
  activityTitle: string;
  totalSteps: number;
  evaluatedSteps: number;
  passCount: number;
  retryCount: number;
  missCount: number;
  motionScore: number; // 0..100
  recitationScore: number | null;
  combinedScore: number; // 0..100
  steps: MotionStepScore[];
  config: AiCameraConfig;
  createdAt: string;
}

export const AI_CAMERA_CONFIG_KEY = 'eg.ai.camera.config.v1';
export const MOTION_SESSIONS_KEY = 'eg.motion.sessions.v1';

export const AI_CAMERA_PRESETS: Record<CameraPresetId, AiCameraConfig> = {
  seimbang: {
    preset: 'seimbang',
    confidenceThreshold: clamp(API_CONFIG.aiCameraEnvDefaults.confidenceThreshold, 0.45, 0.95),
    visibilityThreshold: clamp(API_CONFIG.aiCameraEnvDefaults.visibilityThreshold, 0.2, 0.75),
    smoothingWindow: Math.round(clamp(API_CONFIG.aiCameraEnvDefaults.smoothingWindow, 1, 8)),
    angleToleranceDeg: Math.round(clamp(API_CONFIG.aiCameraEnvDefaults.angleToleranceDeg, 6, 35)),
    holdDurationMs: Math.round(clamp(API_CONFIG.aiCameraEnvDefaults.holdDurationMs, 400, 2400)),
    fpsCap: Math.round(clamp(API_CONFIG.aiCameraEnvDefaults.fpsCap, 2, 12)),
    minBrightness: 32,
    maxBrightness: 235,
    minTorsoRatio: 0.14,
    maxTorsoRatio: 0.56,
  },
  hemat: {
    preset: 'hemat',
    confidenceThreshold: 0.65,
    visibilityThreshold: 0.3,
    smoothingWindow: 3,
    angleToleranceDeg: 24,
    holdDurationMs: 900,
    fpsCap: 3,
    minBrightness: 26,
    maxBrightness: 242,
    minTorsoRatio: 0.12,
    maxTorsoRatio: 0.62,
  },
  presisi: {
    preset: 'presisi',
    confidenceThreshold: 0.82,
    visibilityThreshold: 0.48,
    smoothingWindow: 5,
    angleToleranceDeg: 12,
    holdDurationMs: 1400,
    fpsCap: 6,
    minBrightness: 42,
    maxBrightness: 225,
    minTorsoRatio: 0.16,
    maxTorsoRatio: 0.52,
  },
};

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export function getAiCameraConfig(): AiCameraConfig {
  const fallback = AI_CAMERA_PRESETS[API_CONFIG.aiCameraEnvDefaults.preset] ?? AI_CAMERA_PRESETS.seimbang;
  const stored = read<Partial<AiCameraConfig> | null>(AI_CAMERA_CONFIG_KEY, null);
  if (!stored) return fallback;
  return {
    ...fallback,
    ...stored,
    confidenceThreshold: clamp(Number(stored.confidenceThreshold ?? fallback.confidenceThreshold), 0.45, 0.95),
    visibilityThreshold: clamp(Number(stored.visibilityThreshold ?? fallback.visibilityThreshold), 0.2, 0.75),
    smoothingWindow: Math.round(clamp(Number(stored.smoothingWindow ?? fallback.smoothingWindow), 1, 8)),
    angleToleranceDeg: Math.round(clamp(Number(stored.angleToleranceDeg ?? fallback.angleToleranceDeg), 6, 35)),
    holdDurationMs: Math.round(clamp(Number(stored.holdDurationMs ?? fallback.holdDurationMs), 400, 2400)),
    fpsCap: Math.round(clamp(Number(stored.fpsCap ?? fallback.fpsCap), 2, 12)),
  };
}

export function useAiCameraConfig(): AiCameraConfig {
  const fallback = AI_CAMERA_PRESETS[API_CONFIG.aiCameraEnvDefaults.preset] ?? AI_CAMERA_PRESETS.seimbang;
  const stored = useStored<AiCameraConfig>(AI_CAMERA_CONFIG_KEY, fallback);
  return { ...fallback, ...stored };
}

export function saveAiCameraConfig(patch: Partial<AiCameraConfig>): AiCameraConfig {
  const next: AiCameraConfig = { ...getAiCameraConfig(), ...patch };
  write(AI_CAMERA_CONFIG_KEY, next);
  return next;
}

export function applyAiCameraPreset(preset: CameraPresetId): AiCameraConfig {
  const cfg = { ...AI_CAMERA_PRESETS[preset] };
  write(AI_CAMERA_CONFIG_KEY, cfg);
  return cfg;
}

/** Mengukur kecerahan frame secara ringan (downscale 32x24) tanpa membebani animasi halaman */
export function measureFrameBrightness(source: HTMLVideoElement | HTMLImageElement): number {
  try {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 24;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return 120;
    ctx.drawImage(source, 0, 0, 32, 24);
    const data = ctx.getImageData(0, 0, 32, 24).data;
    let sum = 0;
    let count = 0;
    for (let i = 0; i < data.length; i += 16) {
      sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      count += 1;
    }
    return count > 0 ? Math.round(sum / count) : 120;
  } catch {
    return 120;
  }
}

/** Kalibrasi pencahayaan dan jarak tubuh anak dari kamera */
export function evaluateCalibration(
  brightness: number,
  landmarks: Landmark[] | undefined,
  config: AiCameraConfig,
): CalibrationReport {
  const lighting: LightingStatus =
    brightness < config.minBrightness
      ? 'terlalu_gelap'
      : brightness > config.maxBrightness
        ? 'terlalu_terang'
        : 'ideal';

  const vis = (p?: Landmark) => !!p && (p.visibility ?? 1) >= config.visibilityThreshold;
  let distance: DistanceStatus = 'tidak_terdeteksi';
  let torsoRatio = 0;

  if (landmarks?.length) {
    const lSh = landmarks[11];
    const rSh = landmarks[12];
    const lHip = landmarks[23];
    const rHip = landmarks[24];
    const hasSh = vis(lSh) || vis(rSh);
    const hasHip = vis(lHip) || vis(rHip);

    if (hasSh && hasHip) {
      const shY = ((lSh?.y ?? 0.35) + (rSh?.y ?? 0.35)) / 2;
      const hipY = ((lHip?.y ?? 0.65) + (rHip?.y ?? 0.65)) / 2;
      torsoRatio = Math.abs(hipY - shY);
      if (torsoRatio < config.minTorsoRatio) distance = 'terlalu_jauh';
      else if (torsoRatio > config.maxTorsoRatio) distance = 'terlalu_dekat';
      else distance = 'ideal';
    } else if (hasSh) {
      const shSpan = vis(lSh) && vis(rSh) ? Math.abs(lSh.x - rSh.x) : 0.26;
      torsoRatio = shSpan;
      if (shSpan < 0.12) distance = 'terlalu_jauh';
      else if (shSpan > 0.52) distance = 'terlalu_dekat';
      else distance = 'ideal';
    }
  }

  let hint = 'Cahaya dan jarak kamera sudah pas!';
  if (lighting === 'terlalu_gelap') hint = 'Ruangan agak redup — nyalakan lampu agar deteksi lebih akurat.';
  else if (lighting === 'terlalu_terang') hint = 'Cahaya belakang terlalu silau — geser sedikit dari jendela/lampu.';
  else if (distance === 'terlalu_dekat') hint = 'Mundur 1 langkah agar seluruh gerakan salat terlihat di kamera.';
  else if (distance === 'terlalu_jauh') hint = 'Maju sedikit ke arah kamera supaya bahu & tangan terbaca jelas.';
  else if (distance === 'tidak_terdeteksi') hint = 'Masuk ke tengah bingkai kamera ya agar gerakanmu terbaca!';

  return {
    lighting,
    brightness,
    distance,
    torsoRatio: Number(torsoRatio.toFixed(2)),
    ready: lighting === 'ideal' && distance === 'ideal',
    hint,
  };
}

/** Smoothing rata-rata bergerak untuk menstabilkan skor kepercayaan & meredam jitter frame */
export class ConfidenceSmoother {
  private buf: number[] = [];
  private windowSize: number;

  constructor(windowSize: number) {
    this.windowSize = Math.max(1, Math.round(windowSize));
  }

  setWindow(windowSize: number) {
    this.windowSize = Math.max(1, Math.round(windowSize));
    if (this.buf.length > this.windowSize) {
      this.buf = this.buf.slice(-this.windowSize);
    }
  }

  push(val: number): number {
    this.buf.push(val);
    if (this.buf.length > this.windowSize) this.buf.shift();
    const avg = this.buf.reduce((a, b) => a + b, 0) / this.buf.length;
    return Math.round(avg);
  }

  reset() {
    this.buf = [];
  }
}

/** Evaluasi geometri pose salat yang mematuhi parameter konfigurasi kamera AI */
export function evaluatePoseWithConfig(
  lm: Landmark[],
  target: Pose,
  config: AiCameraConfig,
  mirrored = true,
  brightness = 120,
): Omit<TunedPoseEvaluation, 'smoothedConfidence'> {
  const calibration = evaluateCalibration(brightness, lm, config);
  const vis = (p?: Landmark) => !!p && (p.visibility ?? 1) >= config.visibilityThreshold;
  const thresholdPct = Math.round(config.confidenceThreshold * 100);
  const angleTolRad = (config.angleToleranceDeg * Math.PI) / 180;

  const nose = lm[0];
  const lEar = lm[7];
  const rEar = lm[8];
  const lSh = lm[11];
  const rSh = lm[12];
  const lWr = lm[15];
  const rWr = lm[16];
  const lHip = lm[23];
  const rHip = lm[24];
  const lKnee = lm[25];
  const rKnee = lm[26];

  if (!vis(lSh) && !vis(rSh) && !vis(nose)) {
    return {
      matched: false,
      status: 'miss',
      rawConfidence: 28,
      score: 28,
      feedback: 'Tubuh belum terlihat jelas di bingkai kamera.',
      tips: calibration.hint,
      calibration,
      landmarks: lm,
      engine: 'ai-pose',
    };
  }

  const shY = ((lSh?.y ?? 0.35) + (rSh?.y ?? 0.35)) / 2;
  const shMidX = ((lSh?.x ?? 0.5) + (rSh?.x ?? 0.5)) / 2;
  const hipVis = vis(lHip) || vis(rHip);
  const hipY = hipVis ? ((lHip?.y ?? 0.65) + (rHip?.y ?? 0.65)) / 2 : shY + 0.3;
  const wrVis = vis(lWr) || vis(rWr);
  const wrY = ((vis(lWr) ? lWr.y : 0.7) + (vis(rWr) ? rWr.y : 0.7)) / 2;
  const wrDistX = vis(lWr) && vis(rWr) ? Math.abs(lWr.x - rWr.x) : 0.35;
  const torsoH = Math.abs(hipY - shY);

  // Kemiringan bahu berdasarkan angleToleranceDeg
  const shDx = Math.max(0.05, Math.abs((lSh?.x ?? 0.4) - (rSh?.x ?? 0.6)));
  const shDy = Math.abs((lSh?.y ?? 0.35) - (rSh?.y ?? 0.35));
  const shoulderAngle = Math.atan2(shDy, shDx);
  const shoulderLevel = shoulderAngle <= angleTolRad;

  let rawConfidence = 58;
  let feedback = 'Yuk sesuaikan gerakan salat dengan contoh panduan!';
  let tips = calibration.hint;

  switch (target) {
    case 'takbir': {
      const bothHigh = vis(lWr) && vis(rWr) && lWr.y < shY + 0.12 && rWr.y < shY + 0.12;
      const oneHigh = wrVis && ((vis(lWr) && lWr.y < shY + 0.14) || (vis(rWr) && rWr.y < shY + 0.14));
      if (bothHigh) {
        rawConfidence = shoulderLevel ? 96 : 89;
        feedback = 'MasyaAllah, takbiratul ihram mantap! Kedua tangan terangkat sejajar telinga/bahu.';
        tips = 'Pertahankan sejenak sambil mengucapkan Allahu Akbar dengan tenang.';
      } else if (oneHigh) {
        rawConfidence = 76;
        feedback = 'Satu tangan sudah terangkat — angkat kedua tangan bersamaan ya!';
        tips = 'Sejajarkan kedua telapak tangan dekat bahu atau telinga.';
      } else {
        rawConfidence = 54;
        feedback = 'Yuk angkat kedua tangan setinggi bahu/telinga untuk Takbiratul Ihram!';
        tips = 'Pastikan kedua telapak tangan tampak di kamera.';
      }
      break;
    }

    case 'sedekap': {
      const tolX = 0.25 + config.angleToleranceDeg * 0.003;
      const folded = wrVis && wrDistX < tolX && wrY > shY - 0.02 && wrY < hipY + 0.09;
      if (folded) {
        rawConfidence = shoulderLevel ? 95 : 88;
        feedback = 'Hebat! Posisi bersedekap di dada sudah rapi, tenang, dan khusyuk.';
        tips = 'Tangan kanan memegang pergelangan kiri, pandangan ke tempat sujud.';
      } else {
        rawConfidence = 60;
        feedback = 'Lipat tangan kanan di atas tangan kiri di depan dada ya.';
        tips = 'Dekatkan kedua tangan di depan dada sambil berdiri tegak.';
      }
      break;
    }

    case 'berdiri': {
      const upright = shoulderLevel && nose.y < shY && (!hipVis || torsoH > 0.15);
      if (upright) {
        rawConfidence = 94;
        feedback = 'Bagus sekali! Berdiri tegak dan tenang menghadap kiblat.';
        tips = 'Bahu rileks sejajar, punggung lurus, dan pandangan ke bawah.';
      } else {
        rawConfidence = 62;
        feedback = 'Coba tegakkan bahu dan berdiri lurus menghadap kamera ya.';
        tips = 'Ratakan bahu kiri & kanan (toleransi sudut saat ini ' + config.angleToleranceDeg + '°).';
      }
      break;
    }

    case 'rukuk': {
      const bendMargin = 0.21 + (config.angleToleranceDeg - 18) * 0.002;
      const bent = (hipVis && torsoH < bendMargin) || nose.y >= shY - 0.02 || shY > 0.45;
      if (bent) {
        rawConfidence = 93;
        feedback = 'MasyaAllah, rukuknya rapi! Punggung membungkuk dan tangan memegang lutut.';
        tips = 'Tahan sejenak dengan tuma’ninah sambil membaca tasbih rukuk 3×.';
      } else {
        rawConfidence = 56;
        feedback = 'Bungkukkan punggung lebih mendatar dan pegang kedua lutut ya!';
        tips = 'Boleh sedikit menyamping agar sudut punggung rukuk terlihat jelas.';
      }
      break;
    }

    case 'sujud': {
      const low = nose.y > 0.49 || shY > 0.51 || (hipVis && nose.y >= hipY - 0.08);
      if (low) {
        rawConfidence = 95;
        feedback = 'Alhamdulillah, sujudmu rendah, tenang, dan tuma’ninah!';
        tips = 'Dahi, hidung, telapak tangan, lutut, dan ujung kaki menempel sajadah.';
      } else {
        rawConfidence = 54;
        feedback = 'Turun bersujud di atas sajadah dengan tenang ya!';
        tips = 'Arahkan kamera sedikit ke bawah agar posisi sujud masuk bingkai.';
      }
      break;
    }

    case 'duduk': {
      const kneeVis = vis(lKnee) || vis(rKnee);
      const seated = shY > 0.34 || (hipVis && kneeVis && Math.abs(hipY - (lKnee.y + rKnee.y) / 2) < 0.19);
      if (seated) {
        rawConfidence = shoulderLevel ? 93 : 86;
        feedback = 'Pintar! Dudukmu tenang, punggung tegak, tangan di atas paha.';
        tips = 'Pertahankan duduk tuma’ninah sambil melafalkan bacaan.';
      } else {
        rawConfidence = 59;
        feedback = 'Yuk duduk tenang di atas sajadah dengan punggung tegak!';
        tips = 'Tekuk lutut dan letakkan telapak tangan di atas paha dekat lutut.';
      }
      break;
    }

    case 'salamKanan':
    case 'salamKiri': {
      const earMidX = vis(lEar) && vis(rEar) ? (lEar.x + rEar.x) / 2 : shMidX;
      const dx = nose.x - earMidX;
      const turnThreshold = Math.max(0.012, 0.022 - config.angleToleranceDeg * 0.00035);
      const turnedRight = mirrored ? dx < -turnThreshold : dx > turnThreshold;
      const turnedLeft = mirrored ? dx > turnThreshold : dx < -turnThreshold;
      const ok = target === 'salamKanan' ? turnedRight : turnedLeft;
      const arah = target === 'salamKanan' ? 'kanan' : 'kiri';
      if (ok) {
        rawConfidence = 95;
        feedback = `Assalamu’alaikum! Menoleh salam ke bahu ${arah} sudah tepat!`;
        tips = `Tolehkan wajah perlahan ke bahu ${arah} sambil tersenyum.`;
      } else {
        rawConfidence = 63;
        feedback = `Tolehkan kepalamu lebih jelas ke arah bahu ${arah} ya!`;
        tips = `Ucapkan Assalamu’alaikum warahmatullah sambil menengok ke ${arah}.`;
      }
      break;
    }
  }

  // Penalti ringan bila pencahayaan terlalu gelap
  if (calibration.lighting === 'terlalu_gelap') {
    rawConfidence = Math.max(40, rawConfidence - 8);
  }

  const matched = rawConfidence >= thresholdPct;
  const status: MovementStatus = matched ? 'pass' : rawConfidence >= thresholdPct - 18 ? 'retry' : 'miss';

  return {
    matched,
    status,
    rawConfidence,
    score: rawConfidence,
    feedback,
    tips,
    calibration,
    landmarks: lm,
    engine: 'ai-pose',
  };
}

/** Ringkas skor gerakan sekuensial + (opsional) skor bacaan mic menjadi payload siap simpan */
export function buildMotionSessionSummary(input: {
  studentId: string;
  activityTitle: string;
  totalSteps: number;
  stepScores: MotionStepScore[];
  recitationScore?: number | null;
  config?: AiCameraConfig;
}): MotionSessionSummary {
  const passCount = input.stepScores.filter((s) => s.status === 'pass').length;
  const retryCount = input.stepScores.filter((s) => s.status === 'retry').length;
  const missCount = Math.max(0, input.totalSteps - passCount - retryCount);

  let motionScore = 82;
  if (input.stepScores.length > 0) {
    const avgEvaluated = input.stepScores.reduce((sum, s) => sum + s.score, 0) / input.stepScores.length;
    const coverageBonus = Math.min(8, Math.round((passCount / Math.max(1, input.totalSteps)) * 8));
    motionScore = Math.round(clamp(avgEvaluated * 0.92 + coverageBonus, 55, 100));
  }

  const recitationScore =
    typeof input.recitationScore === 'number' && Number.isFinite(input.recitationScore)
      ? Math.round(clamp(input.recitationScore, 0, 100))
      : null;

  // Bobot 60% gerakan + 40% bacaan mic bila ada latihan mic
  const combinedScore =
    recitationScore !== null ? Math.round(motionScore * 0.6 + recitationScore * 0.4) : motionScore;

  return {
    id: `ms-${uid()}`,
    studentId: input.studentId,
    featureCode: 'salat_kids',
    activityTitle: input.activityTitle,
    totalSteps: input.totalSteps,
    evaluatedSteps: input.stepScores.length,
    passCount,
    retryCount,
    missCount,
    motionScore,
    recitationScore,
    combinedScore,
    steps: input.stepScores,
    config: input.config ?? getAiCameraConfig(),
    createdAt: new Date().toISOString(),
  };
}

export function getMotionSessions(): MotionSessionSummary[] {
  return read<MotionSessionSummary[]>(MOTION_SESSIONS_KEY, []);
}

export const useMotionSessions = () => useStored<MotionSessionSummary[]>(MOTION_SESSIONS_KEY, []);

export async function saveMotionSession(summary: MotionSessionSummary): Promise<MotionSessionSummary> {
  const next = [summary, ...getMotionSessions()].slice(0, 60);
  write(MOTION_SESSIONS_KEY, next);

  // Placeholder wiring ke REST API backend saat mode produksi aktif
  if (!API_CONFIG.useMockData) {
    try {
      await fetch(API_ENDPOINTS.motionScoring.saveSession, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(summary),
      });
    } catch {
      /* tetap aman secara lokal di localStorage */
    }
  }
  return summary;
}
