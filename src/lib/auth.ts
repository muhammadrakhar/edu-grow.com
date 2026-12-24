/**
 * Compatibility bridge ke lapisan service bersih (`src/services/authService.ts` & `userService.ts`).
 * Memastikan seluruh modul lama tetap berjalan mulus sambil mendukung:
 * - Login Siswa (Nama Lengkap + opsional NIS + Tanggal Lahir ter-normalisasi YYYY-MM-DD)
 * - Login Guru (Wali Kelas & Guru Mapel)
 * - Multi-Akun Admin (3 akun: admin_1, admin_2, admin_3)
 */
import type { AgeGroup } from './store';
import type { AdminRecord, StudentRecord, TeacherRecord } from '../types/database';
import {
  loginAdmin,
  loginStaff,
  loginStudent,
  loginTeacher,
  logoutAdmin,
  logoutStudent,
  logoutTeacher,
  normalizeBirthDate,
  registerStudent,
  removeStudent,
  updateCurrentAdminCredentials,
  updateCurrentStudentProfile,
  useAdminSession,
  useStudentSession,
  useTeacherSession,
} from '../services/authService';
import { useAdmins, useStudents, useTeachers } from '../services/userService';

export type UserAccount = StudentRecord;
export type AdminAccount = AdminRecord;
export type TeacherAccount = TeacherRecord;

export {
  useStudentSession as useUserSession,
  useStudentSession,
  useTeacherSession,
  useAdminSession,
  useStudents as useUserAccounts,
  useTeachers,
  useAdmins as useAdminAccounts,
  normalizeBirthDate,
  loginStudent,
  registerStudent,
  loginTeacher,
  loginAdmin,
  loginStaff,
  loginAdmin as loginAdminAsync,
  logoutStudent as logoutUser,
  logoutStudent,
  logoutTeacher,
  logoutAdmin,
  updateCurrentStudentProfile as updateCurrentUserProfile,
  updateCurrentAdminCredentials as updateAdminCredentials,
  removeStudent as deleteUserAccount,
};

/** Wrapper kompatibilitas untuk form tambah siswa di Admin */
export async function registerUserAsync(input: {
  name: string;
  birthDate: string;
  nis?: string;
  classId?: string;
  age: AgeGroup;
  avatar: string;
  parentName?: string;
  autoLogin?: boolean;
}): Promise<{ ok: true; user: StudentRecord } | { ok: false; error: string }> {
  const res = await registerStudent(input);
  if (!res.ok) return res;
  return { ok: true, user: res.student };
}
