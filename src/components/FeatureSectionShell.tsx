/**
 * FeatureSectionShell:
 * Layout standar 3 bagian yang konsisten untuk seluruh menu fitur EduGrow:
 *   1. RPP / Modul  — Tujuan, durasi, kompetensi, panduan guru/orang tua, pratinjau & unduh dokumen
 *   2. Materi       — Penjelasan inti, visual/animasi, audio panduan
 *   3. Latihan      — Praktik interaktif (Kamera AI, Mic, Kuis/Kanvas)
 * Terhubung ke `curriculumService` agar progres penyelesaian tiap bagian tercatat otomatis.
 */
import { useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import {
  CURRICULUM_BLUEPRINTS,
  computeCompletionPct,
  downloadRppDocument,
  markCurriculumSectionDone,
  saveSelfHabitChoice,
  useCurriculumProgress,
  useSelfHabits,
  type CurriculumFeatureId,
  type CurriculumSectionKey,
  type HabitChoice,
} from '../services/curriculumService';
import { useProfile } from '../lib/store';
import { useUserSession } from '../lib/auth';
import { chime, speak } from '../lib/voice';

interface FeatureSectionShellProps {
  featureId: CurriculumFeatureId;
  /** Tab awal (default 'latihan' atau 'materi' sesuai kebutuhan alur) */
  defaultTab?: CurriculumSectionKey;
  /** Kontrol tab eksternal opsional */
  activeTab?: CurriculumSectionKey;
  onTabChange?: (tab: CurriculumSectionKey) => void;
  /** Sembunyikan tab bar ketika siswa sedang fokus di tengah sesi aktif (opsional) */
  hideHeader?: boolean;
  materiContent: ReactNode;
  latihanContent: ReactNode;
  extraRppContent?: ReactNode;
}

const SECTION_TABS: { key: CurriculumSectionKey; step: string; label: string; desc: string }[] = [
  { key: 'rpp', step: '1', label: 'RPP / Modul', desc: 'Tujuan & Panduan' },
  { key: 'materi', step: '2', label: 'Materi', desc: 'Visual & Audio' },
  { key: 'latihan', step: '3', label: 'Latihan', desc: 'Praktik Interaktif' },
];

export function FeatureSectionShell({
  featureId,
  defaultTab = 'latihan',
  activeTab: controlledTab,
  onTabChange,
  hideHeader = false,
  materiContent,
  latihanContent,
  extraRppContent,
}: FeatureSectionShellProps) {
  const user = useUserSession();
  const profile = useProfile();
  const studentId = user?.id ?? profile?.id ?? 'tamu';

  const [internalTab, setInternalTab] = useState<CurriculumSectionKey>(defaultTab);
  const [showDocPreview, setShowDocPreview] = useState(false);

  const activeTab = controlledTab ?? internalTab;
  const setTab = (next: CurriculumSectionKey) => {
    setInternalTab(next);
    onTabChange?.(next);
  };

  const rpp = CURRICULUM_BLUEPRINTS[featureId];
  const progress = useCurriculumProgress(studentId, featureId);
  const selfHabits = useSelfHabits(studentId, featureId);
  const pct = computeCompletionPct(progress);

  const handleMarkDone = (section: CurriculumSectionKey, goNext?: CurriculumSectionKey) => {
    markCurriculumSectionDone(studentId, featureId, section);
    chime('good');
    if (goNext) setTab(goNext);
  };

  return (
    <div className="feature-shell" style={{ '--shell-accent': rpp.accentColor } as React.CSSProperties}>
      {!hideHeader && (
        <div className="fs-bar clean-card" role="region" aria-label={`Struktur belajar ${rpp.subjectLabel}`}>
          <div className="fs-tabs" role="tablist" aria-label="Pilih bagian belajar">
            {SECTION_TABS.map((t) => {
              const isDone = progress[t.key];
              const isOn = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  role="tab"
                  aria-selected={isOn}
                  className={`fs-tab ${isOn ? 'is-on' : ''} ${isDone ? 'is-done' : ''}`}
                  onClick={() => setTab(t.key)}
                >
                  <span className="fs-step-badge">{isDone ? <Icon name="check" size={13} /> : t.step}</span>
                  <span className="fs-tab-copy">
                    <strong>{t.label}</strong>
                    <small>{t.desc}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="fs-progress-pill" title="Progres 3 bagian belajar di fitur ini">
            <div className="fs-progress-meta">
              <span>Progres 3 Bagian</span>
              <b>{pct}%</b>
            </div>
            <div className="fs-progress-track">
              <div className="fs-progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rpp' && (
        <section className="fs-rpp-panel clean-card" aria-label={rpp.title}>
          <div className="fs-rpp-head">
            <div>
              <span className="pill-tag">{rpp.code} · {rpp.subjectLabel}</span>
              <h2>{rpp.title}</h2>
              <p>{rpp.subtitle}</p>
            </div>
            <div className="fs-rpp-meta-chips">
              <span>⏱ {rpp.identity ? '7 Pekan (2×/Pekan)' : `${rpp.durationMinutes} Menit`}</span>
              <span>🎯 {rpp.targetAges}</span>
            </div>
          </div>

          {rpp.identity && (
            <div className="fs-identity-box">
              <div className="fs-id-grid">
                <div><small>Satuan Pendidikan</small><strong>{rpp.identity.school}</strong></div>
                <div><small>Mata Pelajaran</small><strong>{rpp.identity.subject}</strong></div>
                <div><small>Fase / Kelas & Semester</small><strong>{rpp.identity.phaseClass} · TA {rpp.identity.academicYear} ({rpp.identity.semester})</strong></div>
                <div><small>Pengembang & Guru PAI</small><strong>{rpp.identity.developer} ({rpp.identity.developerId}) · {rpp.identity.teacherSignatory}</strong></div>
              </div>
              <p className="fs-id-schedule"><strong>Alokasi Waktu:</strong> {rpp.identity.schedule}</p>
              {rpp.identity.graduateProfiles && (
                <div className="fs-dpl-row">
                  {rpp.identity.graduateProfiles.map((d) => (
                    <span key={d.code} className="fs-dpl-pill"><b>{d.code}</b> {d.label}</span>
                  ))}
                </div>
              )}
              {rpp.identity.capaianPembelajaran && (
                <p className="fs-id-cp"><strong>Capaian Pembelajaran:</strong> {rpp.identity.capaianPembelajaran}</p>
              )}
              {rpp.identity.pedagogySummary && (
                <p className="fs-id-cp"><strong>Praktik Pedagogis:</strong> {rpp.identity.pedagogySummary}</p>
              )}
            </div>
          )}

          <div className="fs-rpp-grid">
            <div className="fs-rpp-card">
              <h3>🎯 Tujuan Pembelajaran</h3>
              <ul>
                {rpp.objectives.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="fs-rpp-card">
              <h3>📚 Kompetensi Inti & Dasar</h3>
              <ul>
                {rpp.competencies.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="fs-rpp-card">
              <h3>👩‍🏫 Panduan Pengajar (Guru)</h3>
              <ul>
                {rpp.teacherGuide.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="fs-rpp-card">
              <h3>👨‍👩‍👧 Panduan Orang Tua</h3>
              <ul>
                {rpp.parentGuide.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {rpp.meetings && rpp.meetings.length > 0 && (
            <div className="fs-meetings-box">
              <h3>🗓️ Alur 7 Pertemuan & Pretest–Posttest</h3>
              <div className="fs-meetings-grid">
                {rpp.meetings.map((m) => (
                  <article key={m.meeting} className="fs-meeting-card">
                    <div className="fs-meeting-top">
                      <span className="fs-meeting-badge">{m.meeting}</span>
                      <strong>{m.topic}</strong>
                    </div>
                    <ul>
                      {m.goals.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                    <small className="fs-meeting-method">📌 {m.method}</small>
                    {m.triggerQuestion && <small className="fs-meeting-q">💬 Pemantik: {m.triggerQuestion}</small>}
                  </article>
                ))}
              </div>
            </div>
          )}

          <div className="fs-rubric-box">
            <strong>📋 Rubrik Penilaian & Kriteria Ketuntasan</strong>
            {rpp.gradingFormula && <p className="fs-grading-formula">{rpp.gradingFormula}</p>}
            {rpp.detailedRubric && rpp.detailedRubric.length > 0 ? (
              <div className="fs-rubric-table-wrap">
                <table className="fs-rubric-table">
                  <thead>
                    <tr>
                      <th>Aspek</th>
                      <th>Skor 4 (Sangat Baik)</th>
                      <th>Skor 3 (Baik)</th>
                      <th>Skor 2 (Cukup)</th>
                      <th>Skor 1 (Perlu Bimbingan)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rpp.detailedRubric.map((row) => (
                      <tr key={row.aspect}>
                        <td><strong>{row.aspect}</strong></td>
                        <td>{row.score4}</td>
                        <td>{row.score3}</td>
                        <td>{row.score2}</td>
                        <td>{row.score1}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="fs-rubric-list">
                {rpp.assessmentRubric.map((rb) => (
                  <div key={rb.criteria} className="fs-rubric-item">
                    <span>{rb.criteria}</span>
                    <b>{rb.weight}</b>
                  </div>
                ))}
              </div>
            )}
          </div>

          {rpp.selfAssessmentHabits && rpp.selfAssessmentHabits.length > 0 && (
            <div className="fs-habits-box">
              <div className="fs-habits-head">
                <div>
                  <h3>🌟 Instrumen Penilaian Diri: Daftar Pembiasaan Salat (Pertemuan 7)</h3>
                  <small>Pilih secara jujur kebiasaan salatmu sehari-hari — otomatis tersimpan untuk refleksi bersama orang tua & guru.</small>
                </div>
                <span className="pill-tag">
                  Terisi {Object.keys(selfHabits).length}/{rpp.selfAssessmentHabits.length}
                </span>
              </div>
              <div className="fs-habits-list">
                {rpp.selfAssessmentHabits.map((habit, i) => {
                  const picked = selfHabits[i];
                  return (
                    <div key={habit} className="fs-habit-row">
                      <span>{i + 1}. {habit}</span>
                      <div className="fs-habit-opts" role="radiogroup" aria-label={habit}>
                        {(
                          [
                            ['selalu', 'Selalu'],
                            ['sering', 'Sering'],
                            ['kadang', 'Kadang'],
                            ['tidak_pernah', 'Belum'],
                          ] as [HabitChoice, string][]
                        ).map(([val, lbl]) => (
                          <button
                            key={val}
                            type="button"
                            className={`fs-habit-btn ${picked === val ? `is-on is-${val}` : ''}`}
                            onClick={() => {
                              saveSelfHabitChoice(studentId, featureId, i, val);
                              chime('pop');
                            }}
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {rpp.competencyQuestions && rpp.competencyQuestions.length > 0 && (
            <div className="fs-rpp-card">
              <h3>📝 Contoh Soal / Unjuk Kerja Uji Kompetensi Akhir</h3>
              <ol className="fs-comp-ol">
                {rpp.competencyQuestions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ol>
            </div>
          )}

          {extraRppContent}

          <div className="fs-doc-bar">
            <div>
              <strong>📄 Dokumen RPP: {rpp.documentTitle}</strong>
              <small>{rpp.documentSummary}</small>
            </div>
            <div className="fs-doc-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowDocPreview((s) => !s)}
              >
                <Icon name="book" size={16} /> {showDocPreview ? 'Tutup Pratinjau' : 'Pratinjau Dokumen'}
              </button>
              <button
                type="button"
                className="btn btn-sky btn-sm"
                onClick={() => {
                  downloadRppDocument(rpp);
                  chime('pop');
                }}
              >
                <Icon name="download" size={16} /> {rpp.documentUrl ? 'Unduh RPP (PDF)' : 'Unduh RPP'}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => speak(`${rpp.title}. ${rpp.objectives[0]}`)}
              >
                <Icon name="sound" size={16} /> Dengarkan Ringkasan
              </button>
            </div>
          </div>

          {showDocPreview && (
            <div className="fs-doc-preview">
              <div className="fs-doc-preview-head">
                <strong>Pratinjau Dokumen RPP ({rpp.code})</strong>
                <div className="fs-doc-actions">
                  {rpp.documentUrl && (
                    <a
                      href={rpp.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm"
                    >
                      Buka PDF
                    </a>
                  )}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
                    <Icon name="print" size={15} /> Cetak
                  </button>
                </div>
              </div>
              {rpp.documentUrl ? (
                <iframe
                  src={rpp.documentUrl}
                  title={rpp.documentTitle}
                  style={{ width: '100%', height: '540px', border: '1px solid #cbd5e1', borderRadius: '10px' }}
                />
              ) : (
                <>
                  <p>
                    <strong>Mata Pelajaran:</strong> {rpp.subjectLabel} · <strong>Durasi:</strong> {rpp.durationMinutes}{' '}
                    Menit · <strong>Sasaran:</strong> {rpp.targetAges}
                  </p>
                  <p>
                    <strong>Ringkasan Pelaksanaan:</strong> Mulai dari pengenalan konsep pada tab <em>Materi</em> (10
                    menit), lanjutkan praktik langsung pada tab <em>Latihan</em> ({Math.max(15, rpp.durationMinutes - 10)}{' '}
                    menit), dan tutup dengan ulasan Raport bintang bersama siswa.
                  </p>
                </>
              )}
            </div>
          )}

          <div className="fs-footer-cta">
            <button
              type="button"
              className="btn btn-leaf"
              onClick={() => handleMarkDone('rpp', 'materi')}
            >
              <Icon name="check" size={17} /> {progress.rpp ? 'Lanjut ke Materi' : 'Tandai RPP Selesai & Buka Materi'}
            </button>
          </div>
        </section>
      )}

      {activeTab === 'materi' && (
        <section className="fs-materi-panel" aria-label={`Materi ${rpp.subjectLabel}`}>
          {materiContent}
          <div className="fs-footer-cta clean-card">
            <div>
              <strong>Sudah paham materinya?</strong>
              <small>Tandai selesai lalu langsung praktik seru di tab Latihan!</small>
            </div>
            <button
              type="button"
              className="btn btn-leaf"
              onClick={() => handleMarkDone('materi', 'latihan')}
            >
              <Icon name="play" size={17} /> {progress.materi ? 'Masuk ke Latihan' : 'Selesai Materi & Mulai Latihan'}
            </button>
          </div>
        </section>
      )}

      {activeTab === 'latihan' && (
        <section className="fs-latihan-panel" aria-label={`Latihan ${rpp.subjectLabel}`}>
          {latihanContent}
        </section>
      )}
    </div>
  );
}
