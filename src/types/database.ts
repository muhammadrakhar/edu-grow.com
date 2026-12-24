/**
 * Kontrak tipe TypeScript yang selaras 1:1 dengan `database/schema.sql`.
 */
import type { AgeGroup, Area, Module } from '../lib/store';
import type { IconName } from '../components/Icon';
import type { PlaceKind } from '../components/PlaceArt';

export type ActorRole = 'siswa' | 'guru' | 'admin';
export type TeacherScope = 'wali_kelas' | 'guru_mapel';
export type AdminTier = 'super_admin' | 'academic_admin' | 'content_admin';
export type GradePredicate = 'A' | 'B' | 'C' | 'D';

export interface ClassroomRecord {
  id: string;
  code: string;
  name: string;
  gradeLevel: string;
  academicYear: string;
}

export interface SubjectRecord {
  id: string;
  code: string;
  name: string;
  moduleArea: Module['category'];
  displayOrder: number;
  accentColor: string;
  bgColor: string;
  isActive: boolean;
}

export interface StudentRecord {
  id: string;
  nis: string;
  username: string;
  name: string; // Nama Lengkap siswa (digunakan untuk login)
  birthDate: string; // Format standar YYYY-MM-DD (di produksi: diverifikasi via hash di server)
  classId: string;
  age: AgeGroup;
  avatar: string;
  parentName?: string;
  iqroLevel?: number;
  createdAt: string;
}

export interface TeacherRecord {
  id: string;
  nip: string;
  username: string;
  email: string;
  name: string;
  scope: TeacherScope;
  scopeLabel: string;
  homeroomClassId?: string;
  assignedClassIds: string[];
  subjectIds: string[];
  avatar: string;
  createdAt: string;
}

export interface AdminRecord {
  id: string;
  code: 'admin_1' | 'admin_2' | 'admin_3' | string;
  email: string;
  name: string;
  roleTitle: string;
  tier: AdminTier;
  badgeLabel: string;
}

export interface GradeRecord {
  id: string;
  studentId: string;
  classId: string;
  subjectId: string;
  semester: string;
  score: number; // 0-100
  predicate: GradePredicate;
  teacherNote: string;
  updatedBy: string;
  updatedByName: string;
  updatedAt: string;
}

export interface SessionEnvelope<T> {
  token: string;
  role: ActorRole;
  issuedAt: string;
  expiresAt: string;
  actor: T;
}

export interface NavMenuItem {
  id: string;
  to: string;
  label: string;
  icon: IconName;
  zone: string;
  public?: boolean;
  priority: number;
}

export interface FeatureStop {
  kind: PlaceKind;
  icon: IconName;
  to: string;
  name: string;
  hint: string;
  tag: string;
  color: string;
  deep: string;
  tint: string;
  ring: number;
  say: string;
}

export interface FilterTabOption<T extends string = string> {
  v: T;
  label: string;
}

export type RaportAreaFilter = 'semua' | Area;
