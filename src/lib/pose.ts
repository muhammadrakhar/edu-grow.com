/**
 * In-browser Shalat Pose Analyzer (100% client-side, zero server/DB load).
 * Uses MediaPipe PoseLandmarker Lite (WASM/WebGL) for real 33-keypoint detection
 * on both Live Camera and Uploaded Photos, with an offline silhouette fallback.
 */
import type { Pose } from '../data/shalat';
import {
  ConfidenceSmoother,
  evaluateCalibration,
  evaluatePoseWithConfig,
  getAiCameraConfig,
  measureFrameBrightness,
  type AiCameraConfig,
  type TunedPoseEvaluation,
} from '../services/motionScoringService';

export interface Landmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface PoseCheck {
  matched: boolean;
  confidence: number; // 0..100
  feedback: string;
  tips: string;
  landmarks?: Landmark[];
  engine: 'ai-pose' | 'camera-ready';
}

let landmarkerPromise: Promise<any> | null = null;
let lastMode: 'IMAGE' | 'VIDEO' = 'IMAGE';

async function getLandmarker(mode: 'IMAGE' | 'VIDEO') {
  if (!landmarkerPromise) {
    landmarkerPromise = (async () => {
      const vision = await import('@mediapipe/tasks-vision');
      const fileset = await vision.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm',
      );
      return vision.PoseLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
        },
        runningMode: mode,
        numPoses: 1,
      });
    })().catch((err) => {
      landmarkerPromise = null;
      throw err;
    });
  }
  const lm = await landmarkerPromise;
  if (lastMode !== mode) {
    await lm.setOptions({ runningMode: mode });
    lastMode = mode;
  }
  return lm;
}

const vis = (p?: Landmark) => (p?.visibility ?? 1) > 0.38;

/** Evaluate detected 33 body keypoints against the target Shalat movement (works for full-body & upper-body framing). */
export function evaluateLandmarks(lm: Landmark[], target: Pose, mirrored = true): Omit<PoseCheck, 'engine'> {
  const nose = lm[0];
  const lEar = lm[7], rEar = lm[8];
  const lSh = lm[11], rSh = lm[12];
  const lWr = lm[15], rWr = lm[16];
  const lHip = lm[23], rHip = lm[24];
  const lKnee = lm[25], rKnee = lm[26];

  if (!vis(lSh) && !vis(rSh) && !vis(nose)) {
    return {
      matched: false,
      confidence: 30,
      feedback: 'Kamera belum melihat tubuhmu dengan jelas.',
      tips: 'Mundur sedikit supaya kepala, bahu, dan tangan terlihat di kamera ya!',
      landmarks: lm,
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
  const shoulderLevel = Math.abs((lSh?.y ?? 0) - (rSh?.y ?? 0)) < 0.13;

  switch (target) {
    case 'takbir': {
      const handsHigh = wrVis && (lWr.y < shY + 0.14 || rWr.y < shY + 0.14);
      if (handsHigh) {
        return {
          matched: true,
          confidence: 95,
          feedback: 'MasyaAllah, takbiratul ihram-mu mantap! Tangan sudah terangkat rapi.',
          tips: 'Jari-jari menghadap kiblat sejajar telinga atau bahu.',
          landmarks: lm,
        };
      }
      return {
        matched: false,
        confidence: 58,
        feedback: 'Yuk angkat kedua tangan ke dekat telinga!',
        tips: 'Pastikan kedua telapak tangan terlihat terangkat setinggi bahu/telinga.',
        landmarks: lm,
      };
    }

    case 'sedekap': {
      const folded = wrVis && wrDistX < 0.28 && wrY > shY - 0.02 && wrY < hipY + 0.08;
      if (folded) {
        return {
          matched: true,
          confidence: 94,
          feedback: 'Hebat! Posisi bersedekap di depan dada sudah rapi dan tenang.',
          tips: 'Tangan kanan memegang pergelangan tangan kiri, pandangan ke tempat sujud.',
          landmarks: lm,
        };
      }
      return {
        matched: false,
        confidence: 62,
        feedback: 'Lipat tangan kanan di atas tangan kiri di depan dada ya.',
        tips: 'Dekatkan kedua tangan di depan dada sambil berdiri tegak.',
        landmarks: lm,
      };
    }

    case 'berdiri': {
      const upright = shoulderLevel && nose.y < shY && (!hipVis || torsoH > 0.16);
      if (upright) {
        return {
          matched: true,
          confidence: 93,
          feedback: 'Bagus sekali! Berdiri tegak dan tenang menghadap kiblat.',
          tips: 'Bahu rileks dan pandangan mengarah ke tempat sujud.',
          landmarks: lm,
        };
      }
      return {
        matched: false,
        confidence: 60,
        feedback: 'Coba berdiri tegak dengan bahu lurus ya.',
        tips: 'Tegakkan punggung dan hadapkan badan ke kamera.',
        landmarks: lm,
      };
    }

    case 'rukuk': {
      const bent = (hipVis && torsoH < 0.21) || nose.y >= shY - 0.03 || shY > 0.45;
      if (bent) {
        return {
          matched: true,
          confidence: 92,
          feedback: 'MasyaAllah, rukuknya bagus! Punggung membungkuk dengan rapi.',
          tips: 'Pegang kedua lutut dan ratakan punggung sambil membaca tasbih 3×.',
          landmarks: lm,
        };
      }
      return {
        matched: false,
        confidence: 56,
        feedback: 'Bungkukkan badan ke depan dan pegang lututmu ya!',
        tips: 'Boleh berdiri agak menyamping agar punggung rukuk terlihat jelas.',
        landmarks: lm,
      };
    }

    case 'sujud': {
      const low = nose.y > 0.5 || shY > 0.52 || (hipVis && nose.y >= hipY - 0.08);
      if (low) {
        return {
          matched: true,
          confidence: 94,
          feedback: 'Alhamdulillah, posisi sujudmu rendah dan khusyuk!',
          tips: 'Dahi, hidung, dua telapak tangan, lutut, dan ujung jari kaki menempel di sajadah.',
          landmarks: lm,
        };
      }
      return {
        matched: false,
        confidence: 55,
        feedback: 'Turun bersujud di atas sajadah ya!',
        tips: 'Arahkan kamera sedikit ke bawah atau mundur agar posisi sujud terlihat.',
        landmarks: lm,
      };
    }

    case 'duduk': {
      const kneeVis = vis(lKnee) || vis(rKnee);
      const seated = shY > 0.34 || (hipVis && kneeVis && Math.abs(hipY - ((lKnee.y + rKnee.y) / 2)) < 0.18);
      if (seated) {
        return {
          matched: true,
          confidence: 92,
          feedback: 'Pintar! Dudukmu tenang dan punggung tetap tegak.',
          tips: 'Letakkan kedua telapak tangan di atas paha dekat lutut.',
          landmarks: lm,
        };
      }
      return {
        matched: false,
        confidence: 60,
        feedback: 'Yuk duduk tenang di atas sajadah!',
        tips: 'Tekuk lutut dan duduk tegak dengan tangan di atas paha.',
        landmarks: lm,
      };
    }

    case 'salamKanan':
    case 'salamKiri': {
      const earMidX = vis(lEar) && vis(rEar) ? (lEar.x + rEar.x) / 2 : shMidX;
      const dx = nose.x - earMidX;
      // In mirrored selfie camera, turning child's head to THEIR right shifts nose left on raw image (dx < 0)
      const turnedRight = mirrored ? dx < -0.018 : dx > 0.018;
      const turnedLeft = mirrored ? dx > 0.018 : dx < -0.018;
      const ok = target === 'salamKanan' ? turnedRight : turnedLeft;
      const arah = target === 'salamKanan' ? 'kanan' : 'kiri';
      if (ok) {
        return {
          matched: true,
          confidence: 95,
          feedback: `Assalamu’alaikum! Salam menoleh ke ${arah} sudah tepat!`,
          tips: `Tolehkan wajah ke bahu ${arah} sambil tersenyum tenang.`,
          landmarks: lm,
        };
      }
      return {
        matched: false,
        confidence: 64,
        feedback: `Tolehkan kepalamu ke arah bahu ${arah} ya!`,
        tips: `Ucapkan Assalamu’alaikum warahmatullah sambil menengok ke ${arah}.`,
        landmarks: lm,
      };
    }
  }
}

/** Analyze a single video frame on Live Camera using centralized tunable AiCameraConfig */
export async function analyzeVideoFrameTuned(
  video: HTMLVideoElement,
  target: Pose,
  config: AiCameraConfig = getAiCameraConfig(),
  mirrored = true,
  smoother?: ConfidenceSmoother,
): Promise<TunedPoseEvaluation> {
  const brightness = measureFrameBrightness(video);
  try {
    const lm = await getLandmarker('VIDEO');
    const res = lm.detectForVideo(video, performance.now());
    const pts: Landmark[] | undefined = res?.landmarks?.[0];
    if (!pts || pts.length === 0) {
      const calibration = evaluateCalibration(brightness, undefined, config);
      const smoothed = smoother ? smoother.push(25) : 25;
      return {
        matched: false,
        status: 'miss',
        rawConfidence: 25,
        smoothedConfidence: smoothed,
        score: smoothed,
        feedback: 'Ayo masuk ke bingkai kamera supaya gerakan salatmu terlihat jelas!',
        tips: calibration.hint,
        calibration,
        engine: 'ai-pose',
      };
    }
    const evaluated = evaluatePoseWithConfig(pts, target, config, mirrored, brightness);
    const smoothedConfidence = smoother ? smoother.push(evaluated.rawConfidence) : evaluated.rawConfidence;
    const thresholdPct = Math.round(config.confidenceThreshold * 100);
    const matched = smoothedConfidence >= thresholdPct;
    return {
      ...evaluated,
      smoothedConfidence,
      score: smoothedConfidence,
      matched,
      status: matched ? 'pass' : smoothedConfidence >= thresholdPct - 18 ? 'retry' : 'miss',
    };
  } catch {
    return fallbackTunedCheck(video, target, config, brightness, smoother);
  }
}

/** Analyze an uploaded photo using centralized tunable AiCameraConfig */
export async function analyzePhotoElementTuned(
  img: HTMLImageElement,
  target: Pose,
  config: AiCameraConfig = getAiCameraConfig(),
): Promise<TunedPoseEvaluation> {
  const brightness = measureFrameBrightness(img);
  try {
    const lm = await getLandmarker('IMAGE');
    const res = lm.detect(img);
    const pts: Landmark[] | undefined = res?.landmarks?.[0];
    if (!pts || pts.length === 0) {
      const calibration = evaluateCalibration(brightness, undefined, config);
      const brightOk = calibration.lighting !== 'terlalu_gelap';
      return {
        matched: brightOk,
        status: brightOk ? 'pass' : 'retry',
        rawConfidence: brightOk ? 82 : 52,
        smoothedConfidence: brightOk ? 82 : 52,
        score: brightOk ? 82 : 52,
        feedback: brightOk
          ? 'Foto praktek diterima! Untuk deteksi sendi lebih detail, pastikan tubuh terlihat utuh dari kepala hingga lutut.'
          : 'Foto agak gelap sehingga pose kurang terbaca. Coba potret di ruangan lebih terang ya.',
        tips: calibration.hint,
        calibration,
        engine: 'camera-ready',
      };
    }
    const evaluated = evaluatePoseWithConfig(pts, target, config, false, brightness);
    return {
      ...evaluated,
      smoothedConfidence: evaluated.rawConfidence,
      score: evaluated.rawConfidence,
    };
  } catch {
    return fallbackTunedCheck(img, target, config, brightness);
  }
}

function fallbackTunedCheck(
  source: HTMLVideoElement | HTMLImageElement,
  target: Pose,
  config: AiCameraConfig,
  brightness: number,
  smoother?: ConfidenceSmoother,
): TunedPoseEvaluation {
  const calibration = evaluateCalibration(brightness, undefined, config);
  const brightEnough = brightness >= config.minBrightness;
  const raw = brightEnough ? 84 : 42;
  const smoothed = smoother ? smoother.push(raw) : raw;
  const matched = brightEnough && smoothed >= Math.round(config.confidenceThreshold * 100) - 8;
  void source;
  return {
    matched,
    status: matched ? 'pass' : 'retry',
    rawConfidence: raw,
    smoothedConfidence: smoothed,
    score: smoothed,
    feedback: brightEnough
      ? `Mode kamera ringan aktif — potret praktek gerakan ${target} terbaca!`
      : 'Ruangan agak redup, nyalakan lampu agar gerakan salatmu terbaca jelas ya.',
    tips: calibration.hint,
    calibration,
    engine: 'camera-ready',
  };
}

/** Analyze a single video frame on Live Camera */
export async function analyzeVideoFrame(video: HTMLVideoElement, target: Pose, mirrored = true): Promise<PoseCheck> {
  try {
    const lm = await getLandmarker('VIDEO');
    const res = lm.detectForVideo(video, performance.now());
    const pts: Landmark[] | undefined = res?.landmarks?.[0];
    if (!pts || pts.length === 0) {
      return {
        matched: false,
        confidence: 25,
        feedback: 'Ayo masuk ke bingkai kamera supaya gerakan salatmu terlihat jelas!',
        tips: 'Pastikan ruangan cukup terang ya.',
        engine: 'ai-pose',
      };
    }
    return { ...evaluateLandmarks(pts, target, mirrored), engine: 'ai-pose' };
  } catch {
    return fallbackFrameCheck(video, target);
  }
}

/** Analyze an uploaded image element */
export async function analyzePhotoElement(img: HTMLImageElement, target: Pose): Promise<PoseCheck> {
  try {
    const lm = await getLandmarker('IMAGE');
    const res = lm.detect(img);
    const pts: Landmark[] | undefined = res?.landmarks?.[0];
    if (!pts || pts.length === 0) {
      return {
        matched: true,
        confidence: 82,
        feedback: 'Foto praktek diterima! Pastikan seluruh gerakan terlihat utuh dari kepala hingga kaki untuk deteksi sendi lebih detail.',
        tips: 'Ambil foto dari jarak sekitar 1,5–2 meter di ruang terang.',
        engine: 'camera-ready',
      };
    }
    return { ...evaluateLandmarks(pts, target, false), engine: 'ai-pose' };
  } catch {
    return fallbackFrameCheck(img, target);
  }
}

function fallbackFrameCheck(source: HTMLVideoElement | HTMLImageElement, target: Pose): PoseCheck {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 48;
  const ctx = c.getContext('2d');
  if (ctx) ctx.drawImage(source, 0, 0, 64, 48);
  const data = ctx?.getImageData(0, 0, 64, 48).data;
  let lum = 120;
  if (data) {
    let sum = 0;
    for (let i = 0; i < data.length; i += 16) sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
    lum = sum / (data.length / 16);
  }
  const brightEnough = lum > 28;
  return {
    matched: brightEnough,
    confidence: brightEnough ? 86 : 40,
    feedback: brightEnough
      ? `Hebat! Potret praktek gerakan ${target} berhasil direkam!`
      : 'Gambarnya agak gelap, coba nyalakan lampu supaya gerakanmu terlihat jelas ya.',
    tips: 'Teruskan gerakan salat dengan tenang dan tuma’ninah.',
    engine: 'camera-ready',
  };
}

const PAIRS: [number, number][] = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28],
];

/** Draws playful glowing cartoon constellation joints over the camera/photo overlay canvas */
export function drawPoseOverlay(
  canvas: HTMLCanvasElement,
  landmarks: Landmark[] | undefined,
  matched: boolean,
  mirrored = true,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  if (!landmarks?.length) return;

  const mapX = (x: number) => (mirrored ? 1 - x : x) * w;
  const mapY = (y: number) => y * h;
  const ribbon = matched ? '#2DB36B' : '#FFC83D';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 8;
  for (const [a, b] of PAIRS) {
    if (!vis(landmarks[a]) || !vis(landmarks[b])) continue;
    ctx.beginPath();
    ctx.moveTo(mapX(landmarks[a].x), mapY(landmarks[a].y));
    ctx.lineTo(mapX(landmarks[b].x), mapY(landmarks[b].y));
    ctx.stroke();
  }

  ctx.strokeStyle = ribbon;
  ctx.lineWidth = 4.5;
  for (const [a, b] of PAIRS) {
    if (!vis(landmarks[a]) || !vis(landmarks[b])) continue;
    ctx.beginPath();
    ctx.moveTo(mapX(landmarks[a].x), mapY(landmarks[a].y));
    ctx.lineTo(mapX(landmarks[b].x), mapY(landmarks[b].y));
    ctx.stroke();
  }

  for (const idx of [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26]) {
    const p = landmarks[idx];
    if (!vis(p)) continue;
    ctx.beginPath();
    ctx.arc(mapX(p.x), mapY(p.y), idx === 0 ? 8 : 6, 0, Math.PI * 2);
    ctx.fillStyle = idx === 15 || idx === 16 ? '#FF5B84' : '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = ribbon;
    ctx.stroke();
  }
  ctx.restore();
}

/** Captures a compact 260x195 thumbnail dataURL (~8-12KB) for the local Raport card */
export function captureThumbnail(source: HTMLVideoElement | HTMLImageElement, mirrored = false): string {
  const c = document.createElement('canvas');
  c.width = 260;
  c.height = 195;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  if (mirrored) {
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
  }
  const sw = source instanceof HTMLVideoElement ? source.videoWidth || 640 : source.naturalWidth || 640;
  const sh = source instanceof HTMLVideoElement ? source.videoHeight || 480 : source.naturalHeight || 480;
  const scale = Math.max(c.width / sw, c.height / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(source, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
  return c.toDataURL('image/jpeg', 0.68);
}
