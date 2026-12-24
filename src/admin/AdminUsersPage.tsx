import { useMemo, useState } from 'react';
import { AvatarArt, AVATAR_LIST } from '../components/ArtBadges';
import { Icon } from '../components/Icon';
import type { AgeGroup } from '../lib/store';
import type { ClassroomRecord, StudentRecord, TeacherRecord } from '../types/database';
import {
  normalizeBirthDate,
  registerStudent,
  removeStudent,
  setTeacherPassword,
} from '../services/authService';
import {
  addClassroomRecord,
  addTeacherRecord,
  assignHomeroomTeacher,
  deleteClassroomRecord,
  deleteTeacherRecord,
  setClassroomStudents,
  updateClassroomRecord,
  updateStudentRecord,
  updateTeacherRecord,
  useClassrooms,
  useStudents,
  useSubjects,
  useTeachers,
} from '../services/userService';

const AGE_OPTS: AgeGroup[] = ['4-5', '6-7', '8-9'];
type ManageTab = 'siswa' | 'guru' | 'kelas';

export function AdminUsersPage() {
  const students = useStudents();
  const teachers = useTeachers();
  const classrooms = useClassrooms();
  const subjects = useSubjects();

  const sortedSubjects = useMemo(
    () => [...subjects].sort((a, b) => a.displayOrder - b.displayOrder),
    [subjects],
  );

  const [tab, setTab] = useState<ManageTab>('siswa');
  const [toast, setToast] = useState('');

  /* ===================== TAB 1: SISWA ===================== */
  const [sQuery, setSQuery] = useState('');
  const [sClassFilter, setSClassFilter] = useState<string>('all');
  const [sFormOpen, setSFormOpen] = useState(false);
  const [sEditId, setSEditId] = useState<string | null>(null);
  const [sName, setSName] = useState('');
  const [sNis, setSNis] = useState('');
  const [sBirthDate, setSBirthDate] = useState('2019-05-14');
  const [sClassId, setSClassId] = useState(classrooms[0]?.id ?? 'cls-1a');
  const [sAge, setSAge] = useState<AgeGroup>('6-7');
  const [sParent, setSParent] = useState('');
  const [sAvatar, setSAvatar] = useState('zidan');

  const openNewStudent = () => {
    setSEditId(null);
    setSName('');
    setSNis('');
    setSBirthDate('2019-05-14');
    setSClassId(classrooms[0]?.id ?? 'cls-1a');
    setSAge('6-7');
    setSParent('');
    setSAvatar('zidan');
    setSFormOpen(true);
  };

  const openEditStudent = (st: StudentRecord) => {
    setSEditId(st.id);
    setSName(st.name);
    setSNis(st.nis);
    setSBirthDate(st.birthDate);
    setSClassId(st.classId);
    setSAge(st.age);
    setSParent(st.parentName ?? '');
    setSAvatar(st.avatar);
    setSFormOpen(true);
  };

  const saveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const dob = normalizeBirthDate(sBirthDate);
    if (!dob.ok) {
      setToast(dob.error);
      return;
    }

    if (sEditId) {
      updateStudentRecord(sEditId, {
        name: sName.trim(),
        nis: sNis.trim(),
        birthDate: dob.iso,
        classId: sClassId,
        age: sAge,
        parentName: sParent.trim() || undefined,
        avatar: sAvatar,
      });
      setToast(`Data siswa ${sName.trim()} berhasil diperbarui.`);
      setSFormOpen(false);
      return;
    }

    const res = await registerStudent({
      name: sName,
      nis: sNis || undefined,
      birthDate: dob.iso,
      classId: sClassId,
      age: sAge,
      avatar: sAvatar,
      parentName: sParent,
      autoLogin: false,
    });
    if (!res.ok) {
      setToast(res.error);
      return;
    }
    setToast(`Akun siswa ${res.student.name} (NIS ${res.student.nis}) berhasil ditambahkan.`);
    setSFormOpen(false);
  };

  const filteredStudents = useMemo(() => {
    const q = sQuery.trim().toLowerCase();
    return students.filter(
      (s) =>
        (sClassFilter === 'all' || s.classId === sClassFilter) &&
        (!q || s.name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q) || (s.parentName ?? '').toLowerCase().includes(q)),
    );
  }, [students, sClassFilter, sQuery]);

  /* ===================== TAB 2: GURU ===================== */
  const [tQuery, setTQuery] = useState('');
  const [tScopeFilter, setTScopeFilter] = useState<'all' | 'wali_kelas' | 'guru_mapel'>('all');
  const [tFormOpen, setTFormOpen] = useState(false);
  const [tEditId, setTEditId] = useState<string | null>(null);
  const [tName, setTName] = useState('');
  const [tUsername, setTUsername] = useState('');
  const [tEmail, setTEmail] = useState('');
  const [tNip, setTNip] = useState('');
  const [tScope, setTScope] = useState<'wali_kelas' | 'guru_mapel'>('guru_mapel');
  const [tHomeroom, setTHomeroom] = useState(classrooms[0]?.id ?? 'cls-1a');
  const [tAssignedClasses, setTAssignedClasses] = useState<string[]>(() => classrooms.slice(0, 1).map((c) => c.id));
  const [tSubjects, setTSubjects] = useState<string[]>(['sub-salat']);
  const [tPassword, setTPassword] = useState('');

  const openNewTeacher = () => {
    setTEditId(null);
    setTName('');
    setTUsername('');
    setTEmail('');
    setTNip('');
    setTScope('guru_mapel');
    setTHomeroom(classrooms[0]?.id ?? 'cls-1a');
    setTAssignedClasses(classrooms.slice(0, 1).map((c) => c.id));
    setTSubjects(['sub-salat']);
    setTPassword('');
    setTFormOpen(true);
  };

  const openEditTeacher = (t: TeacherRecord) => {
    setTEditId(t.id);
    setTName(t.name);
    setTUsername(t.username);
    setTEmail(t.email);
    setTNip(t.nip);
    setTScope(t.scope);
    setTHomeroom(t.homeroomClassId ?? classrooms[0]?.id ?? 'cls-1a');
    setTAssignedClasses(t.assignedClassIds);
    setTSubjects(t.subjectIds);
    setTPassword('');
    setTFormOpen(true);
  };

  const toggleItem = (arr: string[], id: string, setter: (v: string[]) => void) => {
    setter(arr.includes(id) ? (arr.length > 1 ? arr.filter((x) => x !== id) : arr) : [...arr, id]);
  };

  const saveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (tEditId) {
      const res = updateTeacherRecord(
        tEditId,
        {
          name: tName.trim(),
          username: tUsername.trim(),
          email: tEmail.trim(),
          nip: tNip.trim(),
          scope: tScope,
          homeroomClassId: tScope === 'wali_kelas' ? tHomeroom : undefined,
          assignedClassIds: tScope === 'wali_kelas' ? [tHomeroom] : tAssignedClasses,
          subjectIds: tSubjects,
        },
        tPassword.trim() || undefined,
      );
      if (!res.ok) {
        setToast(res.error);
        return;
      }
      if (tPassword.trim()) setTeacherPassword(res.teacher.id, tPassword.trim());
      setToast(`Akun guru ${res.teacher.name} berhasil diperbarui.`);
      setTFormOpen(false);
      return;
    }

    const res = addTeacherRecord({
      name: tName,
      username: tUsername,
      email: tEmail,
      nip: tNip,
      scope: tScope,
      homeroomClassId: tScope === 'wali_kelas' ? tHomeroom : undefined,
      assignedClassIds: tScope === 'wali_kelas' ? [tHomeroom] : tAssignedClasses,
      subjectIds: tSubjects,
      password: tPassword.trim() || undefined,
    });
    if (!res.ok) {
      setToast(res.error);
      return;
    }
    if (tPassword.trim()) setTeacherPassword(res.teacher.id, tPassword.trim());
    setToast(`Akun guru ${res.teacher.name} (@${res.teacher.username}) berhasil ditambahkan.`);
    setTFormOpen(false);
  };

  const filteredTeachers = useMemo(() => {
    const q = tQuery.trim().toLowerCase();
    return teachers.filter(
      (t) =>
        (tScopeFilter === 'all' || t.scope === tScopeFilter) &&
        (!q || t.name.toLowerCase().includes(q) || t.username.toLowerCase().includes(q) || t.email.toLowerCase().includes(q)),
    );
  }, [teachers, tScopeFilter, tQuery]);

  /* ===================== TAB 3: KELAS & ANGGOTA ===================== */
  const [cFormOpen, setCFormOpen] = useState(false);
  const [cEditId, setCEditId] = useState<string | null>(null);
  const [cCode, setCCode] = useState('');
  const [cName, setCName] = useState('');
  const [cGrade, setCGrade] = useState('SD Kelas 1');
  const [cYear, setCYear] = useState('2026/2027');
  const [cWaliId, setCWaliId] = useState('');

  // Kelola Anggota (isi anak dalam kelas)
  const [rosterClass, setRosterClass] = useState<ClassroomRecord | null>(null);
  const [rosterSelected, setRosterSelected] = useState<string[]>([]);

  const openNewClass = () => {
    setCEditId(null);
    setCCode('');
    setCName('');
    setCGrade('SD Kelas 1');
    setCYear('2026/2027');
    setCWaliId('');
    setCFormOpen(true);
  };

  const openEditClass = (cls: ClassroomRecord) => {
    const curWali = teachers.find((t) => t.homeroomClassId === cls.id);
    setCEditId(cls.id);
    setCCode(cls.code);
    setCName(cls.name);
    setCGrade(cls.gradeLevel);
    setCYear(cls.academicYear);
    setCWaliId(curWali?.id ?? '');
    setCFormOpen(true);
  };

  const saveClassroom = (e: React.FormEvent) => {
    e.preventDefault();
    if (cEditId) {
      updateClassroomRecord(cEditId, { code: cCode, name: cName, gradeLevel: cGrade, academicYear: cYear });
      if (cWaliId) assignHomeroomTeacher(cEditId, cWaliId);
      setToast(`Kelas ${cName.trim()} berhasil diperbarui.`);
      setCFormOpen(false);
      return;
    }

    const res = addClassroomRecord({ code: cCode, name: cName, gradeLevel: cGrade, academicYear: cYear });
    if (!res.ok) {
      setToast(res.error);
      return;
    }
    if (cWaliId) assignHomeroomTeacher(res.classroom.id, cWaliId);
    setToast(`Kelas baru ${res.classroom.name} berhasil dibuat.`);
    setCFormOpen(false);
  };

  const openRoster = (cls: ClassroomRecord) => {
    setRosterClass(cls);
    setRosterSelected(students.filter((s) => s.classId === cls.id).map((s) => s.id));
  };

  const saveRoster = () => {
    if (!rosterClass) return;
    setClassroomStudents(rosterClass.id, rosterSelected);
    setToast(`Daftar siswa di ${rosterClass.name} diperbarui (${rosterSelected.length} siswa).`);
    setRosterClass(null);
  };

  const getClassName = (id: string) => classrooms.find((c) => c.id === id)?.name ?? id;
  const getClassCode = (id: string) => classrooms.find((c) => c.id === id)?.code ?? id;

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h1>Kelola User & Kelas</h1>
          <p>Kelola akun Siswa, akun Guru (Wali Kelas & Guru Mapel), serta susunan Kelas dan daftar siswanya.</p>
        </div>
        <div className="adm-quick-btns">
          {tab === 'siswa' && (
            <button type="button" className="adm-btn is-primary" onClick={openNewStudent}>
              <Icon name="plus" size={17} /> Tambah Siswa
            </button>
          )}
          {tab === 'guru' && (
            <button type="button" className="adm-btn is-primary" onClick={openNewTeacher}>
              <Icon name="plus" size={17} /> Tambah Guru
            </button>
          )}
          {tab === 'kelas' && (
            <button type="button" className="adm-btn is-primary" onClick={openNewClass}>
              <Icon name="plus" size={17} /> Tambah Kelas
            </button>
          )}
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="adm-chip-group" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'siswa'}
          className={`adm-choice-chip ${tab === 'siswa' ? 'is-on' : ''}`}
          onClick={() => setTab('siswa')}
        >
          🎒 Siswa ({students.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'guru'}
          className={`adm-choice-chip ${tab === 'guru' ? 'is-on' : ''}`}
          onClick={() => setTab('guru')}
        >
          👩‍🏫 Guru ({teachers.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'kelas'}
          className={`adm-choice-chip ${tab === 'kelas' ? 'is-on' : ''}`}
          onClick={() => setTab('kelas')}
        >
          🏫 Kelas & Anggota ({classrooms.length})
        </button>
      </div>

      {toast && <div className="adm-toast" role="status">{toast}</div>}

      {/* ======================= TAB SISWA ======================= */}
      {tab === 'siswa' && (
        <>
          {sFormOpen && (
            <form className="adm-panel adm-wizard" onSubmit={saveStudent}>
              <div className="adm-panel-head">
                <h2>{sEditId ? 'Edit Data Siswa' : 'Tambah Akun Siswa Baru'}</h2>
                <button type="button" className="adm-btn is-soft" onClick={() => setSFormOpen(false)}>Tutup</button>
              </div>
              <div className="adm-grid-2">
                <label className="adm-input">
                  <span>Nama Lengkap Siswa *</span>
                  <input value={sName} onChange={(e) => setSName(e.target.value)} placeholder="Contoh: Zahra Humaira" required />
                </label>
                <label className="adm-input">
                  <span>Tanggal Lahir (Sandi Masuk) *</span>
                  <input type="date" value={sBirthDate} onChange={(e) => setSBirthDate(e.target.value)} required />
                </label>
                <label className="adm-input">
                  <span>Kelas *</span>
                  <select value={sClassId} onChange={(e) => setSClassId(e.target.value)}>
                    {classrooms.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </label>
                <label className="adm-input">
                  <span>NIS / ID Siswa</span>
                  <input value={sNis} onChange={(e) => setSNis(e.target.value)} placeholder="Otomatis jika dikosongkan" />
                </label>
                <label className="adm-input">
                  <span>Kelompok Usia</span>
                  <select value={sAge} onChange={(e) => setSAge(e.target.value as AgeGroup)}>
                    {AGE_OPTS.map((a) => (
                      <option key={a} value={a}>Usia {a} Tahun</option>
                    ))}
                  </select>
                </label>
                <label className="adm-input">
                  <span>Nama Orang Tua / Wali</span>
                  <input value={sParent} onChange={(e) => setSParent(e.target.value)} placeholder="Contoh: Bunda Rina" />
                </label>
              </div>
              <div className="adm-input">
                <span>Avatar</span>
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
              <div className="adm-quick-btns">
                <button type="submit" className="adm-btn is-primary">
                  <Icon name="check" size={16} /> {sEditId ? 'Simpan Perubahan' : 'Simpan Siswa'}
                </button>
                <button type="button" className="adm-btn is-soft" onClick={() => setSFormOpen(false)}>Batal</button>
              </div>
            </form>
          )}

          <div className="adm-filter-bar">
            <input
              className="adm-search"
              value={sQuery}
              onChange={(e) => setSQuery(e.target.value)}
              placeholder="Cari nama, NIS, atau orang tua siswa…"
            />
            <div className="adm-chip-group">
              <button
                type="button"
                className={`adm-choice-chip ${sClassFilter === 'all' ? 'is-on' : ''}`}
                onClick={() => setSClassFilter('all')}
              >
                Semua Kelas
              </button>
              {classrooms.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`adm-choice-chip ${sClassFilter === c.id ? 'is-on' : ''}`}
                  onClick={() => setSClassFilter(c.id)}
                >
                  {c.code}
                </button>
              ))}
            </div>
          </div>

          <section className="adm-panel adm-students-panel">
            <div className="adm-table-wrap adm-desktop-only">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Siswa</th>
                    <th>NIS</th>
                    <th>Kelas</th>
                    <th>Tanggal Lahir</th>
                    <th>Usia</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((st) => (
                    <tr key={st.id}>
                      <td>
                        <div className="adm-student-cell">
                          <AvatarArt id={st.avatar} size={36} />
                          <div>
                            <strong>{st.name}</strong>
                            <small>{st.parentName || 'Orang tua belum diisi'}</small>
                          </div>
                        </div>
                      </td>
                      <td><code>{st.nis}</code></td>
                      <td><span className="adm-pill">{getClassCode(st.classId)}</span></td>
                      <td>{st.birthDate}</td>
                      <td>{st.age} thn</td>
                      <td>
                        <div className="adm-quick-btns">
                          <button
                            type="button"
                            className="adm-btn is-soft"
                            style={{ minHeight: 32, padding: '0.25rem 0.6rem' }}
                            onClick={() => openEditStudent(st)}
                          >
                            <Icon name="edit" size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            className="adm-del-btn"
                            title="Hapus siswa"
                            onClick={() => {
                              removeStudent(st.id);
                              setToast(`Siswa ${st.name} dihapus.`);
                            }}
                          >
                            <Icon name="trash" size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="adm-student-cards adm-mobile-only">
              {filteredStudents.map((st) => (
                <article key={st.id} className="adm-stu-card">
                  <div className="adm-stu-head">
                    <div className="adm-student-cell">
                      <AvatarArt id={st.avatar} size={38} />
                      <div>
                        <strong>{st.name}</strong>
                        <small>NIS {st.nis} · {getClassCode(st.classId)} · {st.birthDate}</small>
                      </div>
                    </div>
                    <div className="adm-quick-btns">
                      <button
                        type="button"
                        className="adm-btn is-soft adm-btn-compact"
                        onClick={() => openEditStudent(st)}
                        title="Edit siswa"
                      >
                        <Icon name="edit" size={15} />
                      </button>
                      <button
                        type="button"
                        className="adm-del-btn"
                        onClick={() => {
                          removeStudent(st.id);
                          setToast(`Siswa ${st.name} dihapus.`);
                        }}
                        title="Hapus siswa"
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {/* ======================= TAB GURU ======================= */}
      {tab === 'guru' && (
        <>
          {tFormOpen && (
            <form className="adm-panel adm-wizard" onSubmit={saveTeacher}>
              <div className="adm-panel-head">
                <h2>{tEditId ? 'Edit Akun Guru' : 'Tambah Akun Guru Baru'}</h2>
                <button type="button" className="adm-btn is-soft" onClick={() => setTFormOpen(false)}>Tutup</button>
              </div>
              <div className="adm-grid-2">
                <label className="adm-input">
                  <span>Nama Lengkap & Gelar *</span>
                  <input value={tName} onChange={(e) => setTName(e.target.value)} placeholder="Contoh: Ustadz Hasan, S.Pd." required />
                </label>
                <label className="adm-input">
                  <span>Username Login *</span>
                  <input value={tUsername} onChange={(e) => setTUsername(e.target.value)} placeholder="Contoh: guru_ngaji" required />
                </label>
                <label className="adm-input">
                  <span>Email Guru *</span>
                  <input type="email" value={tEmail} onChange={(e) => setTEmail(e.target.value)} placeholder="nama@edugrow.id" required />
                </label>
                <label className="adm-input">
                  <span>NIP / ID Pendidik</span>
                  <input value={tNip} onChange={(e) => setTNip(e.target.value)} placeholder="Opsional" />
                </label>
                <label className="adm-input">
                  <span>Peran / Scope Guru *</span>
                  <select value={tScope} onChange={(e) => setTScope(e.target.value as 'wali_kelas' | 'guru_mapel')}>
                    <option value="wali_kelas">Wali Kelas (Kelola Kelas & Raport)</option>
                    <option value="guru_mapel">Guru Mapel (Input Nilai Mata Pelajaran)</option>
                  </select>
                </label>
                <label className="adm-input">
                  <span>Kata Sandi {tEditId ? '(Kosongkan jika tetap)' : '(Default: guru123)'}</span>
                  <input
                    type="password"
                    value={tPassword}
                    onChange={(e) => setTPassword(e.target.value)}
                    placeholder={tEditId ? 'Isi hanya jika ingin reset sandi' : 'Isi sandi khusus (opsional)'}
                  />
                </label>
              </div>

              {tScope === 'wali_kelas' ? (
                <label className="adm-input">
                  <span>Kelas Binaan (Wali Kelas)</span>
                  <select value={tHomeroom} onChange={(e) => setTHomeroom(e.target.value)}>
                    {classrooms.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </label>
              ) : (
                <>
                  <div className="adm-input">
                    <span>Kelas yang Diajar</span>
                    <div className="adm-chip-group">
                      {classrooms.map((c) => (
                        <button
                          type="button"
                          key={c.id}
                          className={`adm-choice-chip ${tAssignedClasses.includes(c.id) ? 'is-on' : ''}`}
                          onClick={() => toggleItem(tAssignedClasses, c.id, setTAssignedClasses)}
                        >
                          {tAssignedClasses.includes(c.id) ? '✓ ' : ''}{c.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="adm-input">
                    <span>Mata Pelajaran Diampu</span>
                    <div className="adm-chip-group">
                      {sortedSubjects.map((s) => (
                        <button
                          type="button"
                          key={s.id}
                          className={`adm-choice-chip ${tSubjects.includes(s.id) ? 'is-on' : ''}`}
                          onClick={() => toggleItem(tSubjects, s.id, setTSubjects)}
                        >
                          {tSubjects.includes(s.id) ? '✓ ' : ''}{s.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="adm-quick-btns">
                <button type="submit" className="adm-btn is-primary">
                  <Icon name="check" size={16} /> {tEditId ? 'Simpan Perubahan' : 'Simpan Akun Guru'}
                </button>
                <button type="button" className="adm-btn is-soft" onClick={() => setTFormOpen(false)}>Batal</button>
              </div>
            </form>
          )}

          <div className="adm-filter-bar">
            <input
              className="adm-search"
              value={tQuery}
              onChange={(e) => setTQuery(e.target.value)}
              placeholder="Cari nama, username, atau email guru…"
            />
            <div className="adm-chip-group">
              {([['all', 'Semua Guru'], ['wali_kelas', 'Wali Kelas'], ['guru_mapel', 'Guru Mapel']] as const).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  className={`adm-choice-chip ${tScopeFilter === v ? 'is-on' : ''}`}
                  onClick={() => setTScopeFilter(v)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="adm-cards-grid">
            {filteredTeachers.map((t) => (
              <article key={t.id} className="adm-mod-card">
                <div className="adm-mod-top">
                  <span
                    className="adm-pill"
                    style={{
                      background: t.scope === 'wali_kelas' ? '#DCFCE7' : '#E0F2FE',
                      color: t.scope === 'wali_kelas' ? '#15803D' : '#0369A1',
                    }}
                  >
                    {t.scope === 'wali_kelas' ? 'Wali Kelas' : 'Guru Mapel'}
                  </span>
                  <code style={{ fontSize: '0.76rem', color: '#64748B' }}>@{t.username}</code>
                </div>
                <h3>{t.name}</h3>
                <p>{t.scopeLabel} · {t.email}</p>
                <div className="adm-mod-meta">
                  <span>🏫 {t.assignedClassIds.map(getClassCode).join(', ')}</span>
                  <span>📘 {t.subjectIds.length} mapel</span>
                </div>
                <div className="adm-mod-actions">
                  <button type="button" className="adm-btn is-soft" onClick={() => openEditTeacher(t)}>
                    <Icon name="edit" size={15} /> Edit Guru
                  </button>
                  <button
                    type="button"
                    className="adm-btn is-danger-soft"
                    onClick={() => {
                      deleteTeacherRecord(t.id);
                      setToast(`Akun guru ${t.name} dihapus.`);
                    }}
                  >
                    <Icon name="trash" size={15} /> Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* ======================= TAB KELAS & ANGGOTA ======================= */}
      {tab === 'kelas' && (
        <>
          {cFormOpen && (
            <form className="adm-panel adm-wizard" onSubmit={saveClassroom}>
              <div className="adm-panel-head">
                <h2>{cEditId ? 'Edit Informasi Kelas' : 'Buat Kelas Baru'}</h2>
                <button type="button" className="adm-btn is-soft" onClick={() => setCFormOpen(false)}>Tutup</button>
              </div>
              <div className="adm-grid-2">
                <label className="adm-input">
                  <span>Kode Kelas *</span>
                  <input value={cCode} onChange={(e) => setCCode(e.target.value)} placeholder="Contoh: 2A" required />
                </label>
                <label className="adm-input">
                  <span>Nama Lengkap Kelas *</span>
                  <input value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Contoh: Kelas 2A · Ar-Rahman" required />
                </label>
                <label className="adm-input">
                  <span>Jenjang</span>
                  <input value={cGrade} onChange={(e) => setCGrade(e.target.value)} placeholder="Contoh: SD Kelas 2" />
                </label>
                <label className="adm-input">
                  <span>Tahun Ajaran</span>
                  <input value={cYear} onChange={(e) => setCYear(e.target.value)} placeholder="2026/2027" />
                </label>
              </div>
              <label className="adm-input">
                <span>Wali Kelas (Opsional)</span>
                <select value={cWaliId} onChange={(e) => setCWaliId(e.target.value)}>
                  <option value="">— Belum ditentukan —</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} (@{t.username})</option>
                  ))}
                </select>
              </label>
              <div className="adm-quick-btns">
                <button type="submit" className="adm-btn is-primary">
                  <Icon name="check" size={16} /> {cEditId ? 'Simpan Kelas' : 'Buat Kelas'}
                </button>
                <button type="button" className="adm-btn is-soft" onClick={() => setCFormOpen(false)}>Batal</button>
              </div>
            </form>
          )}

          {/* Panel Kelola Isi Anak dalam Kelas */}
          {rosterClass && (
            <section className="adm-panel adm-wizard">
              <div className="adm-panel-head">
                <div>
                  <h2 style={{ margin: 0 }}>Kelola Isi Siswa · {rosterClass.name}</h2>
                  <small style={{ color: '#64748B' }}>
                    Centang siswa yang menjadi anggota kelas ini ({rosterSelected.length} dipilih).
                  </small>
                </div>
                <button type="button" className="adm-btn is-soft" onClick={() => setRosterClass(null)}>Tutup</button>
              </div>

              <div className="adm-roster-grid">
                {students.map((st) => {
                  const checked = rosterSelected.includes(st.id);
                  return (
                    <label
                      key={st.id}
                      className={`adm-roster-item ${checked ? 'is-on' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setRosterSelected((prev) =>
                            e.target.checked ? [...prev, st.id] : prev.filter((id) => id !== st.id),
                          )
                        }
                      />
                      <AvatarArt id={st.avatar} size={32} />
                      <div className="adm-grow">
                        <strong>{st.name}</strong>
                        <small>NIS {st.nis} · Saat ini: {getClassName(st.classId)}</small>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="adm-quick-btns">
                <button type="button" className="adm-btn is-primary" onClick={saveRoster}>
                  <Icon name="check" size={16} /> Simpan Anggota Kelas
                </button>
                <button type="button" className="adm-btn is-soft" onClick={() => setRosterClass(null)}>Batal</button>
              </div>
            </section>
          )}

          <div className="adm-cards-grid">
            {classrooms.map((cls) => {
              const members = students.filter((s) => s.classId === cls.id);
              const wali = teachers.find((t) => t.homeroomClassId === cls.id);
              return (
                <article key={cls.id} className="adm-mod-card">
                  <div className="adm-mod-top">
                    <span className="adm-pill" style={{ background: '#CCFBF1', color: '#0F766E' }}>
                      Kode {cls.code}
                    </span>
                    <span className="adm-pill">{members.length} Siswa</span>
                  </div>
                  <h3>{cls.name}</h3>
                  <p>
                    {cls.gradeLevel} · TA {cls.academicYear}
                    <br />
                    Wali Kelas: <strong>{wali ? wali.name : 'Belum ditentukan'}</strong>
                  </p>
                  <div className="adm-mod-meta">
                    {members.length > 0 ? (
                      <span>👧 {members.slice(0, 4).map((m) => m.name.split(' ')[0]).join(', ')}{members.length > 4 ? ` +${members.length - 4}` : ''}</span>
                    ) : (
                      <span>Belum ada siswa di kelas ini</span>
                    )}
                  </div>
                  <div className="adm-mod-actions">
                    <button type="button" className="adm-btn is-primary" onClick={() => openRoster(cls)}>
                      <Icon name="users" size={15} /> Kelola Isi Anak
                    </button>
                    <button type="button" className="adm-btn is-soft" onClick={() => openEditClass(cls)}>
                      <Icon name="edit" size={15} /> Edit
                    </button>
                    <button
                      type="button"
                      className="adm-btn is-danger-soft"
                      onClick={() => {
                        const res = deleteClassroomRecord(cls.id);
                        setToast(res.ok ? `Kelas ${cls.name} dihapus.` : res.error);
                      }}
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
