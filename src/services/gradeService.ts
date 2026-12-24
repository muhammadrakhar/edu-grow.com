/**
 * gradeService: Layanan manajemen nilai siswa untuk Guru Mapel & Wali Kelas.
 * Terhubung ke cache lokal (`eg.grades.v1`) dan siap di-wire ke `API_ENDPOINTS.grades.*`.
 */
import { apiRequest } from '../lib/db';
import { read, uid, useStored, write } from '../lib/store';
import type {
  AdminRecord,
  GradePredicate,
  GradeRecord,
  StudentRecord,
  SubjectRecord,
  TeacherRecord,
} from '../types/database';
import { getStudentsByClass, getSubjects } from './userService';

export const GRADE_KEY = 'eg.repo.grades.v3';
export const ACTIVE_SEMESTER = '2026-Ganjil';

const SEED_GRADES: GradeRecord[] = [];

export const useGrades = () => useStored<GradeRecord[]>(GRADE_KEY, SEED_GRADES);

export function getGrades(): GradeRecord[] {
  return read<GradeRecord[]>(GRADE_KEY, SEED_GRADES);
}

export function computePredicate(score: number): GradePredicate {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  return 'D';
}

export function predicateLabel(p: GradePredicate): string {
  switch (p) {
    case 'A':
      return 'Sangat Baik';
    case 'B':
      return 'Baik';
    case 'C':
      return 'Cukup';
    default:
      return 'Perlu Bimbingan';
  }
}

export function validateScore(raw: string | number): { ok: true; score: number } | { ok: false; error: string } {
  const num = typeof raw === 'number' ? raw : Number(String(raw).trim());
  if (String(raw).trim() === '' || Number.isNaN(num)) {
    return { ok: false, error: 'Nilai wajib berupa angka 0–100.' };
  }
  if (!Number.isFinite(num) || num < 0 || num > 100) {
    return { ok: false, error: 'Rentang nilai harus antara 0 sampai 100.' };
  }
  return { ok: true, score: Math.round(num) };
}

export function canTeacherEditGrade(teacher: TeacherRecord, classId: string, subjectId: string): boolean {
  if (teacher.scope === 'wali_kelas') {
    return teacher.homeroomClassId === classId;
  }
  return teacher.assignedClassIds.includes(classId) && teacher.subjectIds.includes(subjectId);
}

function isAdminActor(actor: TeacherRecord | AdminRecord): actor is AdminRecord {
  return 'tier' in actor;
}

export async function upsertGrade(
  input: {
    studentId: string;
    classId: string;
    subjectId: string;
    score: string | number;
    teacherNote: string;
    semester?: string;
  },
  actor: TeacherRecord | AdminRecord,
): Promise<{ ok: true; grade: GradeRecord } | { ok: false; error: string }> {
  if (!isAdminActor(actor) && !canTeacherEditGrade(actor, input.classId, input.subjectId)) {
    return { ok: false, error: 'Anda tidak memiliki izin mengedit nilai untuk kelas atau mata pelajaran ini.' };
  }

  const parsed = validateScore(input.score);
  if (!parsed.ok) return parsed;

  const semester = input.semester || ACTIVE_SEMESTER;
  const list = getGrades();
  const existing = list.find(
    (g) => g.studentId === input.studentId && g.subjectId === input.subjectId && g.semester === semester,
  );

  const record: GradeRecord = {
    id: existing?.id ?? `grd-${uid()}`,
    studentId: input.studentId,
    classId: input.classId,
    subjectId: input.subjectId,
    semester,
    score: parsed.score,
    predicate: computePredicate(parsed.score),
    teacherNote: input.teacherNote.trim(),
    updatedBy: actor.id,
    updatedByName: actor.name,
    updatedAt: new Date().toISOString(),
  };

  const next = existing ? list.map((g) => (g.id === existing.id ? record : g)) : [record, ...list];
  write(GRADE_KEY, next);
  void apiRequest('upsert_grade', { grade: record });
  return { ok: true, grade: record };
}

/**
 * Pencatatan otomatis skor latihan siswa (Salat Kids: Kamera AI + Mic, atau Tahsin: Mic)
 * ke layanan nilai/raport kelas (`gradeService`) tanpa menimpa catatan manual guru bila tidak diperlukan.
 */
export async function recordFeaturePracticeGrade(input: {
  studentId: string;
  classId?: string;
  subjectId: 'sub-salat' | 'sub-tahsin' | 'sub-calistung' | 'sub-ngaji';
  score: number;
  note: string;
  semester?: string;
}): Promise<GradeRecord> {
  const semester = input.semester || ACTIVE_SEMESTER;
  const safeScore = Math.max(0, Math.min(100, Math.round(input.score)));
  const list = getGrades();
  const existing = list.find(
    (g) => g.studentId === input.studentId && g.subjectId === input.subjectId && g.semester === semester,
  );

  // Jika guru/admin sudah mengisi nilai manual, simpan nilai terbaik/terbaru yang terukur
  const finalScore =
    existing && existing.updatedBy !== 'system-ai'
      ? Math.round(existing.score * 0.6 + safeScore * 0.4)
      : safeScore;

  const record: GradeRecord = {
    id: existing?.id ?? `grd-${uid()}`,
    studentId: input.studentId,
    classId: input.classId || existing?.classId || 'cls-3-abdullah',
    subjectId: input.subjectId,
    semester,
    score: finalScore,
    predicate: computePredicate(finalScore),
    teacherNote: existing?.teacherNote && existing.updatedBy !== 'system-ai'
      ? `${existing.teacherNote} | ${input.note}`
      : input.note,
    updatedBy: existing?.updatedBy && existing.updatedBy !== 'system-ai' ? existing.updatedBy : 'system-ai',
    updatedByName:
      existing?.updatedByName && existing.updatedBy !== 'system-ai'
        ? existing.updatedByName
        : 'Evaluasi Interaktif EduGrow',
    updatedAt: new Date().toISOString(),
  };

  const next = existing ? list.map((g) => (g.id === existing.id ? record : g)) : [record, ...list];
  write(GRADE_KEY, next);
  void apiRequest('upsert_grade', { grade: record });
  return record;
}

export interface ClassRecapRow {
  student: StudentRecord;
  scoresBySubject: Record<string, GradeRecord | undefined>;
  filledCount: number;
  totalSubjects: number;
  average: number;
  predicate: GradePredicate | null;
  status: 'Lengkap' | 'Sebagian' | 'Belum Ada Nilai';
}

export function buildClassRecap(
  classId: string,
  grades: GradeRecord[],
  subjects: SubjectRecord[] = getSubjects(),
  semester = ACTIVE_SEMESTER,
): ClassRecapRow[] {
  const students = getStudentsByClass(classId);
  const activeSubjects = [...subjects].filter((s) => s.isActive).sort((a, b) => a.displayOrder - b.displayOrder);

  return students.map((student) => {
    const scoresBySubject: Record<string, GradeRecord | undefined> = {};
    let sum = 0;
    let filledCount = 0;

    for (const sub of activeSubjects) {
      const found = grades.find(
        (g) => g.studentId === student.id && g.subjectId === sub.id && g.semester === semester,
      );
      scoresBySubject[sub.id] = found;
      if (found) {
        sum += found.score;
        filledCount += 1;
      }
    }

    const average = filledCount > 0 ? Math.round(sum / filledCount) : 0;
    const status: ClassRecapRow['status'] =
      filledCount === 0 ? 'Belum Ada Nilai' : filledCount >= activeSubjects.length ? 'Lengkap' : 'Sebagian';

    return {
      student,
      scoresBySubject,
      filledCount,
      totalSubjects: activeSubjects.length,
      average,
      predicate: filledCount > 0 ? computePredicate(average) : null,
      status,
    };
  });
}
