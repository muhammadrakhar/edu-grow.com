/**
 * Reactive data layer synchronized with MySQL (`edugrow_db` via `/api` + Adminer)
 * and mirrored in `localStorage` for instant zero-latency rendering & offline resilience.
 */
import { useSyncExternalStore } from 'react';
import { apiRequest } from './db';

export type AgeGroup = '4-5' | '6-7' | '8-9';
export type Area = 'calistung' | 'shalat' | 'ngaji' | 'tahsin';

export interface Profile {
  id: string;
  name: string;
  avatar: string;
  age: AgeGroup;
  createdAt: string;
}

export interface PoseSnapshot {
  label: string;
  img: string;
  confidence: number;
}

export interface RaportEntry {
  id: string;
  profileId: string;
  area: Area;
  title: string;
  date: string;
  score: number; // 0-100
  stars: number; // 1-3
  durationSec: number;
  details: { label: string; value: string }[];
  badge?: string;
  snapshots?: PoseSnapshot[];
}

export interface Material {
  label: string;
  url: string;
}
export interface Module {
  id: string;
  title: string;
  category: 'calistung' | 'shalat' | 'ngaji' | 'tahsin' | 'umum';
  ages: AgeGroup[];
  summary: string;
  internalPath?: string;
  platformId?: string;
  materials: Material[];
  published: boolean;
  updatedAt: string;
}
export interface Platform {
  id: string;
  name: string;
  url: string;
  note: string;
}
export interface Settings {
  phone: string;
  address: string;
  teacher: string;
  pinHash?: string;
}
export interface Peserta {
  id: string;
  name: string;
  age: AgeGroup;
  avatar: string;
  createdAt: string;
  lastActive: string;
  source: 'perangkat ini' | 'impor';
  summary?: { area: Area; sessions: number; avg: number }[];
}

const K = {
  profile: 'eg.profile',
  raport: 'eg.raport',
  modules: 'eg.modules',
  platforms: 'eg.platforms',
  settings: 'eg.settings',
  peserta: 'eg.peserta',
  progress: 'eg.progress',
} as const;

const subs = new Set<() => void>();
const cache = new Map<string, unknown>();
const emit = () => subs.forEach((f) => f());

// Reset satu kali cache pengerjaan & raport siswa agar semua akun mulai bersih seperti akun baru
const RESET_EPOCH_KEY = 'eg.reset.epoch';
const RESET_EPOCH_VAL = '2026-12-25-fresh-v2';
try {
  if (typeof localStorage !== 'undefined' && localStorage.getItem(RESET_EPOCH_KEY) !== RESET_EPOCH_VAL) {
    [
      K.raport,
      K.progress,
      'eg.repo.grades.v3',
      'eg.repo.students.v3',
      'eg.curriculum.progress.v1',
      'eg.curriculum.self_habits.v1',
      'eg.motion.sessions.v1',
      'eg.recitation.logs.v1',
    ].forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(RESET_EPOCH_KEY, RESET_EPOCH_VAL);
  }
} catch {
  /* ignore storage errors */
}

export function read<T>(key: string, fallback: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  let v = fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw) v = JSON.parse(raw);
  } catch {
    /* corrupted — fall back */
  }
  cache.set(key, v);
  return v;
}
export function write<T>(key: string, v: T) {
  cache.set(key, v);
  localStorage.setItem(key, JSON.stringify(v));
  emit();
}
window.addEventListener('storage', (e) => {
  if (e.key) cache.delete(e.key);
  emit();
});

export function useStored<T>(key: string, fallback: T): T {
  return useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => read(key, fallback),
  );
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const now = () => new Date().toISOString();

/* ---------- Profile & peserta ---------- */
export const useProfile = () => useStored<Profile | null>(K.profile, null);
export const getProfile = () => read<Profile | null>(K.profile, null);

export function saveProfile(p: Omit<Profile, 'id' | 'createdAt'> & Partial<Profile>) {
  const prev = getProfile();
  const prof: Profile = { id: p.id ?? prev?.id ?? uid(), createdAt: p.createdAt ?? prev?.createdAt ?? now(), ...p } as Profile;
  write(K.profile, prof);
  touchPeserta(prof);
  return prof;
}

function touchPeserta(p: Profile) {
  const list = read<Peserta[]>(K.peserta, []);
  const raports = read<RaportEntry[]>(K.raport, []).filter((r) => r.profileId === p.id);
  const summary = (['shalat', 'tahsin', 'calistung', 'ngaji'] as Area[]).map((area) => {
    const rs = raports.filter((r) => r.area === area);
    return { area, sessions: rs.length, avg: rs.length ? Math.round(rs.reduce((a, r) => a + r.score, 0) / rs.length) : 0 };
  });
  const entry: Peserta = { id: p.id, name: p.name, age: p.age, avatar: p.avatar, createdAt: p.createdAt, lastActive: now(), source: 'perangkat ini', summary };
  write(K.peserta, [entry, ...list.filter((x) => x.id !== p.id)]);
}

export const usePeserta = () => useStored<Peserta[]>(K.peserta, []);
export const savePeserta = (l: Peserta[]) => write(K.peserta, l);

/* ---------- Raport (synced to MySQL `raports` + local cache) ---------- */
export const useRaport = () => useStored<RaportEntry[]>(K.raport, []);
export function addRaport(r: Omit<RaportEntry, 'id' | 'date' | 'profileId'>) {
  const p = getProfile();
  const entry: RaportEntry = { ...r, id: `rp-${uid()}`, date: now(), profileId: p?.id ?? 'tamu' };
  write(K.raport, [entry, ...read<RaportEntry[]>(K.raport, [])].slice(0, 300));
  if (p) touchPeserta(p);
  void apiRequest('add_raport', { ...entry, studentName: p?.name });
  return entry;
}

/* ---------- Progress (unlocked Iqro pages etc.) ---------- */
export const useProgress = () => useStored<Record<string, number>>(K.progress, {});
export function setProgress(key: string, val: number) {
  const cur = read<Record<string, number>>(K.progress, {});
  if ((cur[key] ?? 0) >= val) return;
  write(K.progress, { ...cur, [key]: val });
  const p = getProfile();
  if (p && key === 'ngaji.level') {
    void apiRequest('update_user', { id: p.id, iqroLevel: val });
  }
}

/* ---------- Admin-managed content ---------- */
const seedPlatforms: Platform[] = [
  { id: 'tahsin', name: 'Edugrow Tahsin Kids', url: 'https://edu-grow.com/tahsin-kids/', note: 'Latihan tahsin Juz 30 di platform lama.' },
  { id: 'artikel', name: 'Artikel Edugrow', url: 'https://edu-grow.com/category/artikel/', note: 'Bacaan untuk orang tua dan guru.' },
];
const seedModules: Module[] = [
  { id: 'm-shalat', title: 'Mengenal Ibadah Salat: Takbir sampai Salam', category: 'shalat', ages: ['4-5', '6-7', '8-9'], summary: 'Ikuti gerakan dan bacaan salat secara berurutan dengan panduan interaktif EduGrow.', internalPath: '/salat', materials: [], published: true, updatedAt: now() },
  { id: 'm-calistung', title: 'Petualangan Calistung', category: 'calistung', ages: ['4-5', '6-7', '8-9'], summary: 'Membaca, menulis, dan berhitung dengan suara, ketikan, atau coretan sendiri.', internalPath: '/calistung', materials: [], published: true, updatedAt: now() },
  { id: 'm-ngaji', title: 'Ngaji Kids: Lentera Iqro', category: 'ngaji', ages: ['4-5', '6-7', '8-9'], summary: 'Nyalakan lentera huruf hijaiyah, jilid demi jilid.', internalPath: '/ngaji', materials: [], published: true, updatedAt: now() },
  { id: 'm-tahsin', title: 'Tahsin Kids: Makhraj & Tajwid', category: 'tahsin', ages: ['6-7', '8-9'], summary: 'Perbaiki makharijul huruf, sifat qalqalah, dan panjang mad Juz 30 lewat latihan audio & mic.', internalPath: '/tahsin', materials: [], published: true, updatedAt: now() },
];
const seedSettings: Settings = { phone: '(+62) 856-5890-9808', address: 'Kota Metro, Lampung', teacher: 'Anindita Cahyani, S.Pd.' };

export const useModules = () => useStored<Module[]>(K.modules, seedModules);
export const saveModules = (m: Module[]) => {
  write(K.modules, m);
  void apiRequest('save_modules', { modules: m });
};
export const usePlatforms = () => useStored<Platform[]>(K.platforms, seedPlatforms);
export const savePlatforms = (p: Platform[]) => {
  write(K.platforms, p);
  void apiRequest('save_platforms', { platforms: p });
};
export const useSettings = () => useStored<Settings>(K.settings, seedSettings);
export const saveSettings = (s: Settings) => {
  write(K.settings, s);
  void apiRequest('save_settings', { settings: s });
};
export const getSettings = () => read<Settings>(K.settings, seedSettings);

export interface BootstrapPayload {
  ok?: boolean;
  classrooms?: unknown[];
  subjects?: unknown[];
  students?: unknown[];
  teachers?: unknown[];
  admins?: unknown[];
  grades?: unknown[];
  modules?: Module[];
  platforms?: Platform[];
  raports?: RaportEntry[];
  settings?: Settings;
  peserta?: Peserta[];
}

/** Pull latest rows from MySQL `edugrow_db` into local reactive store (including edits made directly in Adminer!). */
export async function hydrateFromDb() {
  const data = await apiRequest<BootstrapPayload>('bootstrap');
  if (!data?.ok) return false;
  if (Array.isArray(data.classrooms) && data.classrooms.length) write('eg.repo.classrooms.v3', data.classrooms);
  if (Array.isArray(data.subjects) && data.subjects.length) write('eg.repo.subjects.v3', data.subjects);
  if (Array.isArray(data.students)) write('eg.repo.students.v3', data.students);
  if (Array.isArray(data.teachers)) write('eg.repo.teachers.v3', data.teachers);
  if (Array.isArray(data.admins) && data.admins.length) write('eg.repo.admins.v3', data.admins);
  if (Array.isArray(data.grades)) write('eg.repo.grades.v3', data.grades);
  if (Array.isArray(data.modules)) write(K.modules, data.modules);
  if (Array.isArray(data.platforms)) write(K.platforms, data.platforms);
  if (Array.isArray(data.raports)) write(K.raport, data.raports);
  if (data.settings) write(K.settings, data.settings);
  if (Array.isArray(data.peserta)) write(K.peserta, data.peserta);

  // Sync active logged-in student's Iqro progress if present in DB
  const prof = getProfile();
  if (prof && Array.isArray(data.students)) {
    const me = (data.students as { id: string; name: string; age: AgeGroup; avatar: string; iqroLevel?: number }[]).find(
      (u) => u.id === prof.id,
    );
    if (me?.iqroLevel) {
      const curProg = read<Record<string, number>>(K.progress, {});
      if ((curProg['ngaji.level'] ?? 1) < me.iqroLevel) {
        write(K.progress, { ...curProg, 'ngaji.level': me.iqroLevel });
      }
    }
  }
  return true;
}

if (typeof window !== 'undefined') {
  void hydrateFromDb();
  window.addEventListener('focus', () => {
    void hydrateFromDb();
  });
}

export function exportAll() {
  const keys = Object.values(K);
  return Object.fromEntries(keys.map((k) => [k, read(k, null)]));
}
export function importAll(data: Record<string, unknown>) {
  (Object.values(K) as string[]).forEach((k) => {
    if (k in data && data[k] != null && k !== K.profile) write(k, data[k]);
  });
  if (Array.isArray(data[K.modules])) void apiRequest('save_modules', { modules: data[K.modules] });
  if (Array.isArray(data[K.platforms])) void apiRequest('save_platforms', { platforms: data[K.platforms] });
  if (data[K.settings]) void apiRequest('save_settings', { settings: data[K.settings] });
}

export async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}
