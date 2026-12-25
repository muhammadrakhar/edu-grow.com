/**
 * userService: Repository data Kelas, Mata Pelajaran, Siswa, Guru, dan Admin
 * SD Al Azhar 1 Bandar Lampung · Kelas 3 Abdullah · TA 2026/2027.
 * Terhubung langsung ke MySQL (`edugrow_db`) via `/api` (backend/api.php) dengan cache lokal reaktif.
 */
import { apiRequest } from '../lib/db';
import { read, savePeserta, uid, useStored, write, type AgeGroup, type Peserta } from '../lib/store';
import type { AdminRecord, ClassroomRecord, StudentRecord, SubjectRecord, TeacherRecord } from '../types/database';

export const REPO_KEYS = {
  students: 'eg.repo.students.v3',
  teachers: 'eg.repo.teachers.v3',
  admins: 'eg.repo.admins.v3',
  classrooms: 'eg.repo.classrooms.v3',
  subjects: 'eg.repo.subjects.v3',
} as const;

export const SEED_CLASSROOMS: ClassroomRecord[] = [
  { id: 'cls-3-abdullah', code: 'Kelas 3', name: 'Kelas 3 Abdullah', gradeLevel: 'SD Kelas 3', academicYear: '2026/2027' },
];

/** Urutan Mata Pelajaran — Salat Kids selalu prioritas #1 */
export const SEED_SUBJECTS: SubjectRecord[] = [
  { id: 'sub-salat', code: 'salat_kids', name: 'Salat Kids', moduleArea: 'shalat', displayOrder: 1, accentColor: '#0F766E', bgColor: '#CCFBF1', isActive: true },
  { id: 'sub-calistung', code: 'calistung', name: 'Calistung', moduleArea: 'calistung', displayOrder: 2, accentColor: '#15803D', bgColor: '#DCFCE7', isActive: true },
  { id: 'sub-ngaji', code: 'ngaji_kids', name: 'Ngaji Kids (Iqro)', moduleArea: 'ngaji', displayOrder: 3, accentColor: '#6D28D9', bgColor: '#EDE9FE', isActive: true },
  { id: 'sub-tahsin', code: 'tahsin', name: 'Tahsin Juz 30', moduleArea: 'tahsin', displayOrder: 4, accentColor: '#B45309', bgColor: '#FEF3C7', isActive: true },
];

const mkStudent = (
  nis: string,
  name: string,
  gender: 'L' | 'P',
  birthDate: string,
  parentName: string,
): StudentRecord => ({
  id: `s-${nis}`,
  nis,
  username: name.toLowerCase().replace(/[^a-z0-9]/g, ''),
  name,
  birthDate,
  classId: 'cls-3-abdullah',
  age: '8-9',
  avatar: gender === 'P' ? 'aisyah' : 'zidan',
  parentName: parentName || undefined,
  createdAt: '2026-07-09T08:00:00.000Z',
});

/** 25 Siswa Real — Data Murid Kelas 3 Abdullah · SD Al Azhar 1 Bandar Lampung */
export const SEED_STUDENTS: StudentRecord[] = [
  mkStudent('9664', 'Ahmad Kaivan Kareem', 'L', '2017-10-24', 'Tommy Anggoro'),
  mkStudent('9638', 'Assyifa Zaina Almahyra', 'P', '2018-04-12', 'Areisa Bidripa'),
  mkStudent('9639', 'Azka Zafira Khairunnisa', 'P', '2018-05-07', 'Agus Rojulih'),
  mkStudent('9641', 'Devandra Melviano Wahyudi', 'L', '2017-12-26', 'Peni Wahyudi'),
  mkStudent('9694', 'Fatih Zulfadli Riyantoro', 'L', '2017-11-19', 'Fresi Wantoro/Fitri Yani AM.Keb'),
  mkStudent('9615', 'Hanif Zaidan Ahmad', 'L', '2018-09-26', 'Edy Priyanto'),
  mkStudent('9618', 'Khanza Rizani Amaliah', 'P', '2018-08-19', 'Aprizal'),
  mkStudent('9617', 'Kinara hana Dahayu', 'P', '2018-08-06', 'Debby Kuncoro Wibowo,S.P'),
  mkStudent('9646', 'Micha adibah azqilla', 'P', '2017-07-25', 'Budi Utama Subing'),
  mkStudent('9834', 'Muhammad Daffa Febrian', 'L', '2018-02-02', 'Agil Latunda'),
  mkStudent('9647', 'Muhammad Firdan Diningrat', 'L', '2018-05-04', 'Aan Sastradiningrat'),
  mkStudent('9626', 'Muhammad Haikal Firdaus', 'L', '2017-12-09', 'Joni Efendi'),
  mkStudent('9699', 'Muhammad Hamizan Ihza Mahendra', 'L', '2018-02-22', 'Muhammad Suhendra,S H,M,H'),
  mkStudent('9650', 'Muhammad Khoirul Umam', 'L', '2018-04-14', 'Gunadi'),
  mkStudent('9627', 'Nafisya Khanza Shanum', 'P', '2017-10-14', 'Agus Setiawan'),
  mkStudent('9628', 'Narendra Faeyza Rahmat', 'L', '2017-10-19', 'Deru Eko Wibowo'),
  mkStudent('9652', 'Nayara Raju Ahmad', 'P', '2017-04-26', 'Ahmad Arrafiq'),
  mkStudent('9653', 'Quinsha Haneen Akira', 'P', '2017-09-29', 'Hendro Apriyanto'),
  mkStudent('9654', 'Salma azzahra', 'P', '2018-09-29', 'Ega Budiman'),
  mkStudent('9676', 'Shazfa Nahla Hendrawan', 'P', '2018-03-09', 'Robby Hendrawan'),
  mkStudent('9632', 'Syaffira Shanum Azzahra', 'P', '2017-09-13', 'Novalian Candra'),
  mkStudent('9656', 'Syahdan', 'L', '2017-05-07', 'Hurairo'),
  mkStudent('9678', 'Teuku Shakeel El Firaas Rafisqy', 'L', '2018-04-18', 'Mawardi'),
  mkStudent('9679', 'Triqizia Tania Khourunisa', 'P', '2018-01-01', ''),
  mkStudent('9680', 'Yahya Asy Syafi Arifin', 'L', '2018-05-23', 'Johar Arifin'),
  {
    id: 's-tester',
    nis: '0000',
    username: 'tester',
    name: 'TESTER',
    birthDate: '2018-01-01',
    classId: 'cls-3-abdullah',
    age: '8-9',
    avatar: 'zidan',
    parentName: 'Akun Uji Coba',
    createdAt: '2026-07-09T08:00:00.000Z',
  },
];

/** Guru Real: 1 Wali Kelas (SRI RAHAYU, S.Pd) & 1 Guru Mapel (PAK ZAINAL) */
export const SEED_TEACHERS: TeacherRecord[] = [
  {
    id: 't-wali-3',
    nip: '198302102006071155',
    username: 'srirahayu',
    email: 'srirahayu@alazhar1.sch.id',
    name: 'SRI RAHAYU, S.Pd',
    scope: 'wali_kelas',
    scopeLabel: 'Wali Kelas 3 Abdullah',
    homeroomClassId: 'cls-3-abdullah',
    assignedClassIds: ['cls-3-abdullah'],
    subjectIds: ['sub-salat', 'sub-calistung', 'sub-ngaji', 'sub-tahsin'],
    avatar: 'aisyah',
    createdAt: '2026-07-09T08:00:00.000Z',
  },
  {
    id: 't-mapel-zainal',
    nip: '198505122010011002',
    username: 'pakzainal',
    email: 'zainal@alazhar1.sch.id',
    name: 'PAK ZAINAL',
    scope: 'guru_mapel',
    scopeLabel: 'Guru Mapel · Kelas 3',
    assignedClassIds: ['cls-3-abdullah'],
    subjectIds: ['sub-salat', 'sub-ngaji', 'sub-calistung', 'sub-tahsin'],
    avatar: 'zidan',
    createdAt: '2026-07-09T08:00:00.000Z',
  },
];

/** 1 Akun Admin Utama */
export const SEED_ADMINS: AdminRecord[] = [
  {
    id: 'adm-1',
    code: 'admin',
    email: 'admin@edugrow.id',
    name: 'Anindita Cahyani, S.Pd.',
    roleTitle: 'Admin & Pengelola EduGrow',
    tier: 'super_admin',
    badgeLabel: 'Admin Utama',
  },
];

export const useClassrooms = () => useStored<ClassroomRecord[]>(REPO_KEYS.classrooms, SEED_CLASSROOMS);
export const useSubjects = () => useStored<SubjectRecord[]>(REPO_KEYS.subjects, SEED_SUBJECTS);
export const useStudents = () => useStored<StudentRecord[]>(REPO_KEYS.students, SEED_STUDENTS);
export const useTeachers = () => useStored<TeacherRecord[]>(REPO_KEYS.teachers, SEED_TEACHERS);
export const useAdmins = () => useStored<AdminRecord[]>(REPO_KEYS.admins, SEED_ADMINS);

export function getClassrooms(): ClassroomRecord[] {
  return read<ClassroomRecord[]>(REPO_KEYS.classrooms, SEED_CLASSROOMS);
}

export function getSubjects(): SubjectRecord[] {
  return [...read<SubjectRecord[]>(REPO_KEYS.subjects, SEED_SUBJECTS)].sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getStudents(): StudentRecord[] {
  return read<StudentRecord[]>(REPO_KEYS.students, SEED_STUDENTS);
}

export function getStudentsByClass(classId: string): StudentRecord[] {
  return getStudents().filter((s) => s.classId === classId);
}

export function getTeachers(): TeacherRecord[] {
  return read<TeacherRecord[]>(REPO_KEYS.teachers, SEED_TEACHERS);
}

export function getAdmins(): AdminRecord[] {
  return read<AdminRecord[]>(REPO_KEYS.admins, SEED_ADMINS);
}

export function generateNextNis(): string {
  const list = getStudents();
  const nums = list.map((s) => parseInt(s.nis, 10)).filter((n) => !Number.isNaN(n));
  const max = nums.length ? Math.max(...nums) : 9680;
  return String(max + 1);
}

export function addStudentRecord(input: {
  name: string;
  birthDate: string;
  nis?: string;
  classId?: string;
  age: AgeGroup;
  avatar: string;
  parentName?: string;
}): { ok: true; student: StudentRecord } | { ok: false; error: string } {
  const list = getStudents();
  const nis = (input.nis?.trim() || generateNextNis()).replace(/\s+/g, '');

  if (list.some((s) => s.nis.toLowerCase() === nis.toLowerCase())) {
    return { ok: false, error: `NIS ${nis} sudah terdaftar untuk siswa lain.` };
  }

  const slug = input.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
  const student: StudentRecord = {
    id: `s-${uid()}`,
    nis,
    username: slug || `siswa${nis}`,
    name: input.name.trim(),
    birthDate: input.birthDate,
    classId: input.classId || getClassrooms()[0]?.id || 'cls-3-abdullah',
    age: input.age,
    avatar: input.avatar || 'zidan',
    parentName: input.parentName?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  write(REPO_KEYS.students, [student, ...list]);
  void apiRequest('save_student', { student });
  return { ok: true, student };
}

export function updateStudentRecord(
  id: string,
  patch: Partial<Pick<StudentRecord, 'name' | 'nis' | 'birthDate' | 'classId' | 'age' | 'avatar' | 'parentName'>>,
): StudentRecord | null {
  const list = getStudents();
  const existing = list.find((s) => s.id === id);
  if (!existing) return null;
  const updated: StudentRecord = { ...existing, ...patch };
  write(REPO_KEYS.students, list.map((s) => (s.id === id ? updated : s)));
  void apiRequest('save_student', { student: updated });
  return updated;
}

export function deleteStudentRecord(id: string) {
  write(REPO_KEYS.students, getStudents().filter((s) => s.id !== id));
  savePeserta(read<Peserta[]>('eg.peserta', []).filter((p) => p.id !== id));
  void apiRequest('delete_student', { id });
}

export function updateAdminRecord(id: string, patch: Partial<Pick<AdminRecord, 'name' | 'email' | 'roleTitle'>>) {
  const list = getAdmins();
  const next = list.map((a) => (a.id === id ? { ...a, ...patch } : a));
  write(REPO_KEYS.admins, next);
  return next.find((a) => a.id === id) ?? null;
}

/* ==================== CRUD GURU (WALI KELAS & GURU MAPEL) ==================== */
export function addTeacherRecord(input: {
  name: string;
  username: string;
  email: string;
  nip?: string;
  scope: TeacherRecord['scope'];
  homeroomClassId?: string;
  assignedClassIds: string[];
  subjectIds: string[];
  avatar?: string;
  password?: string;
}): { ok: true; teacher: TeacherRecord } | { ok: false; error: string } {
  const list = getTeachers();
  const cleanUser = input.username.trim().toLowerCase().replace(/\s+/g, '');
  const cleanEmail = input.email.trim().toLowerCase();

  if (input.name.trim().length < 2) return { ok: false, error: 'Nama guru minimal 2 karakter.' };
  if (!cleanUser) return { ok: false, error: 'Username guru wajib diisi.' };
  if (list.some((t) => t.username.toLowerCase() === cleanUser || (cleanEmail && t.email.toLowerCase() === cleanEmail))) {
    return { ok: false, error: 'Username atau email guru sudah digunakan.' };
  }

  const classrooms = getClassrooms();
  const subjects = getSubjects();
  const homeroomClass = input.scope === 'wali_kelas'
    ? classrooms.find((c) => c.id === input.homeroomClassId) ?? classrooms[0]
    : undefined;

  const assignedClassIds =
    input.scope === 'wali_kelas' && homeroomClass
      ? Array.from(new Set([homeroomClass.id, ...input.assignedClassIds]))
      : input.assignedClassIds.length
        ? input.assignedClassIds
        : classrooms.slice(0, 1).map((c) => c.id);

  const subjectIds =
    input.scope === 'wali_kelas'
      ? subjects.map((s) => s.id)
      : input.subjectIds.length
        ? input.subjectIds
        : [subjects[0]?.id ?? 'sub-salat'];

  const scopeLabel =
    input.scope === 'wali_kelas'
      ? `Wali ${homeroomClass?.name ?? 'Kelas'}`
      : `Guru Mapel · ${subjects.filter((s) => subjectIds.includes(s.id)).map((s) => s.name).slice(0, 2).join(' & ') || 'Umum'}`;

  const teacher: TeacherRecord = {
    id: `t-${uid()}`,
    nip: input.nip?.trim() || '',
    username: cleanUser,
    email: cleanEmail || `${cleanUser}@alazhar1.sch.id`,
    name: input.name.trim(),
    scope: input.scope,
    scopeLabel,
    homeroomClassId: input.scope === 'wali_kelas' ? homeroomClass?.id : undefined,
    assignedClassIds,
    subjectIds,
    avatar: input.avatar || 'aisyah',
    createdAt: new Date().toISOString(),
  };

  write(REPO_KEYS.teachers, [teacher, ...list]);
  void apiRequest('save_teacher', { teacher, password: input.password || '' });
  return { ok: true, teacher };
}

export function updateTeacherRecord(
  id: string,
  patch: Partial<Pick<TeacherRecord, 'name' | 'username' | 'email' | 'nip' | 'scope' | 'homeroomClassId' | 'assignedClassIds' | 'subjectIds' | 'avatar'>>,
  password?: string,
): { ok: true; teacher: TeacherRecord } | { ok: false; error: string } {
  const list = getTeachers();
  const existing = list.find((t) => t.id === id);
  if (!existing) return { ok: false, error: 'Data guru tidak ditemukan.' };

  const nextUsername = (patch.username ?? existing.username).trim().toLowerCase().replace(/\s+/g, '');
  const nextEmail = (patch.email ?? existing.email).trim().toLowerCase();
  if (list.some((t) => t.id !== id && (t.username.toLowerCase() === nextUsername || t.email.toLowerCase() === nextEmail))) {
    return { ok: false, error: 'Username atau email sudah dipakai akun guru lain.' };
  }

  const classrooms = getClassrooms();
  const subjects = getSubjects();
  const nextScope = patch.scope ?? existing.scope;
  const nextHomeroomId = nextScope === 'wali_kelas' ? patch.homeroomClassId ?? existing.homeroomClassId ?? classrooms[0]?.id : undefined;
  const homeroomClass = nextHomeroomId ? classrooms.find((c) => c.id === nextHomeroomId) : undefined;
  const nextSubjects = nextScope === 'wali_kelas' ? subjects.map((s) => s.id) : (patch.subjectIds ?? existing.subjectIds);
  const nextAssigned =
    nextScope === 'wali_kelas' && nextHomeroomId
      ? Array.from(new Set([nextHomeroomId, ...(patch.assignedClassIds ?? existing.assignedClassIds)]))
      : (patch.assignedClassIds ?? existing.assignedClassIds);

  const scopeLabel =
    nextScope === 'wali_kelas'
      ? `Wali ${homeroomClass?.name ?? 'Kelas'}`
      : `Guru Mapel · ${subjects.filter((s) => nextSubjects.includes(s.id)).map((s) => s.name).slice(0, 2).join(' & ') || 'Umum'}`;

  const updated: TeacherRecord = {
    ...existing,
    ...patch,
    username: nextUsername,
    email: nextEmail,
    scope: nextScope,
    scopeLabel,
    homeroomClassId: nextHomeroomId,
    assignedClassIds: nextAssigned,
    subjectIds: nextSubjects,
  };

  write(REPO_KEYS.teachers, list.map((t) => (t.id === id ? updated : t)));
  void apiRequest('save_teacher', { teacher: updated, password: password || '' });
  return { ok: true, teacher: updated };
}

export function deleteTeacherRecord(id: string) {
  write(REPO_KEYS.teachers, getTeachers().filter((t) => t.id !== id));
  void apiRequest('delete_teacher', { id });
}

/* ==================== CRUD KELAS & ANGGOTA SISWA ==================== */
export function addClassroomRecord(input: {
  code: string;
  name: string;
  gradeLevel: string;
  academicYear: string;
}): { ok: true; classroom: ClassroomRecord } | { ok: false; error: string } {
  const list = getClassrooms();
  const code = input.code.trim();
  const name = input.name.trim();
  if (!code || !name) return { ok: false, error: 'Kode kelas dan nama kelas wajib diisi.' };
  if (list.some((c) => c.code.toLowerCase() === code.toLowerCase())) {
    return { ok: false, error: `Kode kelas ${code} sudah ada.` };
  }
  const classroom: ClassroomRecord = {
    id: `cls-${uid()}`,
    code,
    name,
    gradeLevel: input.gradeLevel.trim() || 'SD Kelas 3',
    academicYear: input.academicYear.trim() || '2026/2027',
  };
  write(REPO_KEYS.classrooms, [...list, classroom]);
  void apiRequest('save_classroom', { classroom });
  return { ok: true, classroom };
}

export function updateClassroomRecord(
  id: string,
  patch: Partial<Pick<ClassroomRecord, 'code' | 'name' | 'gradeLevel' | 'academicYear'>>,
): ClassroomRecord | null {
  const list = getClassrooms();
  const existing = list.find((c) => c.id === id);
  if (!existing) return null;
  const updated: ClassroomRecord = {
    ...existing,
    ...patch,
    code: (patch.code ?? existing.code).trim(),
    name: (patch.name ?? existing.name).trim(),
  };
  write(REPO_KEYS.classrooms, list.map((c) => (c.id === id ? updated : c)));
  void apiRequest('save_classroom', { classroom: updated });
  return updated;
}

export function deleteClassroomRecord(id: string): { ok: true } | { ok: false; error: string } {
  const list = getClassrooms();
  if (list.length <= 1) return { ok: false, error: 'Minimal harus ada 1 kelas aktif di sistem.' };
  const fallback = list.find((c) => c.id !== id)!;
  write(REPO_KEYS.classrooms, list.filter((c) => c.id !== id));
  write(REPO_KEYS.students, getStudents().map((s) => (s.classId === id ? { ...s, classId: fallback.id } : s)));
  void apiRequest('delete_classroom', { id, fallbackId: fallback.id });
  return { ok: true };
}

export function setClassroomStudents(classId: string, selectedStudentIds: string[]) {
  const selected = new Set(selectedStudentIds);
  const classrooms = getClassrooms();
  const fallbackClassId = classrooms.find((c) => c.id !== classId)?.id ?? classId;

  const next = getStudents().map((s) => {
    if (selected.has(s.id)) return s.classId === classId ? s : { ...s, classId };
    if (s.classId === classId && fallbackClassId !== classId) return { ...s, classId: fallbackClassId };
    return s;
  });
  write(REPO_KEYS.students, next);
  void apiRequest('set_classroom_students', { classId, studentIds: selectedStudentIds });
}

export function assignHomeroomTeacher(classId: string, teacherId: string) {
  const cls = getClassrooms().find((c) => c.id === classId);
  if (!cls) return;
  const list = getTeachers().map((t) => {
    if (t.id === teacherId) {
      const updated: TeacherRecord = {
        ...t,
        scope: 'wali_kelas',
        homeroomClassId: classId,
        assignedClassIds: Array.from(new Set([classId, ...t.assignedClassIds])),
        scopeLabel: `Wali ${cls.name}`,
      };
      void apiRequest('save_teacher', { teacher: updated });
      return updated;
    }
    if (t.homeroomClassId === classId) {
      const cleared: TeacherRecord = { ...t, homeroomClassId: undefined };
      void apiRequest('save_teacher', { teacher: cleared });
      return cleared;
    }
    return t;
  });
  write(REPO_KEYS.teachers, list);
}
