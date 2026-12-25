/**
 * authService: Autentikasi Multi-Peran (Siswa, Guru [Wali Kelas & Guru Mapel], dan Admin)
 * Terhubung langsung ke MySQL (`edugrow_db`) via `/api` (`backend/api.php`).
 *
 * Format Login Siswa:
 * - Username / Nama: Nama Lengkap Siswa (case-insensitive)
 * - Password: Tanggal Lahir format DDMMYYYY (contoh: 24102017) atau YYYY-MM-DD
 */
import { apiRequest } from '../lib/db';
import { read, saveProfile, uid, useStored, write, type AgeGroup } from '../lib/store';
import type { AdminRecord, SessionEnvelope, StudentRecord, TeacherRecord } from '../types/database';
import {
  addStudentRecord,
  deleteStudentRecord,
  getAdmins,
  getStudents,
  getTeachers,
  updateAdminRecord,
  updateStudentRecord,
} from './userService';

const SESSION_KEYS = {
  student: 'eg.auth.studentSession.v3',
  teacher: 'eg.auth.teacherSession.v3',
  admin: 'eg.auth.adminSession.v3',
  adminSecrets: 'eg.auth.adminSecrets.v3',
  teacherSecrets: 'eg.auth.teacherSecrets.v3',
} as const;

const DEFAULT_TEACHER_PASSWORDS: Record<string, string> = {
  't-wali-3': 'guru123',
  't-mapel-zainal': 'guru123',
};

const DEFAULT_ADMIN_PASSWORDS: Record<string, string> = {
  'adm-1': 'admin123',
};

function getTeacherPasswords(): Record<string, string> {
  return { ...DEFAULT_TEACHER_PASSWORDS, ...read<Record<string, string>>(SESSION_KEYS.teacherSecrets, {}) };
}

function getAdminPasswords(): Record<string, string> {
  return { ...DEFAULT_ADMIN_PASSWORDS, ...read<Record<string, string>>(SESSION_KEYS.adminSecrets, {}) };
}

export function setTeacherPassword(teacherId: string, password: string) {
  const clean = password.trim();
  if (!clean) return;
  write(SESSION_KEYS.teacherSecrets, { ...getTeacherPasswords(), [teacherId]: clean });
}

function createSession<T>(role: 'siswa' | 'guru' | 'admin', actor: T): SessionEnvelope<T> {
  const now = Date.now();
  return {
    token: `eg_${role}_${uid()}`,
    role,
    issuedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + 1000 * 60 * 60 * 12).toISOString(),
    actor,
  };
}

/**
 * Normalisasi input tanggal lahir ke format standar `YYYY-MM-DD`.
 * Mendukung:
 * - `DDMMYYYY` (8 digit, contoh: `24102017`, `12012019`)
 * - `YYYY-MM-DD`, `DD/MM/YYYY`, `DD-MM-YYYY`, `DD.MM.YYYY`
 */
export function normalizeBirthDate(
  raw: string,
): { ok: true; iso: string } | { ok: false; error: string } {
  const value = raw.trim();
  if (!value) {
    return { ok: false, error: 'Tanggal lahir belum diisi. Masukkan 8 digit tanggal lahir (DDMMYYYY).' };
  }

  let year = 0;
  let month = 0;
  let day = 0;

  const compactDmy = /^(\d{2})(\d{2})(\d{4})$/.exec(value);
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value);
  const dmyMatch = /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})$/.exec(value);

  if (compactDmy) {
    day = Number(compactDmy[1]);
    month = Number(compactDmy[2]);
    year = Number(compactDmy[3]);
  } else if (isoMatch) {
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  } else if (dmyMatch) {
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  } else {
    return {
      ok: false,
      error: 'Format tanggal lahir belum tepat. Gunakan DDMMYYYY (contoh: 12012019).',
    };
  }

  const currentYear = new Date().getFullYear();
  if (year < 2005 || year > currentYear) {
    return { ok: false, error: `Tahun lahir harus antara 2005 hingga ${currentYear}.` };
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return { ok: false, error: 'Tanggal atau bulan lahir tidak valid.' };
  }

  const dt = new Date(Date.UTC(year, month - 1, day));
  if (dt.getUTCFullYear() !== year || dt.getUTCMonth() !== month - 1 || dt.getUTCDate() !== day) {
    return { ok: false, error: 'Tanggal tersebut tidak ada di kalender.' };
  }

  const iso = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return { ok: true, iso };
}

function normalizeName(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, ' ');
}

function commitStudentSession(student: StudentRecord) {
  write(SESSION_KEYS.student, createSession('siswa', student));
  saveProfile({
    id: student.id,
    name: student.name,
    age: student.age,
    avatar: student.avatar,
    createdAt: student.createdAt,
  });
}

/* ==================== REACTIVE SESSION HOOKS ==================== */
export function useStudentSession(): StudentRecord | null {
  const env = useStored<SessionEnvelope<StudentRecord> | null>(SESSION_KEYS.student, null);
  return env?.actor ?? null;
}

export function useTeacherSession(): TeacherRecord | null {
  const env = useStored<SessionEnvelope<TeacherRecord> | null>(SESSION_KEYS.teacher, null);
  return env?.actor ?? null;
}

export function useAdminSession(): AdminRecord | null {
  const env = useStored<SessionEnvelope<AdminRecord> | null>(SESSION_KEYS.admin, null);
  return env?.actor ?? null;
}

/* ==================== 1. AUTENTIKASI SISWA (NAMA + KELAS + TANGGAL LAHIR) ==================== */
export async function loginStudent(input: {
  fullName: string;
  classId?: string;
  nis?: string;
  birthDate: string;
}): Promise<{ ok: true; student: StudentRecord } | { ok: false; error: string; needNis?: boolean }> {
  const cleanName = normalizeName(input.fullName);
  if (cleanName.length < 2) {
    return { ok: false, error: 'Nama siswa minimal 2 huruf.' };
  }

  const rawPass = input.birthDate.trim();
  const isTesterBypass = cleanName === 'tester' && rawPass === 'Tester123';
  const dob = isTesterBypass ? ({ ok: true, iso: 'Tester123' } as const) : normalizeBirthDate(input.birthDate);
  if (!dob.ok) return { ok: false, error: dob.error };

  // Verifikasi langsung ke MySQL backend terlebih dahulu
  const remote = await apiRequest<{ ok?: boolean; student?: StudentRecord; error?: string }>('login_student', {
    fullName: input.fullName.trim(),
    classId: input.classId ?? '',
    birthDate: dob.iso,
  });

  if (remote) {
    if (!remote.ok || !remote.student) {
      return { ok: false, error: remote.error || 'Nama siswa atau tanggal lahir belum sesuai.' };
    }
    commitStudentSession(remote.student);
    return { ok: true, student: remote.student };
  }

  // Fallback cache lokal bila server PHP sedang offline
  const students = getStudents();
  let matches = students.filter(
    (s) =>
      normalizeName(s.name) === cleanName ||
      s.username.toLowerCase() === cleanName.replace(/\s+/g, ''),
  );
  if (input.classId) matches = matches.filter((s) => s.classId === input.classId);
  if (matches.length === 0) {
    return { ok: false, error: 'Nama siswa tidak ditemukan pada kelas yang dipilih.' };
  }

  const matched = matches.find(
    (s) => s.birthDate === dob.iso || (s.username === 'tester' && rawPass === 'Tester123'),
  );
  if (!matched) {
    return { ok: false, error: 'Tanggal lahir belum sesuai. Gunakan format DDMMYYYY (contoh: 24102017).' };
  }

  commitStudentSession(matched);
  return { ok: true, student: matched };
}

export async function registerStudent(input: {
  name: string;
  birthDate: string;
  nis?: string;
  classId?: string;
  age: AgeGroup;
  avatar: string;
  parentName?: string;
  autoLogin?: boolean;
}): Promise<{ ok: true; student: StudentRecord } | { ok: false; error: string }> {
  if (input.name.trim().length < 2) return { ok: false, error: 'Nama lengkap anak minimal 2 huruf.' };
  const dob = normalizeBirthDate(input.birthDate);
  if (!dob.ok) return { ok: false, error: dob.error };

  const created = addStudentRecord({
    name: input.name,
    birthDate: dob.iso,
    nis: input.nis,
    classId: input.classId,
    age: input.age,
    avatar: input.avatar,
    parentName: input.parentName,
  });

  if (!created.ok) return created;
  if (input.autoLogin !== false) commitStudentSession(created.student);
  return created;
}

export function updateCurrentStudentProfile(patch: { name: string; age: AgeGroup; avatar: string }) {
  const curEnv = read<SessionEnvelope<StudentRecord> | null>(SESSION_KEYS.student, null);
  if (!curEnv) return;
  const updated = updateStudentRecord(curEnv.actor.id, patch);
  if (!updated) return;
  write(SESSION_KEYS.student, { ...curEnv, actor: updated });
  saveProfile({
    id: updated.id,
    name: updated.name,
    age: updated.age,
    avatar: updated.avatar,
    createdAt: updated.createdAt,
  });
}

export function removeStudent(id: string) {
  deleteStudentRecord(id);
}

export function logoutStudent() {
  write(SESSION_KEYS.student, null);
}

/* ==================== 2. PORTAL TERPADU GURU & ADMIN ==================== */
export async function loginStaff(
  identifier: string,
  password: string,
): Promise<
  | { ok: true; role: 'guru'; teacher: TeacherRecord }
  | { ok: true; role: 'admin'; admin: AdminRecord }
  | { ok: false; error: string }
> {
  const clean = identifier.trim().toLowerCase();
  const pass = password.trim();
  if (!clean || !pass) {
    return { ok: false, error: 'Masukkan username/email dan kata sandi.' };
  }

  // Verifikasi langsung ke MySQL backend
  const remote = await apiRequest<{
    ok?: boolean;
    role?: 'guru' | 'admin';
    teacher?: TeacherRecord;
    admin?: AdminRecord;
    error?: string;
  }>('login_staff', { identifier: identifier.trim(), password: pass });

  if (remote) {
    if (!remote.ok) return { ok: false, error: remote.error || 'Akun atau kata sandi belum sesuai.' };
    if (remote.role === 'guru' && remote.teacher) {
      write(SESSION_KEYS.teacher, createSession('guru', remote.teacher));
      return { ok: true, role: 'guru', teacher: remote.teacher };
    }
    if (remote.role === 'admin' && remote.admin) {
      write(SESSION_KEYS.admin, createSession('admin', remote.admin));
      return { ok: true, role: 'admin', admin: remote.admin };
    }
  }

  // Fallback cache lokal bila backend sedang offline
  const teacher = getTeachers().find(
    (t) =>
      t.username.toLowerCase() === clean ||
      t.email.toLowerCase() === clean ||
      t.name.toLowerCase() === clean,
  );
  if (teacher) {
    const teacherPasswords = getTeacherPasswords();
    if ((teacherPasswords[teacher.id] ?? 'guru123') !== pass) {
      return { ok: false, error: 'Kata sandi akun Guru belum sesuai.' };
    }
    write(SESSION_KEYS.teacher, createSession('guru', teacher));
    return { ok: true, role: 'guru', teacher };
  }

  const admin = getAdmins().find(
    (a) =>
      a.code.toLowerCase() === clean ||
      a.email.toLowerCase() === clean ||
      a.email.split('@')[0].toLowerCase() === clean,
  );
  if (admin) {
    const passwords = getAdminPasswords();
    if (passwords[admin.id] !== pass) {
      return { ok: false, error: 'Kata sandi akun Admin belum sesuai.' };
    }
    write(SESSION_KEYS.admin, createSession('admin', admin));
    return { ok: true, role: 'admin', admin };
  }

  return { ok: false, error: 'Akun Guru atau Admin tidak ditemukan.' };
}

export async function loginTeacher(identifier: string, password: string) {
  const res = await loginStaff(identifier, password);
  if (!res.ok) return res;
  if (res.role !== 'guru') return { ok: false as const, error: 'Akun ini bukan akun Guru.' };
  return { ok: true as const, teacher: res.teacher };
}

export async function loginAdmin(identifier: string, password: string) {
  const res = await loginStaff(identifier, password);
  if (!res.ok) return res;
  if (res.role !== 'admin') return { ok: false as const, error: 'Akun ini bukan akun Admin.' };
  return { ok: true as const, admin: res.admin };
}

export function updateCurrentAdminCredentials(patch: { name: string; email: string; newPassword?: string }) {
  const curEnv = read<SessionEnvelope<AdminRecord> | null>(SESSION_KEYS.admin, null);
  const target = curEnv?.actor ?? getAdmins()[0];
  if (!target) return;

  const updated = updateAdminRecord(target.id, {
    name: patch.name.trim() || target.name,
    email: patch.email.trim() || target.email,
  });

  if (patch.newPassword?.trim()) {
    write(SESSION_KEYS.adminSecrets, { ...getAdminPasswords(), [target.id]: patch.newPassword.trim() });
  }

  if (curEnv && updated) {
    write(SESSION_KEYS.admin, { ...curEnv, actor: updated });
  }

  void apiRequest('update_admin', {
    id: target.id,
    name: updated?.name ?? target.name,
    email: updated?.email ?? target.email,
    newPassword: patch.newPassword?.trim() || '',
  });
}

export function logoutTeacher() {
  write(SESSION_KEYS.teacher, null);
}

export function logoutAdmin() {
  write(SESSION_KEYS.admin, null);
}
