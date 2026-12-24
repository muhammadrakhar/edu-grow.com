/**
 * Konfigurasi API & Multimedia/AI placeholder untuk memudahkan wiring ke backend
 * (REST API / Supabase / ASR / Object Storage) tanpa hardcode kredensial rahasia.
 */

const rawBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
const rawMock = import.meta.env.VITE_USE_MOCK_DATA as string | undefined;
const rawAdminer = import.meta.env.VITE_ADMINER_URL as string | undefined;
const rawAsrUrl = import.meta.env.VITE_ASR_EVALUATE_URL as string | undefined;
const rawAudioUploadUrl = import.meta.env.VITE_AUDIO_UPLOAD_URL as string | undefined;
const rawAsrProvider = import.meta.env.VITE_ASR_PROVIDER as string | undefined;

function envNum(key: string, fallback: number): number {
  const raw = (import.meta.env as Record<string, string | undefined>)[key];
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export const API_CONFIG = {
  baseUrl: (rawBase || '/api/v1').replace(/\/+$/, ''),
  useMockData: rawMock !== 'false',
  adminerUrl: rawAdminer || 'http://localhost:8088/',
  asrProvider: (rawAsrProvider || 'web-speech') as 'web-speech' | 'external-asr' | 'hybrid',
  asrEvaluateUrl: rawAsrUrl?.trim() || '',
  audioUploadUrl: rawAudioUploadUrl?.trim() || '',
  recitationSilenceTimeoutMs: envNum('VITE_RECITATION_SILENCE_TIMEOUT_MS', 5000),
  recitationMaxDurationMs: envNum('VITE_RECITATION_MAX_DURATION_MS', 25000),
  aiCameraEnvDefaults: {
    preset: ((import.meta.env.VITE_AI_CAM_PRESET as string | undefined) || 'seimbang') as
      | 'seimbang'
      | 'hemat'
      | 'presisi',
    confidenceThreshold: envNum('VITE_AI_CAM_CONFIDENCE_THRESHOLD', 0.72),
    visibilityThreshold: envNum('VITE_AI_CAM_VISIBILITY_THRESHOLD', 0.38),
    smoothingWindow: envNum('VITE_AI_CAM_SMOOTHING_WINDOW', 4),
    angleToleranceDeg: envNum('VITE_AI_CAM_ANGLE_TOLERANCE_DEG', 18),
    holdDurationMs: envNum('VITE_AI_CAM_HOLD_DURATION_MS', 1100),
    fpsCap: envNum('VITE_AI_CAM_FPS_CAP', 5),
  },
} as const;

export const API_ENDPOINTS = {
  auth: {
    studentLogin: `${API_CONFIG.baseUrl}/auth/student/login`,
    studentRegister: `${API_CONFIG.baseUrl}/auth/student/register`,
    teacherLogin: `${API_CONFIG.baseUrl}/auth/teacher/login`,
    adminLogin: `${API_CONFIG.baseUrl}/auth/admin/login`,
    logout: `${API_CONFIG.baseUrl}/auth/logout`,
    me: `${API_CONFIG.baseUrl}/auth/me`,
  },
  users: {
    students: `${API_CONFIG.baseUrl}/students`,
    studentById: (id: string) => `${API_CONFIG.baseUrl}/students/${id}`,
    teachers: `${API_CONFIG.baseUrl}/teachers`,
    admins: `${API_CONFIG.baseUrl}/admins`,
    classrooms: `${API_CONFIG.baseUrl}/classrooms`,
    subjects: `${API_CONFIG.baseUrl}/subjects`,
  },
  grades: {
    list: `${API_CONFIG.baseUrl}/grades`,
    upsert: `${API_CONFIG.baseUrl}/grades/upsert`,
    classRecap: (classId: string) => `${API_CONFIG.baseUrl}/grades/recap/${classId}`,
  },
  motionScoring: {
    cameraConfig: `${API_CONFIG.baseUrl}/ai-camera/config`,
    saveSession: `${API_CONFIG.baseUrl}/motion-scoring/sessions`,
    listByStudent: (studentId: string) => `${API_CONFIG.baseUrl}/motion-scoring/students/${studentId}`,
  },
  recitation: {
    evaluate: API_CONFIG.asrEvaluateUrl || `${API_CONFIG.baseUrl}/recitation/evaluate`,
    uploadAudio: API_CONFIG.audioUploadUrl || `${API_CONFIG.baseUrl}/recitation/audio`,
    logs: `${API_CONFIG.baseUrl}/recitation/logs`,
  },
  curriculum: {
    blueprints: `${API_CONFIG.baseUrl}/curriculum/blueprints`,
    progress: `${API_CONFIG.baseUrl}/curriculum/progress`,
    progressByStudent: (studentId: string) => `${API_CONFIG.baseUrl}/curriculum/progress/${studentId}`,
  },
  tahsin: {
    lessons: `${API_CONFIG.baseUrl}/tahsin/lessons`,
    logs: `${API_CONFIG.baseUrl}/tahsin/practice-logs`,
  },
} as const;
