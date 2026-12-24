import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { AvatarArt, AVATAR_LIST } from '../components/ArtBadges';
import {
  logoutTeacher,
  normalizeBirthDate,
  registerStudent,
  useTeacherSession,
} from '../services/authService';
import {
  updateStudentRecord,
  useClassrooms,
  useStudents,
  useSubjects,
} from '../services/userService';
import {
  ACTIVE_SEMESTER,
  buildClassRecap,
  computePredicate,
  predicateLabel,
  upsertGrade,
  useGrades,
  validateScore,
} from '../services/gradeService';
import type { AgeGroup } from '../lib/store';
import '../styles/admin.css';

type GuruTab = 'nilai' | 'rekap' | 'siswa';
type RowStatus = { state: 'idle' | 'saving' | 'saved' | 'error'; message?: string };

const AGE_OPTS: AgeGroup[] = ['4-5', '6-7', '8-9'];

export default function GuruDashboard() {
  const teacher = useTeacherSession();
  const nav = useNavigate();
  const classrooms = useClassrooms();
  const allSubjects = useSubjects();
  const allStudents = useStudents();
  const allGrades = useGrades();

  const isWali = teacher?.scope === 'wali_kelas';

  const allowedClasses = useMemo(() => {
    if (!teacher) return [];
    return classrooms.filter((c) => teacher.assignedClassIds.includes(c.id));
  }, [classrooms, teacher]);

  const sortedSubjects = useMemo(
    () => [...allSubjects].filter((s) => s.isActive).sort((a, b) => a.displayOrder - b.displayOrder),
    [allSubjects],
  );

  const allowedSubjects = useMemo(() => {
    if (!teacher) return [];
    if (teacher.scope === 'wali_kelas') return sortedSubjects;
    return sortedSubjects.filter((s) => teacher.subjectIds.includes(s.id));
  }, [sortedSubjects, teacher]);

  const [activeTab, setActiveTab] = useState<GuruTab>('nilai');
  const [selectedClassId, setSelectedClassId] = useState<string>(
    () => teacher?.homeroomClassId || allowedClasses[0]?.id || classrooms[0]?.id || 'cls-1a',
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    () => allowedSubjects[0]?.id || 'sub-salat',
  );
  const [search, setSearch] = useState('');
  const [directoryClassFilter, setDirectoryClassFilter] = useState<string>('all');
  const [directorySearch, setDirectorySearch] = useState('');

  // Draft map keyed by `${studentId}::${subjectId}`
  const [drafts, setDrafts] = useState<Record<string, { score: string; note: string }>>({});
  const [rowStatus, setRowStatus] = useState<Record<string, RowStatus>>({});
  const [globalToast, setGlobalToast] = useState('');

  // Wali Kelas: tambah / edit siswa
  const [addingStudent, setAddingStudent] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [sName, setSName] = useState('');
  const [sNis, setSNis] = useState('');
  const [sBirthDate, setSBirthDate] = useState('');
  const [sAge, setSAge] = useState<AgeGroup>('6-7');
  const [sParent, setSParent] = useState('');
  const [sAvatar, setSAvatar] = useState('zidan');
  const [studentMsg, setStudentMsg] = useState('');

  if (!teacher) return null;

  const effectiveClassId = allowedClasses.some((c) => c.id === selectedClassId)
    ? selectedClassId
    : allowedClasses[0]?.id || '';

  const effectiveSubjectId = allowedSubjects.some((s) => s.id === selectedSubjectId)
    ? selectedSubjectId
    : allowedSubjects[0]?.id || '';

  const activeClass = classrooms.find((c) => c.id === effectiveClassId);
  const activeSubject = sortedSubjects.find((s) => s.id === effectiveSubjectId);

  const classStudents = allStudents.filter((s) => s.classId === effectiveClassId);
  const filteredStudents = classStudents.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q);
  });

  // Daftar murid yang diampu oleh Guru Mapel (lintas semua kelas yang di-assign)
  const mapelDirectoryStudents = allStudents.filter((s) => {
    if (!allowedClasses.some((c) => c.id === s.classId)) return false;
    if (directoryClassFilter !== 'all' && s.classId !== directoryClassFilter) return false;
    const q = directorySearch.trim().toLowerCase();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q);
  });

  const jumpToStudentGrade = (student: (typeof allStudents)[number]) => {
    setSelectedClassId(student.classId);
    setSearch(student.name);
    setActiveTab('nilai');
  };

  const recapRows = useMemo(
    () => buildClassRecap(teacher.homeroomClassId || effectiveClassId, allGrades, sortedSubjects, ACTIVE_SEMESTER),
    [teacher.homeroomClassId, effectiveClassId, allGrades, sortedSubjects],
  );

  const getDraft = (studentId: string, subjectId: string) => {
    const key = `${studentId}::${subjectId}`;
    if (drafts[key]) return drafts[key];
    const existing = allGrades.find(
      (g) => g.studentId === studentId && g.subjectId === subjectId && g.semester === ACTIVE_SEMESTER,
    );
    return {
      score: existing ? String(existing.score) : '',
      note: existing?.teacherNote ?? '',
    };
  };

  const setDraft = (studentId: string, subjectId: string, patch: Partial<{ score: string; note: string }>) => {
    const key = `${studentId}::${subjectId}`;
    const current = getDraft(studentId, subjectId);
    setDrafts((prev) => ({ ...prev, [key]: { ...current, ...patch } }));
    setRowStatus((prev) => ({ ...prev, [key]: { state: 'idle' } }));
  };

  const handleSaveRow = async (studentId: string) => {
    const key = `${studentId}::${effectiveSubjectId}`;
    const d = getDraft(studentId, effectiveSubjectId);
    setRowStatus((prev) => ({ ...prev, [key]: { state: 'saving' } }));

    const res = await upsertGrade(
      {
        studentId,
        classId: effectiveClassId,
        subjectId: effectiveSubjectId,
        score: d.score,
        teacherNote: d.note,
      },
      teacher,
    );

    if (!res.ok) {
      setRowStatus((prev) => ({ ...prev, [key]: { state: 'error', message: res.error } }));
      return;
    }

    setRowStatus((prev) => ({
      ...prev,
      [key]: { state: 'saved', message: `Tersimpan (${res.grade.score} · ${res.grade.predicate})` },
    }));
  };

  const handleSaveAllDirty = async () => {
    let savedCount = 0;
    let errCount = 0;

    for (const st of filteredStudents) {
      const key = `${st.id}::${effectiveSubjectId}`;
      const d = drafts[key];
      if (!d || d.score.trim() === '') continue;
      const res = await upsertGrade(
        {
          studentId: st.id,
          classId: effectiveClassId,
          subjectId: effectiveSubjectId,
          score: d.score,
          teacherNote: d.note,
        },
        teacher,
      );
      if (res.ok) {
        savedCount += 1;
        setRowStatus((prev) => ({
          ...prev,
          [key]: { state: 'saved', message: `Tersimpan (${res.grade.score} · ${res.grade.predicate})` },
        }));
      } else {
        errCount += 1;
        setRowStatus((prev) => ({ ...prev, [key]: { state: 'error', message: res.error } }));
      }
    }

    if (savedCount > 0 || errCount > 0) {
      setGlobalToast(
        errCount === 0
          ? `${savedCount} data nilai ${activeSubject?.name ?? ''} berhasil disimpan.`
          : `${savedCount} nilai disimpan, ${errCount} baris perlu diperbaiki.`,
      );
    }
  };

  const openAddStudent = () => {
    setEditingStudentId(null);
    setSName('');
    setSNis('');
    setSBirthDate('');
    setSAge('6-7');
    setSParent('');
    setSAvatar('zidan');
    setAddingStudent(true);
    setStudentMsg('');
  };

  const openEditStudent = (st: (typeof allStudents)[number]) => {
    setEditingStudentId(st.id);
    setSName(st.name);
    setSNis(st.nis);
    setSBirthDate(st.birthDate);
    setSAge(st.age);
    setSParent(st.parentName ?? '');
    setSAvatar(st.avatar);
    setAddingStudent(true);
    setStudentMsg('');
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const dob = normalizeBirthDate(sBirthDate);
    if (!dob.ok) {
      setStudentMsg(dob.error);
      return;
    }

    if (editingStudentId) {
      updateStudentRecord(editingStudentId, {
        name: sName.trim(),
        nis: sNis.trim(),
        birthDate: dob.iso,
        age: sAge,
        parentName: sParent.trim() || undefined,
        avatar: sAvatar,
      });
      setStudentMsg(`Data siswa ${sName.trim()} berhasil diperbarui.`);
      setAddingStudent(false);
      setEditingStudentId(null);
      return;
    }

    const res = await registerStudent({
      name: sName,
      nis: sNis || undefined,
      birthDate: dob.iso,
      classId: teacher.homeroomClassId || effectiveClassId,
      age: sAge,
      avatar: sAvatar,
      parentName: sParent,
      autoLogin: false,
    });

    if (!res.ok) {
      setStudentMsg(res.error);
      return;
    }

    setStudentMsg(`Siswa ${res.student.name} (NIS: ${res.student.nis}) berhasil ditambahkan ke ${activeClass?.name ?? 'kelas'}.`);
    setAddingStudent(false);
  };

  const downloadRecapCsv = () => {
    const header = ['NIS', 'Nama Siswa', ...sortedSubjects.map((s) => s.name), 'Rata-Rata', 'Predikat', 'Status'].join(',');
    const lines = recapRows.map((row) =>
      [
        row.student.nis,
        `"${row.student.name.replace(/"/g, '""')}"`,
        ...sortedSubjects.map((s) => row.scoresBySubject[s.id]?.score ?? ''),
        row.average || '',
        row.predicate ?? '',
        row.status,
      ].join(','),
    );
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rekap-nilai-${activeClass?.code ?? 'kelas'}-${ACTIVE_SEMESTER}.csv`;
    a.click();
  };

  const gradedCountInCurrentFilter = filteredStudents.filter((st) =>
    allGrades.some((g) => g.studentId === st.id && g.subjectId === effectiveSubjectId && g.semester === ACTIVE_SEMESTER),
  ).length;

  return (
    <div className="adm-layout">
      <aside className="adm-sidebar">
        <div className="adm-brand-bar">
          <div className="adm-logo">
            <img src="/favicon.svg" alt="" width={36} height={36} />
            <div>
              <strong>EduGrow</strong>
              <span>{isWali ? 'Panel Wali Kelas' : 'Panel Guru Mapel'}</span>
            </div>
          </div>
          <div className="adm-mobile-actions">
            <Link to="/" className="adm-btn is-soft adm-btn-compact" title="Beranda Anak">
              <Icon name="home" size={16} />
            </Link>
            <button
              type="button"
              className="adm-btn is-danger-soft adm-btn-compact"
              title="Keluar Guru"
              onClick={() => {
                logoutTeacher();
                nav('/masuk?role=guru', { replace: true });
              }}
            >
              <Icon name="logout" size={16} />
            </button>
          </div>
        </div>

        <nav className="adm-menu" aria-label="Menu panel guru">
          <button
            type="button"
            className={activeTab === 'nilai' ? 'active' : ''}
            onClick={() => setActiveTab('nilai')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              width: '100%',
              border: 'none',
              background: activeTab === 'nilai' ? '#EEF7FF' : 'transparent',
              color: activeTab === 'nilai' ? '#0284C7' : '#475569',
              padding: '10px 12px',
              borderRadius: 12,
              fontWeight: activeTab === 'nilai' ? 700 : 600,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <Icon name="edit" size={19} /> Input Nilai
          </button>

          {isWali && (
            <button
              type="button"
              className={activeTab === 'rekap' ? 'active' : ''}
              onClick={() => setActiveTab('rekap')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                width: '100%',
                border: 'none',
                background: activeTab === 'rekap' ? '#EEF7FF' : 'transparent',
                color: activeTab === 'rekap' ? '#0284C7' : '#475569',
                padding: '10px 12px',
                borderRadius: 12,
                fontWeight: activeTab === 'rekap' ? 700 : 600,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Icon name="trophy" size={19} /> Rekap & Raport Kelas
            </button>
          )}

          <button
            type="button"
            className={activeTab === 'siswa' ? 'active' : ''}
            onClick={() => setActiveTab('siswa')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              width: '100%',
              border: 'none',
              background: activeTab === 'siswa' ? '#EEF7FF' : 'transparent',
              color: activeTab === 'siswa' ? '#0284C7' : '#475569',
              padding: '10px 12px',
              borderRadius: 12,
              fontWeight: activeTab === 'siswa' ? 700 : 600,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            <Icon name="users" size={19} /> {isWali ? 'Kelola Siswa Kelas' : 'Daftar Murid'}
          </button>
        </nav>

        <div className="adm-side-foot">
          <div className="adm-user-box">
            <strong>{teacher.name}</strong>
            <small>{teacher.scopeLabel}</small>
            <small style={{ color: '#0F766E', fontWeight: 700 }}>
              {isWali ? '● Role: Wali Kelas' : '● Role: Guru Mapel'}
            </small>
          </div>
          <div className="adm-foot-btns">
            <Link to="/" className="adm-btn is-soft adm-foot-btn">
              <Icon name="home" size={15} /> Beranda
            </Link>
            <button
              type="button"
              className="adm-btn is-danger-soft adm-foot-btn"
              onClick={() => {
                logoutTeacher();
                nav('/masuk?role=guru', { replace: true });
              }}
            >
              <Icon name="logout" size={15} /> Keluar
            </button>
          </div>
        </div>
      </aside>

      <main className="adm-content">
        <div className="adm-page">
          <section className="adm-welcome">
            <div>
              <span className="adm-eyebrow">
                {isWali ? 'Wali Kelas · Rekap & Kelola Kelas' : 'Guru Mata Pelajaran · Input Nilai'} · {ACTIVE_SEMESTER}
              </span>
              <h1>Assalamu’alaikum, {teacher.name.split(',')[0]}!</h1>
              <p>
                {isWali
                  ? `Anda mengelola ${activeClass?.name ?? 'kelas binaan'} lengkap dengan rekap nilai lintas mata pelajaran dan pemantauan raport.`
                  : `Anda mengampu mata pelajaran: ${allowedSubjects.map((s) => s.name).join(', ')}.`}
              </p>
            </div>
            <div className="adm-quick-btns">
              {activeTab === 'nilai' && (
                <button type="button" className="adm-btn is-primary" onClick={handleSaveAllDirty}>
                  <Icon name="check" size={17} /> Simpan Semua Perubahan
                </button>
              )}
              {isWali && activeTab === 'rekap' && (
                <button type="button" className="adm-btn is-primary" onClick={downloadRecapCsv}>
                  Unduh Rekap CSV
                </button>
              )}
              {isWali && activeTab === 'siswa' && (
                <button type="button" className="adm-btn is-primary" onClick={openAddStudent}>
                  <Icon name="plus" size={17} /> Tambah Siswa Kelas
                </button>
              )}
            </div>
          </section>

          {globalToast && (
            <div className="adm-toast" role="status">
              {globalToast}
            </div>
          )}

          {/* ==================== TAB 1: INPUT NILAI ==================== */}
          {activeTab === 'nilai' && (
            <>
              <section className="adm-stats-row">
                <div className="adm-stat-card is-blue">
                  <div className="adm-stat-top">
                    <span>Kelas Aktif</span>
                    <div className="adm-stat-icon">
                      <Icon name="users" size={19} />
                    </div>
                  </div>
                  <strong>{activeClass?.code ?? '—'}</strong>
                  <small>{activeClass?.name}</small>
                </div>
                <div className="adm-stat-card is-green">
                  <div className="adm-stat-top">
                    <span>Mapel Dipilih</span>
                    <div className="adm-stat-icon">
                      <Icon name="bag" size={19} />
                    </div>
                  </div>
                  <strong>{activeSubject?.name ?? '—'}</strong>
                  <small>Rentang nilai 0 – 100</small>
                </div>
                <div className="adm-stat-card is-purple">
                  <div className="adm-stat-top">
                    <span>Progres Input</span>
                    <div className="adm-stat-icon">
                      <Icon name="check" size={19} />
                    </div>
                  </div>
                  <strong>
                    {gradedCountInCurrentFilter}/{filteredStudents.length}
                  </strong>
                  <small>Siswa sudah dinilai</small>
                </div>
                <div className="adm-stat-card is-amber">
                  <div className="adm-stat-top">
                    <span>Semester</span>
                    <div className="adm-stat-icon">
                      <Icon name="trophy" size={19} />
                    </div>
                  </div>
                  <strong>Ganjil</strong>
                  <small>{ACTIVE_SEMESTER}</small>
                </div>
              </section>

              <div className="adm-filter-bar">
                <select
                  className="adm-search"
                  style={{ maxWidth: 230 }}
                  aria-label="Filter Kelas"
                  value={effectiveClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                >
                  {allowedClasses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <div className="adm-chip-group" role="tablist" aria-label="Pilih Mata Pelajaran">
                  {allowedSubjects.map((sub) => (
                    <button
                      type="button"
                      key={sub.id}
                      role="tab"
                      aria-selected={effectiveSubjectId === sub.id}
                      className={`adm-choice-chip ${effectiveSubjectId === sub.id ? 'is-on' : ''}`}
                      onClick={() => setSelectedSubjectId(sub.id)}
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>

                <input
                  className="adm-search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama atau NIS siswa…"
                />
              </div>

              <section className="adm-panel adm-students-panel">
                {/* Desktop Table */}
                <div className="adm-table-wrap adm-desktop-only">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Siswa</th>
                        <th style={{ width: 130 }}>Nilai (0–100)</th>
                        <th style={{ width: 120 }}>Predikat</th>
                        <th>Catatan Guru</th>
                        <th style={{ width: 185 }}>Status & Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredStudents.map((st) => {
                        const key = `${st.id}::${effectiveSubjectId}`;
                        const d = getDraft(st.id, effectiveSubjectId);
                        const status = rowStatus[key] ?? { state: 'idle' };
                        const check = d.score.trim() ? validateScore(d.score) : null;
                        const pred = check?.ok ? computePredicate(check.score) : null;

                        return (
                          <tr key={st.id}>
                            <td>
                              <div className="adm-student-cell">
                                <AvatarArt id={st.avatar} size={36} />
                                <div>
                                  <strong>{st.name}</strong>
                                  <small>
                                    NIS {st.nis} · Usia {st.age} thn
                                  </small>
                                </div>
                              </div>
                            </td>
                            <td>
                              <input
                                type="number"
                                min={0}
                                max={100}
                                value={d.score}
                                onChange={(e) => setDraft(st.id, effectiveSubjectId, { score: e.target.value })}
                                placeholder="0–100"
                                aria-label={`Nilai ${st.name}`}
                                style={{
                                  width: '100%',
                                  padding: '8px 10px',
                                  borderRadius: 10,
                                  border:
                                    check && !check.ok
                                      ? '1.5px solid #DC2626'
                                      : '1.5px solid #CBD5E1',
                                  fontWeight: 700,
                                }}
                              />
                            </td>
                            <td>
                              {pred ? (
                                <span
                                  className="adm-pill"
                                  style={{
                                    background: pred === 'A' ? '#DCFCE7' : pred === 'B' ? '#E0F2FE' : pred === 'C' ? '#FEF3C7' : '#FEE2E2',
                                    color: pred === 'A' ? '#15803D' : pred === 'B' ? '#0369A1' : pred === 'C' ? '#B45309' : '#B91C1C',
                                  }}
                                >
                                  {pred} · {predicateLabel(pred)}
                                </span>
                              ) : (
                                <span className="adm-muted">Belum diisi</span>
                              )}
                            </td>
                            <td>
                              <input
                                type="text"
                                value={d.note}
                                onChange={(e) => setDraft(st.id, effectiveSubjectId, { note: e.target.value })}
                                placeholder="Catatan perkembangan siswa…"
                                aria-label={`Catatan ${st.name}`}
                                style={{
                                  width: '100%',
                                  padding: '8px 10px',
                                  borderRadius: 10,
                                  border: '1.5px solid #E2E8F0',
                                }}
                              />
                            </td>
                            <td>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                <button
                                  type="button"
                                  className="adm-btn is-primary"
                                  style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                                  onClick={() => handleSaveRow(st.id)}
                                >
                                  <Icon name="check" size={14} /> Simpan
                                </button>
                                {status.state === 'saved' && (
                                  <small style={{ color: '#15803D', fontWeight: 700 }}>{status.message}</small>
                                )}
                                {status.state === 'error' && (
                                  <small style={{ color: '#DC2626', fontWeight: 700 }}>{status.message}</small>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="adm-student-cards adm-mobile-only">
                  {filteredStudents.map((st) => {
                    const key = `${st.id}::${effectiveSubjectId}`;
                    const d = getDraft(st.id, effectiveSubjectId);
                    const status = rowStatus[key] ?? { state: 'idle' };
                    const check = d.score.trim() ? validateScore(d.score) : null;
                    const pred = check?.ok ? computePredicate(check.score) : null;

                    return (
                      <article key={st.id} className="adm-stu-card">
                        <div className="adm-stu-head">
                          <div className="adm-student-cell">
                            <AvatarArt id={st.avatar} size={38} />
                            <div>
                              <strong>{st.name}</strong>
                              <small>NIS {st.nis}</small>
                            </div>
                          </div>
                          {pred && <span className="adm-pill">{pred}</span>}
                        </div>

                        <div style={{ display: 'grid', gap: 8, marginTop: 10 }}>
                          <label className="adm-input">
                            <span>Nilai {activeSubject?.name} (0–100)</span>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={d.score}
                              onChange={(e) => setDraft(st.id, effectiveSubjectId, { score: e.target.value })}
                              placeholder="0–100"
                            />
                          </label>
                          <label className="adm-input">
                            <span>Catatan Guru</span>
                            <input
                              type="text"
                              value={d.note}
                              onChange={(e) => setDraft(st.id, effectiveSubjectId, { note: e.target.value })}
                              placeholder="Catatan perkembangan…"
                            />
                          </label>
                          <button type="button" className="adm-btn is-primary" onClick={() => handleSaveRow(st.id)}>
                            <Icon name="check" size={15} /> Simpan Nilai
                          </button>
                          {status.state === 'saved' && (
                            <small style={{ color: '#15803D', fontWeight: 700 }}>{status.message}</small>
                          )}
                          {status.state === 'error' && (
                            <small style={{ color: '#DC2626', fontWeight: 700 }}>{status.message}</small>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* ==================== TAB 2: REKAP & RAPORT KELAS (WALI KELAS) ==================== */}
          {isWali && activeTab === 'rekap' && (
            <section className="adm-panel adm-students-panel">
              <div className="adm-panel-head">
                <h2>Rekap Nilai Lintas Mapel · {activeClass?.name}</h2>
                <span className="adm-pill">{recapRows.length} Siswa</span>
              </div>

              <div className="adm-table-wrap adm-desktop-only">
                <table className="adm-table">
                  <thead>
                    <tr>
                      <th>Siswa</th>
                      {sortedSubjects.map((sub) => (
                        <th key={sub.id}>{sub.name}</th>
                      ))}
                      <th>Rata-Rata</th>
                      <th>Status Raport</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recapRows.map((row) => (
                      <tr key={row.student.id}>
                        <td>
                          <div className="adm-student-cell">
                            <AvatarArt id={row.student.avatar} size={34} />
                            <div>
                              <strong>{row.student.name}</strong>
                              <small>NIS {row.student.nis}</small>
                            </div>
                          </div>
                        </td>
                        {sortedSubjects.map((sub) => {
                          const gr = row.scoresBySubject[sub.id];
                          return (
                            <td key={sub.id}>
                              {gr ? (
                                <strong style={{ color: sub.accentColor }}>
                                  {gr.score} <small>({gr.predicate})</small>
                                </strong>
                              ) : (
                                <span className="adm-muted">—</span>
                              )}
                            </td>
                          );
                        })}
                        <td>
                          <strong>{row.average ? `${row.average} (${row.predicate})` : '—'}</strong>
                        </td>
                        <td>
                          <span
                            className="adm-pill"
                            style={{
                              background:
                                row.status === 'Lengkap'
                                  ? '#DCFCE7'
                                  : row.status === 'Sebagian'
                                    ? '#FEF3C7'
                                    : '#F1F5F9',
                              color:
                                row.status === 'Lengkap'
                                  ? '#15803D'
                                  : row.status === 'Sebagian'
                                    ? '#B45309'
                                    : '#475569',
                            }}
                          >
                            {row.status} ({row.filledCount}/{row.totalSubjects})
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="adm-student-cards adm-mobile-only">
                {recapRows.map((row) => (
                  <article key={row.student.id} className="adm-stu-card">
                    <div className="adm-stu-head">
                      <div className="adm-student-cell">
                        <AvatarArt id={row.student.avatar} size={36} />
                        <div>
                          <strong>{row.student.name}</strong>
                          <small>
                            NIS {row.student.nis} · Rata-rata {row.average || '—'}
                          </small>
                        </div>
                      </div>
                      <span className="adm-pill">{row.status}</span>
                    </div>
                    <div className="adm-stu-scores" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                      {sortedSubjects.map((sub) => {
                        const gr = row.scoresBySubject[sub.id];
                        return (
                          <div key={sub.id}>
                            <span>{sub.name}</span>
                            <b style={{ color: gr ? sub.accentColor : '#94A3B8' }}>
                              {gr ? `${gr.score} (${gr.predicate})` : '—'}
                            </b>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* ==================== TAB 3B: DAFTAR MURID (GURU MAPEL) ==================== */}
          {!isWali && activeTab === 'siswa' && (
            <>
              <div className="adm-filter-bar">
                <select
                  className="adm-search"
                  style={{ maxWidth: 230 }}
                  aria-label="Filter Kelas Murid"
                  value={directoryClassFilter}
                  onChange={(e) => setDirectoryClassFilter(e.target.value)}
                >
                  <option value="all">Semua Kelas Diampu ({allowedClasses.length})</option>
                  {allowedClasses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <input
                  className="adm-search"
                  value={directorySearch}
                  onChange={(e) => setDirectorySearch(e.target.value)}
                  placeholder="Cari nama atau NIS murid…"
                />
              </div>

              <section className="adm-panel adm-students-panel">
                <div className="adm-panel-head">
                  <h2>Daftar Murid Diampu · {allowedSubjects.map((s) => s.name).join(', ')}</h2>
                  <span className="adm-pill">{mapelDirectoryStudents.length} Murid</span>
                </div>

                <div className="adm-table-wrap adm-desktop-only">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Nama Murid</th>
                        <th>NIS</th>
                        <th>Kelas</th>
                        {allowedSubjects.map((sub) => (
                          <th key={sub.id}>{sub.name}</th>
                        ))}
                        <th style={{ width: 130 }}>Aksi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mapelDirectoryStudents.map((st) => {
                        const cls = classrooms.find((c) => c.id === st.classId);
                        return (
                          <tr key={st.id}>
                            <td>
                              <div className="adm-student-cell">
                                <AvatarArt id={st.avatar} size={36} />
                                <div>
                                  <strong>{st.name}</strong>
                                  <small>Usia {st.age} thn{st.parentName ? ` · ${st.parentName}` : ''}</small>
                                </div>
                              </div>
                            </td>
                            <td><code>{st.nis}</code></td>
                            <td><span className="adm-pill">{cls?.code ?? st.classId}</span></td>
                            {allowedSubjects.map((sub) => {
                              const gr = allGrades.find(
                                (g) => g.studentId === st.id && g.subjectId === sub.id && g.semester === ACTIVE_SEMESTER,
                              );
                              return (
                                <td key={sub.id}>
                                  {gr ? (
                                    <strong style={{ color: sub.accentColor }}>
                                      {gr.score} <small>({gr.predicate})</small>
                                    </strong>
                                  ) : (
                                    <span className="adm-muted">Belum dinilai</span>
                                  )}
                                </td>
                              );
                            })}
                            <td>
                              <button
                                type="button"
                                className="adm-btn is-soft"
                                onClick={() => jumpToStudentGrade(st)}
                              >
                                <Icon name="edit" size={14} /> Input Nilai
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="adm-student-cards adm-mobile-only">
                  {mapelDirectoryStudents.map((st) => {
                    const cls = classrooms.find((c) => c.id === st.classId);
                    return (
                      <article key={st.id} className="adm-stu-card">
                        <div className="adm-stu-head">
                          <div className="adm-student-cell">
                            <AvatarArt id={st.avatar} size={36} />
                            <div>
                              <strong>{st.name}</strong>
                              <small>
                                NIS {st.nis} · {cls?.name ?? st.classId}
                              </small>
                            </div>
                          </div>
                          <button
                            type="button"
                            className="adm-btn is-soft"
                            onClick={() => jumpToStudentGrade(st)}
                          >
                            Nilai
                          </button>
                        </div>
                        <div className="adm-stu-scores" style={{ gridTemplateColumns: `repeat(${Math.max(1, allowedSubjects.length)}, 1fr)` }}>
                          {allowedSubjects.map((sub) => {
                            const gr = allGrades.find(
                              (g) => g.studentId === st.id && g.subjectId === sub.id && g.semester === ACTIVE_SEMESTER,
                            );
                            return (
                              <div key={sub.id}>
                                <span>{sub.name}</span>
                                <b style={{ color: gr ? sub.accentColor : '#94A3B8' }}>
                                  {gr ? `${gr.score} (${gr.predicate})` : '—'}
                                </b>
                              </div>
                            );
                          })}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* ==================== TAB 3A: KELOLA SISWA KELAS (WALI KELAS) ==================== */}
          {isWali && activeTab === 'siswa' && (
            <>
              {studentMsg && <div className="adm-toast">{studentMsg}</div>}

              {addingStudent && (
                <form className="adm-panel adm-wizard" onSubmit={handleSaveStudent}>
                  <div className="adm-panel-head">
                    <h2>{editingStudentId ? 'Edit Data Siswa Kelas' : `Tambah Siswa ke ${activeClass?.name ?? 'Kelas'}`}</h2>
                    <button type="button" className="adm-btn is-soft" onClick={() => setAddingStudent(false)}>
                      Tutup
                    </button>
                  </div>
                  <div className="adm-grid-2">
                    <label className="adm-input">
                      <span>Nama Lengkap Siswa *</span>
                      <input value={sName} onChange={(e) => setSName(e.target.value)} required />
                    </label>
                    <label className="adm-input">
                      <span>Tanggal Lahir (Sandi Login Siswa) *</span>
                      <input
                        type="date"
                        value={sBirthDate}
                        onChange={(e) => setSBirthDate(e.target.value)}
                        max={new Date().toISOString().slice(0, 10)}
                        required
                      />
                    </label>
                    <label className="adm-input">
                      <span>NIS / ID Siswa (Opsional saat tambah)</span>
                      <input value={sNis} onChange={(e) => setSNis(e.target.value)} placeholder="Otomatis jika kosong" />
                    </label>
                    <label className="adm-input">
                      <span>Nama Orang Tua / Wali</span>
                      <input value={sParent} onChange={(e) => setSParent(e.target.value)} placeholder="Contoh: Bunda Rina" />
                    </label>
                  </div>
                  <div className="adm-grid-2">
                    <label className="adm-input">
                      <span>Kelompok Usia</span>
                      <select value={sAge} onChange={(e) => setSAge(e.target.value as AgeGroup)}>
                        {AGE_OPTS.map((a) => (
                          <option key={a} value={a}>
                            Usia {a} Tahun
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="adm-input">
                      <span>Avatar Karakter</span>
                      <div className="adm-chip-group">
                        {AVATAR_LIST.map((av) => (
                          <button
                            type="button"
                            key={av.id}
                            className={`adm-choice-chip ${sAvatar === av.id ? 'is-on' : ''}`}
                            onClick={() => setSAvatar(av.id)}
                          >
                            {av.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button type="submit" className="adm-btn is-primary">
                    <Icon name="check" size={16} /> {editingStudentId ? 'Simpan Perubahan' : 'Tambahkan Siswa'}
                  </button>
                </form>
              )}

              <section className="adm-panel adm-students-panel">
                <div className="adm-panel-head">
                  <h2>Daftar Siswa · {activeClass?.name}</h2>
                  <span className="adm-pill">{classStudents.length} Siswa</span>
                </div>
                <div className="adm-table-wrap adm-desktop-only">
                  <table className="adm-table">
                    <thead>
                      <tr>
                        <th>Siswa</th>
                        <th>NIS</th>
                        <th>Tanggal Lahir</th>
                        <th>Usia</th>
                        <th>Orang Tua</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {classStudents.map((st) => (
                        <tr key={st.id}>
                          <td>
                            <div className="adm-student-cell">
                              <AvatarArt id={st.avatar} size={36} />
                              <strong>{st.name}</strong>
                            </div>
                          </td>
                          <td><code>{st.nis}</code></td>
                          <td>{st.birthDate}</td>
                          <td><span className="adm-pill">{st.age} thn</span></td>
                          <td>{st.parentName || '—'}</td>
                          <td>
                            <button type="button" className="adm-btn is-soft" onClick={() => openEditStudent(st)}>
                              <Icon name="edit" size={14} /> Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="adm-student-cards adm-mobile-only">
                  {classStudents.map((st) => (
                    <article key={st.id} className="adm-stu-card">
                      <div className="adm-stu-head">
                        <div className="adm-student-cell">
                          <AvatarArt id={st.avatar} size={36} />
                          <div>
                            <strong>{st.name}</strong>
                            <small>
                              NIS {st.nis} · Lahir {st.birthDate}
                            </small>
                          </div>
                        </div>
                        <button type="button" className="adm-btn is-soft" onClick={() => openEditStudent(st)}>
                          Edit
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </main>

      {/* Mobile Bottom Nav for Guru */}
      <nav className="adm-bottomnav" aria-label="Menu bawah guru" style={{ gridTemplateColumns: isWali ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)' }}>
        <button
          type="button"
          className={activeTab === 'nilai' ? 'active' : ''}
          onClick={() => setActiveTab('nilai')}
          style={{ background: 'none', border: 'none', color: activeTab === 'nilai' ? '#0284C7' : '#64748B', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: '0.74rem' }}
        >
          <Icon name="edit" size={20} />
          <span>Input Nilai</span>
        </button>
        {isWali && (
          <button
            type="button"
            className={activeTab === 'rekap' ? 'active' : ''}
            onClick={() => setActiveTab('rekap')}
            style={{ background: 'none', border: 'none', color: activeTab === 'rekap' ? '#0284C7' : '#64748B', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: '0.74rem' }}
          >
            <Icon name="trophy" size={20} />
            <span>Rekap</span>
          </button>
        )}
        <button
          type="button"
          className={activeTab === 'siswa' ? 'active' : ''}
          onClick={() => setActiveTab('siswa')}
          style={{ background: 'none', border: 'none', color: activeTab === 'siswa' ? '#0284C7' : '#64748B', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: '0.74rem' }}
        >
          <Icon name="users" size={20} />
          <span>{isWali ? 'Siswa' : 'Murid'}</span>
        </button>
      </nav>
    </div>
  );
}
