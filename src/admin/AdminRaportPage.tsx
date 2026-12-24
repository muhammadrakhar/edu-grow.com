import { useMemo, useState } from 'react';
import { AvatarArt } from '../components/ArtBadges';
import { Icon } from '../components/Icon';
import { useAdminSession } from '../services/authService';
import {
  ACTIVE_SEMESTER,
  buildClassRecap,
  computePredicate,
  predicateLabel,
  upsertGrade,
  useGrades,
  validateScore,
  type ClassRecapRow,
} from '../services/gradeService';
import { useClassrooms, useSubjects } from '../services/userService';

interface DraftSubjectGrade {
  score: string;
  teacherNote: string;
}

export function AdminRaportPage() {
  const admin = useAdminSession();
  const classrooms = useClassrooms();
  const subjects = useSubjects();
  const grades = useGrades();

  const sortedSubjects = useMemo(
    () => [...subjects].filter((s) => s.isActive).sort((a, b) => a.displayOrder - b.displayOrder),
    [subjects],
  );

  const [classFilter, setClassFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [semester] = useState(ACTIVE_SEMESTER);
  const [toast, setToast] = useState('');

  // Edit Raport state for selected student
  const [editingRow, setEditingRow] = useState<(ClassRecapRow & { className: string }) | null>(null);
  const [drafts, setDrafts] = useState<Record<string, DraftSubjectGrade>>({});
  const [saveErr, setSaveErr] = useState('');

  const allRows = useMemo(() => {
    const targetClasses = classFilter === 'all' ? classrooms : classrooms.filter((c) => c.id === classFilter);
    return targetClasses.flatMap((cls) =>
      buildClassRecap(cls.id, grades, sortedSubjects, semester).map((row) => ({
        ...row,
        className: cls.name,
        classCode: cls.code,
      })),
    );
  }, [classFilter, classrooms, grades, sortedSubjects, semester]);

  const shownRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allRows;
    return allRows.filter(
      (r) =>
        r.student.name.toLowerCase().includes(q) ||
        r.student.nis.toLowerCase().includes(q) ||
        r.className.toLowerCase().includes(q),
    );
  }, [allRows, search]);

  const kpi = useMemo(() => {
    const total = shownRows.length;
    const lengkap = shownRows.filter((r) => r.status === 'Lengkap').length;
    const scored = shownRows.filter((r) => r.filledCount > 0);
    const avg = scored.length ? Math.round(scored.reduce((a, r) => a + r.average, 0) / scored.length) : 0;
    const highest = scored.length ? Math.max(...scored.map((r) => r.average)) : 0;
    return { total, lengkap, avg, highest };
  }, [shownRows]);

  const openEditRaport = (row: ClassRecapRow & { className: string }) => {
    const nextDrafts: Record<string, DraftSubjectGrade> = {};
    for (const sub of sortedSubjects) {
      const existing = row.scoresBySubject[sub.id];
      nextDrafts[sub.id] = {
        score: existing ? String(existing.score) : '',
        teacherNote: existing?.teacherNote ?? '',
      };
    }
    setDrafts(nextDrafts);
    setSaveErr('');
    setEditingRow(row);
  };

  const handleSaveRaport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow || !admin) return;
    setSaveErr('');

    let savedCount = 0;
    for (const sub of sortedSubjects) {
      const item = drafts[sub.id];
      if (!item || item.score.trim() === '') continue;
      const check = validateScore(item.score);
      if (!check.ok) {
        setSaveErr(`${sub.name}: ${check.error}`);
        return;
      }
      const res = await upsertGrade(
        {
          studentId: editingRow.student.id,
          classId: editingRow.student.classId,
          subjectId: sub.id,
          score: check.score,
          teacherNote: item.teacherNote,
          semester,
        },
        admin,
      );
      if (!res.ok) {
        setSaveErr(`${sub.name}: ${res.error}`);
        return;
      }
      savedCount += 1;
    }

    setToast(
      savedCount > 0
        ? `Raport ${editingRow.student.name} berhasil diperbarui (${savedCount} mata pelajaran).`
        : 'Tidak ada nilai yang diisi untuk disimpan.',
    );
    setEditingRow(null);
  };

  const exportCsv = () => {
    const header = [
      'NIS',
      'Nama Siswa',
      'Kelas',
      ...sortedSubjects.map((s) => s.name),
      'Rata-rata',
      'Predikat',
      'Status',
    ].join(',');
    const lines = shownRows.map((r) =>
      [
        r.student.nis,
        `"${r.student.name.replace(/"/g, '""')}"`,
        `"${r.className.replace(/"/g, '""')}"`,
        ...sortedSubjects.map((s) => r.scoresBySubject[s.id]?.score ?? ''),
        r.filledCount ? r.average : '',
        r.predicate ?? '-',
        r.status,
      ].join(','),
    );
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `raport-edugrow-${semester}.csv`;
    a.click();
  };

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h1>Penilaian & Raport Siswa</h1>
          <p>
            Pantau rekap nilai lintas mata pelajaran (prioritas <strong>Salat Kids</strong> #1) serta edit raport
            siswa secara langsung dari portal Admin.
          </p>
        </div>
        <div className="adm-quick-btns">
          <span className="adm-pill" style={{ background: '#E0F2FE', color: '#0369A1' }}>
            Semester {semester}
          </span>
          <button type="button" className="adm-btn is-soft" onClick={exportCsv} disabled={!shownRows.length}>
            Unduh CSV Raport
          </button>
        </div>
      </div>

      {toast && (
        <div className="adm-toast" role="status">
          {toast}
        </div>
      )}

      {/* KPI Ringkas */}
      <section className="adm-stats-row">
        <div className="adm-stat-card is-blue">
          <div className="adm-stat-top">
            <span>Siswa Ditampilkan</span>
            <div className="adm-stat-icon"><Icon name="users" size={18} /></div>
          </div>
          <strong>{kpi.total}</strong>
          <small>{classFilter === 'all' ? 'Semua kelas aktif' : 'Kelas terpilih'}</small>
        </div>
        <div className="adm-stat-card is-green">
          <div className="adm-stat-top">
            <span>Raport Lengkap</span>
            <div className="adm-stat-icon"><Icon name="check" size={18} /></div>
          </div>
          <strong>{kpi.lengkap}</strong>
          <small>Dari {kpi.total} siswa</small>
        </div>
        <div className="adm-stat-card is-amber">
          <div className="adm-stat-top">
            <span>Rata-Rata Nilai</span>
            <div className="adm-stat-icon"><Icon name="trophy" size={18} /></div>
          </div>
          <strong>{kpi.avg || '—'}</strong>
          <small>{kpi.avg ? predicateLabel(computePredicate(kpi.avg)) : 'Belum ada nilai'}</small>
        </div>
        <div className="adm-stat-card is-purple">
          <div className="adm-stat-top">
            <span>Rata-Rata Tertinggi</span>
            <div className="adm-stat-icon"><Icon name="star" size={18} /></div>
          </div>
          <strong>{kpi.highest || '—'}</strong>
          <small>Skala 0–100</small>
        </div>
      </section>

      {/* Panel Edit Raport Siswa */}
      {editingRow && (
        <form className="adm-panel adm-wizard" onSubmit={handleSaveRaport}>
          <div className="adm-panel-head">
            <div className="adm-student-cell">
              <AvatarArt id={editingRow.student.avatar} size={42} />
              <div>
                <h2 style={{ margin: 0 }}>Edit Raport · {editingRow.student.name}</h2>
                <small style={{ color: '#64748B' }}>
                  NIS {editingRow.student.nis} · {editingRow.className} · Semester {semester}
                </small>
              </div>
            </div>
            <button type="button" className="adm-btn is-soft" onClick={() => setEditingRow(null)}>
              Tutup Editor
            </button>
          </div>

          {saveErr && (
            <div className="adm-toast" style={{ background: '#FFF1F2', color: '#BE123C', borderColor: '#FECDD3' }}>
              {saveErr}
            </div>
          )}

          <div className="adm-raport-edit-grid">
            {sortedSubjects.map((sub) => {
              const cur = drafts[sub.id] ?? { score: '', teacherNote: '' };
              const parsed = cur.score.trim() !== '' ? validateScore(cur.score) : null;
              const pred = parsed?.ok ? computePredicate(parsed.score) : null;
              return (
                <div key={sub.id} className="adm-raport-sub-card">
                  <div className="adm-mod-top">
                    <span className="adm-pill" style={{ background: sub.bgColor, color: sub.accentColor }}>
                      #{sub.displayOrder} {sub.name}
                    </span>
                    {pred && (
                      <span className="adm-pill" style={{ background: '#F1F5F9', color: '#0F172A' }}>
                        Predikat {pred} · {predicateLabel(pred)}
                      </span>
                    )}
                  </div>
                  <div className="adm-grid-2">
                    <label className="adm-input">
                      <span>Nilai (0–100)</span>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={cur.score}
                        onChange={(e) =>
                          setDrafts((d) => ({ ...d, [sub.id]: { ...cur, score: e.target.value } }))
                        }
                        placeholder="Kosongkan jika belum dinilai"
                      />
                    </label>
                    <label className="adm-input">
                      <span>Catatan Raport / Perkembangan</span>
                      <input
                        value={cur.teacherNote}
                        onChange={(e) =>
                          setDrafts((d) => ({ ...d, [sub.id]: { ...cur, teacherNote: e.target.value } }))
                        }
                        placeholder={`Catatan perkembangan ${sub.name}...`}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="adm-quick-btns">
            <button type="submit" className="adm-btn is-primary">
              <Icon name="check" size={17} /> Simpan Perubahan Raport
            </button>
            <button type="button" className="adm-btn is-soft" onClick={() => setEditingRow(null)}>
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="adm-filter-bar">
        <input
          className="adm-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama siswa, NIS, atau kelas…"
        />
        <div className="adm-chip-group">
          <button
            type="button"
            className={`adm-choice-chip ${classFilter === 'all' ? 'is-on' : ''}`}
            onClick={() => setClassFilter('all')}
          >
            Semua Kelas
          </button>
          {classrooms.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`adm-choice-chip ${classFilter === c.id ? 'is-on' : ''}`}
              onClick={() => setClassFilter(c.id)}
            >
              {c.code}
            </button>
          ))}
        </div>
      </div>

      {/* Rekap Raport: Desktop Table & Mobile Cards */}
      <section className="adm-panel adm-students-panel">
        <div className="adm-table-wrap adm-desktop-only">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Siswa & Kelas</th>
                {sortedSubjects.map((s) => (
                  <th key={s.id}>{s.name}</th>
                ))}
                <th>Rata-rata</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {shownRows.map((r) => (
                <tr key={r.student.id}>
                  <td>
                    <div className="adm-student-cell">
                      <AvatarArt id={r.student.avatar} size={36} />
                      <div>
                        <strong>{r.student.name}</strong>
                        <small>NIS {r.student.nis} · {r.classCode}</small>
                      </div>
                    </div>
                  </td>
                  {sortedSubjects.map((sub) => {
                    const g = r.scoresBySubject[sub.id];
                    return (
                      <td key={sub.id}>
                        {g ? (
                          <span className="adm-pill" style={{ background: sub.bgColor, color: sub.accentColor }}>
                            {g.score} ({g.predicate})
                          </span>
                        ) : (
                          <span className="adm-muted">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td>
                    <strong>{r.filledCount ? `${r.average} (${r.predicate})` : '—'}</strong>
                  </td>
                  <td>
                    <span className={`adm-status-dot ${r.status === 'Lengkap' ? 'is-live' : ''}`}>
                      {r.status}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="adm-btn is-soft"
                      style={{ minHeight: 34, padding: '0.3rem 0.65rem' }}
                      onClick={() => openEditRaport(r)}
                    >
                      <Icon name="edit" size={14} /> Edit Raport
                    </button>
                  </td>
                </tr>
              ))}
              {shownRows.length === 0 && (
                <tr>
                  <td colSpan={sortedSubjects.length + 4} style={{ textAlign: 'center', color: '#64748B', padding: '1.5rem' }}>
                    Tidak ada data siswa yang cocok dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Raport Cards */}
        <div className="adm-student-cards adm-mobile-only">
          {shownRows.map((r) => (
            <article key={r.student.id} className="adm-stu-card">
              <div className="adm-stu-head">
                <div className="adm-student-cell">
                  <AvatarArt id={r.student.avatar} size={38} />
                  <div>
                    <strong>{r.student.name}</strong>
                    <small>NIS {r.student.nis} · {r.classCode}</small>
                  </div>
                </div>
                <button
                  type="button"
                  className="adm-btn is-primary"
                  style={{ minHeight: 34, padding: '0.3rem 0.65rem', fontSize: '0.76rem' }}
                  onClick={() => openEditRaport(r)}
                >
                  <Icon name="edit" size={14} /> Edit
                </button>
              </div>
              <div className="adm-stu-scores">
                {sortedSubjects.slice(0, 3).map((sub) => {
                  const g = r.scoresBySubject[sub.id];
                  return (
                    <div key={sub.id}>
                      <span>{sub.name.split(' ')[0]}</span>
                      <b style={{ color: g ? sub.accentColor : '#94A3B8' }}>{g ? g.score : '—'}</b>
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#475569' }}>
                <span>Rata-rata: <strong>{r.filledCount ? `${r.average} (${r.predicate})` : '—'}</strong></span>
                <span>{r.status}</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
