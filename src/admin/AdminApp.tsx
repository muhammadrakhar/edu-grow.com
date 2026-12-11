import { useMemo, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { AvatarArt, AVATAR_LIST } from '../components/ArtBadges';
import {
  exportAll,
  importAll,
  saveModules,
  savePlatforms,
  saveSettings,
  uid,
  useModules,
  usePeserta,
  usePlatforms,
  useRaport,
  useSettings,
  type AgeGroup,
  type Material,
  type Module,
  type Platform,
} from '../lib/store';
import {
  deleteUserAccount,
  logoutAdmin,
  registerUserAsync,
  updateAdminCredentials,
  useAdminSession,
  useUserAccounts,
} from '../lib/auth';
import { ADMINER_URL, useDbStatus } from '../lib/db';
import '../styles/admin.css';

const AGE_OPTS: AgeGroup[] = ['4-5', '6-7', '8-9'];
const CAT_META: Record<Module['category'], { label: string; color: string; bg: string }> = {
  calistung: { label: 'Calistung', color: '#16793B', bg: '#DCFCE7' },
  shalat: { label: 'Salat Kids', color: '#0F766E', bg: '#CCFBF1' },
  ngaji: { label: 'Ngaji Kids', color: '#5B21B6', bg: '#EDE9FE' },
  tahsin: { label: 'Tahsin', color: '#B45309', bg: '#FEF3C7' },
  umum: { label: 'Tematik / Umum', color: '#1D4ED8', bg: '#DBEAFE' },
};

/* ==================== 1. DASHBOARD OVERVIEW ==================== */
function DashboardHome() {
  const admin = useAdminSession();
  const db = useDbStatus();
  const modules = useModules();
  const platforms = usePlatforms();
  const peserta = usePeserta();
  const accounts = useUserAccounts();
  const raports = useRaport();

  const totalStudents = Math.max(peserta.length, accounts.length);
  const avgScore = raports.length
    ? Math.round(raports.reduce((a, r) => a + r.score, 0) / raports.length)
    : 91;

  return (
    <div className="adm-page">
      <section className="adm-welcome">
        <div>
          <span className="adm-eyebrow">Dashboard Pendidik EduGrow</span>
          <h1>Selamat bertugas, {admin?.name.split(',')[0] ?? 'Admin'}!</h1>
          <p>Kelola modul belajar, tautan bahan ajar, platform eksternal klien, serta pantau perkembangan siswa dari satu tempat.</p>
        </div>
        <div className="adm-quick-btns">
          <Link to="/admin/modul?new=1" className="adm-btn is-primary">
            <Icon name="plus" size={17} /> Tambah Modul
          </Link>
          <Link to="/admin/peserta" className="adm-btn is-soft">
            <Icon name="users" size={17} /> Data Siswa
          </Link>
          <a href={db.adminerUrl || ADMINER_URL} target="_blank" rel="noreferrer" className="adm-btn is-soft">
            <Icon name="out" size={17} /> {db.connected ? 'Adminer DB (Online)' : 'Buka Adminer DB'}
          </a>
        </div>
      </section>

      <section className="adm-stats-row">
        <div className="adm-stat-card is-blue">
          <div className="adm-stat-top">
            <span>Siswa Terdaftar</span>
            <div className="adm-stat-icon"><Icon name="users" size={19} /></div>
          </div>
          <strong>{totalStudents}</strong>
          <small>{accounts.length} akun login aktif</small>
        </div>
        <div className="adm-stat-card is-green">
          <div className="adm-stat-top">
            <span>Modul Tayang</span>
            <div className="adm-stat-icon"><Icon name="bag" size={19} /></div>
          </div>
          <strong>{modules.filter((m) => m.published).length}</strong>
          <small>Dari {modules.length} total modul</small>
        </div>
        <div className="adm-stat-card is-purple">
          <div className="adm-stat-top">
            <span>Platform Klien</span>
            <div className="adm-stat-icon"><Icon name="out" size={19} /></div>
          </div>
          <strong>{platforms.length}</strong>
          <small>Terhubung tombol Back</small>
        </div>
        <div className="adm-stat-card is-amber">
          <div className="adm-stat-top">
            <span>Rata-Rata Skor</span>
            <div className="adm-stat-icon"><Icon name="trophy" size={19} /></div>
          </div>
          <strong>{avgScore}/100</strong>
          <small>{raports.length} sesi raport tercatat</small>
        </div>
      </section>

      <div className="adm-overview-grid">
        <section className="adm-panel">
          <div className="adm-panel-head">
            <h2>Modul Pembelajaran Aktif</h2>
            <Link to="/admin/modul" className="adm-link">Kelola semua →</Link>
          </div>
          <div className="adm-compact-list">
            {modules.slice(0, 4).map((m) => {
              const cm = CAT_META[m.category];
              return (
                <div key={m.id} className="adm-compact-row">
                  <div>
                    <span className="adm-pill" style={{ background: cm.bg, color: cm.color }}>{cm.label}</span>
                    <strong>{m.title}</strong>
                    <small>Usia {m.ages.join(', ')} thn · {m.materials.length} link bahan ajar</small>
                  </div>
                  <span className={`adm-status-dot ${m.published ? 'is-live' : ''}`}>
                    {m.published ? 'Tayang' : 'Draf'}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="adm-panel">
          <div className="adm-panel-head">
            <h2>Akun Siswa Terbaru</h2>
            <Link to="/admin/peserta" className="adm-link">Lihat semua →</Link>
          </div>
          <div className="adm-compact-list">
            {accounts.slice(0, 4).map((u) => (
              <div key={u.id} className="adm-compact-row is-user">
                <AvatarArt id={u.avatar} size={40} />
                <div className="adm-grow">
                  <strong>{u.name}</strong>
                  <small>@{u.username} · Usia {u.age} thn {u.parentName ? `· ${u.parentName}` : ''}</small>
                </div>
                <span className="adm-pill">Aktif</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

/* ==================== 2. MODUL & BAHAN AJAR (GUIDED UX) ==================== */
type DestKind = 'internal' | 'external' | 'materials';

function ModulManager() {
  const modules = useModules();
  const platforms = usePlatforms();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | Module['category']>('all');
  const [editing, setEditing] = useState<boolean>(() => new URLSearchParams(window.location.search).get('new') === '1');
  const [toast, setToast] = useState('');

  const emptyForm = () => ({
    id: '' as string,
    title: '',
    category: 'calistung' as Module['category'],
    ages: ['4-5', '6-7'] as AgeGroup[],
    summary: '',
    destKind: 'internal' as DestKind,
    internalPath: '/calistung',
    platformId: platforms[0]?.id ?? '',
    materials: [{ label: '', url: '' }] as Material[],
    published: true,
  });

  const [form, setForm] = useState(emptyForm);

  const openNew = () => {
    setForm(emptyForm());
    setEditing(true);
  };

  const openEdit = (m: Module) => {
    const destKind: DestKind = m.platformId ? 'external' : m.internalPath ? 'internal' : 'materials';
    setForm({
      id: m.id,
      title: m.title,
      category: m.category,
      ages: m.ages,
      summary: m.summary,
      destKind,
      internalPath: m.internalPath || '/calistung',
      platformId: m.platformId || platforms[0]?.id || '',
      materials: m.materials.length ? m.materials : [{ label: '', url: '' }],
      published: m.published,
    });
    setEditing(true);
  };

  const togglePublish = (m: Module) => {
    saveModules(modules.map((x) => (x.id === m.id ? { ...x, published: !x.published } : x)));
  };

  const toggleAge = (a: AgeGroup) =>
    setForm((f) => ({
      ...f,
      ages: f.ages.includes(a) ? (f.ages.length > 1 ? f.ages.filter((x) => x !== a) : f.ages) : [...f.ages, a],
    }));

  const updateMat = (i: number, patch: Partial<Material>) =>
    setForm((f) => ({ ...f, materials: f.materials.map((m, idx) => (idx === i ? { ...m, ...patch } : m)) }));

  const onSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const cleanMaterials = form.materials
      .map((m) => ({ label: m.label.trim() || 'Bahan Ajar', url: m.url.trim() }))
      .filter((m) => m.url.length > 0);

    const item: Module = {
      id: form.id || `m-${uid()}`,
      title: form.title.trim(),
      category: form.category,
      ages: form.ages,
      summary: form.summary.trim(),
      internalPath: form.destKind === 'internal' ? form.internalPath : undefined,
      platformId: form.destKind === 'external' ? form.platformId : undefined,
      materials: cleanMaterials,
      published: form.published,
      updatedAt: new Date().toISOString(),
    };

    saveModules(form.id ? modules.map((m) => (m.id === form.id ? item : m)) : [item, ...modules]);
    setEditing(false);
    setToast(`Modul “${item.title}” berhasil disimpan.`);
  };

  const shown = modules.filter(
    (m) =>
      (catFilter === 'all' || m.category === catFilter) &&
      (m.title.toLowerCase().includes(search.toLowerCase()) || m.summary.toLowerCase().includes(search.toLowerCase())),
  );

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h1>Modul & Link Bahan Ajar</h1>
          <p>Atur materi yang tampil di halaman Tas Modul Anak beserta lampiran PDF, Video, atau pengalihan platform klien.</p>
        </div>
        {!editing && (
          <button type="button" className="adm-btn is-primary" onClick={openNew}>
            <Icon name="plus" size={18} /> Tambah Modul Baru
          </button>
        )}
      </div>

      {toast && <div className="adm-toast" role="status">{toast}</div>}

      {editing ? (
        <form className="adm-panel adm-wizard" onSubmit={onSave}>
          <div className="adm-panel-head">
            <h2>{form.id ? 'Edit Modul Pembelajaran' : 'Buat Modul Pembelajaran Baru'}</h2>
            <button type="button" className="adm-btn is-soft" onClick={() => setEditing(false)}>
              Kembali ke Daftar
            </button>
          </div>

          {/* Step 1 */}
          <div className="adm-step-block">
            <span className="adm-step-num">Langkah 1 · Identitas Modul</span>
            <div className="adm-grid-2">
              <label className="adm-input">
                <span>Judul Modul *</span>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Contoh: Mengenal Huruf & Angka Ceria"
                  required
                />
              </label>

              <label className="adm-input">
                <span>Kategori Pelajaran</span>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Module['category'] })}>
                  {Object.entries(CAT_META).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="adm-input">
              <span>Rentang Usia yang Sesuai (bisa pilih lebih dari satu)</span>
              <div className="adm-chip-group">
                {AGE_OPTS.map((a) => (
                  <button
                    type="button"
                    key={a}
                    className={`adm-choice-chip ${form.ages.includes(a) ? 'is-on' : ''}`}
                    onClick={() => toggleAge(a)}
                  >
                    {form.ages.includes(a) ? '✓ ' : ''}Usia {a} Tahun
                  </button>
                ))}
              </div>
            </div>

            <label className="adm-input">
              <span>Deskripsi Singkat untuk Anak & Orang Tua *</span>
              <textarea
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="Ceritakan apa yang akan dipelajari di modul ini…"
                required
              />
            </label>
          </div>

          {/* Step 2 */}
          <div className="adm-step-block">
            <span className="adm-step-num">Langkah 2 · Tujuan Saat Anak Menekan Tombol Mulai</span>
            <div className="adm-radio-cards">
              <button
                type="button"
                className={`adm-radio-card ${form.destKind === 'internal' ? 'is-on' : ''}`}
                onClick={() => setForm({ ...form, destKind: 'internal' })}
              >
                <strong>Fitur Interaktif EduGrow</strong>
                <small>Arahkan langsung ke latihan Calistung, Salat Kids, atau Ngaji Kids.</small>
              </button>
              <button
                type="button"
                className={`adm-radio-card ${form.destKind === 'external' ? 'is-on' : ''}`}
                onClick={() => setForm({ ...form, destKind: 'external' })}
              >
                <strong>Platform Eksternal Klien</strong>
                <small>Buka web/aplikasi eksternal klien lengkap dengan tombol Back ke EduGrow.</small>
              </button>
              <button
                type="button"
                className={`adm-radio-card ${form.destKind === 'materials' ? 'is-on' : ''}`}
                onClick={() => setForm({ ...form, destKind: 'materials' })}
              >
                <strong>Khusus Bahan Ajar</strong>
                <small>Hanya menampilkan daftar tautan PDF / Video / Lembar Kerja di bawah.</small>
              </button>
            </div>

            {form.destKind === 'internal' && (
              <label className="adm-input">
                <span>Pilih Halaman Interaktif Tujuan</span>
                <select value={form.internalPath} onChange={(e) => setForm({ ...form, internalPath: e.target.value })}>
                  <option value="/calistung">Calistung (Baca, Tulis, Hitung — 3 Mode)</option>
                  <option value="/salat">Salat Kids (Alur Berurutan + Kamera AI)</option>
                  <option value="/ngaji">Ngaji Kids (Lentera Iqro 5 Jilid)</option>
                </select>
              </label>
            )}

            {form.destKind === 'external' && (
              <label className="adm-input">
                <span>Pilih Platform Eksternal Klien</span>
                <select value={form.platformId} onChange={(e) => setForm({ ...form, platformId: e.target.value })}>
                  {platforms.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {/* Step 3 */}
          <div className="adm-step-block">
            <span className="adm-step-num">Langkah 3 · Lampiran Link Bahan Ajar (Opsional)</span>
            <div className="adm-mat-stack">
              {form.materials.map((mt, i) => (
                <div key={i} className="adm-mat-line">
                  <input
                    value={mt.label}
                    onChange={(e) => updateMat(i, { label: e.target.value })}
                    placeholder="Judul bahan (mis. Buku PDF Iqro / Video Lagu)"
                  />
                  <input
                    type="url"
                    value={mt.url}
                    onChange={(e) => updateMat(i, { url: e.target.value })}
                    placeholder="https://..."
                  />
                  <button
                    type="button"
                    className="adm-del-btn"
                    aria-label="Hapus link"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        materials: f.materials.length > 1 ? f.materials.filter((_, idx) => idx !== i) : [{ label: '', url: '' }],
                      }))
                    }
                  >
                    <Icon name="trash" size={17} />
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="adm-btn is-soft"
              onClick={() => setForm((f) => ({ ...f, materials: [...f.materials, { label: '', url: '' }] }))}
            >
              <Icon name="plus" size={16} /> Tambah Baris Bahan Ajar
            </button>
          </div>

          <div className="adm-wizard-foot">
            <label className="adm-switch-label">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
              />
              <span>Langsung tayangkan di halaman Modul Anak</span>
            </label>

            <div className="adm-quick-btns">
              <button type="button" className="adm-btn is-soft" onClick={() => setEditing(false)}>
                Batal
              </button>
              <button type="submit" className="adm-btn is-primary">
                <Icon name="check" size={18} /> Simpan Modul
              </button>
            </div>
          </div>
        </form>
      ) : (
        <>
          <div className="adm-filter-bar">
            <input
              className="adm-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau isi modul…"
            />
            <div className="adm-chip-group">
              <button
                type="button"
                className={`adm-choice-chip ${catFilter === 'all' ? 'is-on' : ''}`}
                onClick={() => setCatFilter('all')}
              >
                Semua ({modules.length})
              </button>
              {Object.entries(CAT_META).map(([k, v]) => (
                <button
                  type="button"
                  key={k}
                  className={`adm-choice-chip ${catFilter === k ? 'is-on' : ''}`}
                  onClick={() => setCatFilter(k as Module['category'])}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="adm-cards-grid">
            {shown.map((m) => {
              const cm = CAT_META[m.category];
              const plat = platforms.find((p) => p.id === m.platformId);
              return (
                <article key={m.id} className="adm-mod-card">
                  <div className="adm-mod-top">
                    <span className="adm-pill" style={{ background: cm.bg, color: cm.color }}>{cm.label}</span>
                    <button
                      type="button"
                      className={`adm-toggle-pill ${m.published ? 'is-live' : ''}`}
                      onClick={() => togglePublish(m)}
                      title="Klik untuk mengubah status tayang"
                    >
                      {m.published ? '● Tayang' : '○ Draf'}
                    </button>
                  </div>

                  <h3>{m.title}</h3>
                  <p>{m.summary}</p>

                  <div className="adm-mod-meta">
                    <span>👶 Usia {m.ages.join(', ')} thn</span>
                    <span>📎 {m.materials.length} bahan ajar</span>
                    {m.internalPath && <span>🎯 Fitur: {m.internalPath}</span>}
                    {plat && <span>🌐 Platform: {plat.name}</span>}
                  </div>

                  <div className="adm-mod-actions">
                    <button type="button" className="adm-btn is-soft" onClick={() => openEdit(m)}>
                      <Icon name="edit" size={16} /> Edit Modul
                    </button>
                    <button
                      type="button"
                      className="adm-btn is-danger-soft"
                      onClick={() => saveModules(modules.filter((x) => x.id !== m.id))}
                    >
                      <Icon name="trash" size={16} /> Hapus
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

/* ==================== 3. EXTERNAL CLIENT PLATFORMS ==================== */
function PlatformManager() {
  const platforms = usePlatforms();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');

  const openNew = () => {
    setEditId(null);
    setName('');
    setUrl('');
    setNote('');
    setShowForm(true);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    const item: Platform = { id: editId ?? uid(), name: name.trim(), url: url.trim(), note: note.trim() };
    savePlatforms(editId ? platforms.map((p) => (p.id === editId ? item : p)) : [item, ...platforms]);
    setShowForm(false);
  };

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h1>Platform Eksternal Klien</h1>
          <p>Setiap tautan yang ditambahkan otomatis dibungkus dengan bar navigasi <strong>“Kembali ke EduGrow”</strong> saat dibuka siswa.</p>
        </div>
        {!showForm && (
          <button type="button" className="adm-btn is-primary" onClick={openNew}>
            <Icon name="plus" size={18} /> Hubungkan Platform Baru
          </button>
        )}
      </div>

      {showForm && (
        <form className="adm-panel adm-wizard" onSubmit={onSubmit}>
          <div className="adm-panel-head">
            <h2>{editId ? 'Edit Platform Eksternal' : 'Tambah Platform Eksternal Klien'}</h2>
            <button type="button" className="adm-btn is-soft" onClick={() => setShowForm(false)}>Tutup</button>
          </div>
          <div className="adm-grid-2">
            <label className="adm-input">
              <span>Nama Platform / Layanan *</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Mis. Edugrow Tahsin / Portal Kuis" required />
            </label>
            <label className="adm-input">
              <span>Alamat URL Lengkap (https://) *</span>
              <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." required />
            </label>
          </div>
          <label className="adm-input">
            <span>Keterangan Singkat</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Penjelasan fungsi platform bagi siswa/guru" />
          </label>
          <div className="adm-quick-btns">
            <button type="submit" className="adm-btn is-primary">
              <Icon name="check" size={17} /> Simpan Platform
            </button>
            <button type="button" className="adm-btn is-soft" onClick={() => setShowForm(false)}>Batal</button>
          </div>
        </form>
      )}

      <div className="adm-cards-grid">
        {platforms.map((p) => (
          <article key={p.id} className="adm-mod-card">
            <div className="adm-mod-top">
              <span className="adm-pill" style={{ background: '#E0F2FE', color: '#0369A1' }}>Platform Klien</span>
            </div>
            <h3>{p.name}</h3>
            <p>{p.note || 'Terhubung ke jembatan eksternal EduGrow.'}</p>
            <code className="adm-url-code">{p.url}</code>
            <div className="adm-mod-actions">
              <Link to={`/jelajah/${p.id}?from=/admin/platform`} className="adm-btn is-primary">
                <Icon name="out" size={16} /> Tes Buka + Tombol Back
              </Link>
              <button
                type="button"
                className="adm-btn is-soft"
                onClick={() => { setEditId(p.id); setName(p.name); setUrl(p.url); setNote(p.note); setShowForm(true); }}
              >
                Edit
              </button>
              <button
                type="button"
                className="adm-btn is-danger-soft"
                onClick={() => savePlatforms(platforms.filter((x) => x.id !== p.id))}
              >
                Hapus
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ==================== 4. DATA SISWA & AKUN PESERTA ==================== */
function PesertaViewer() {
  const peserta = usePeserta();
  const accounts = useUserAccounts();
  const [q, setQ] = useState('');
  const [ageFilter, setAgeFilter] = useState<'all' | AgeGroup>('all');
  const [adding, setAdding] = useState(false);

  // Quick register student account from Admin
  const [sName, setSName] = useState('');
  const [sUser, setSUser] = useState('');
  const [sPin, setSPin] = useState('1234');
  const [sAge, setSAge] = useState<AgeGroup>('6-7');
  const [sAvatar, setSAvatar] = useState('kucing');
  const [msg, setMsg] = useState('');

  // Merge accounts + peserta cleanly
  const rows = useMemo(() => {
    const map = new Map<string, {
      id: string;
      name: string;
      username?: string;
      parentName?: string;
      age: AgeGroup;
      avatar: string;
      lastActive: string;
      cal: number;
      sha: number;
      nga: number;
    }>();

    peserta.forEach((p) => {
      const getAvg = (a: 'calistung' | 'shalat' | 'ngaji') => p.summary?.find((s) => s.area === a)?.avg ?? 0;
      map.set(p.id, {
        id: p.id,
        name: p.name,
        age: p.age,
        avatar: p.avatar,
        lastActive: p.lastActive.slice(0, 10),
        cal: getAvg('calistung'),
        sha: getAvg('shalat'),
        nga: getAvg('ngaji'),
      });
    });

    accounts.forEach((u) => {
      const ex = map.get(u.id);
      map.set(u.id, {
        id: u.id,
        name: u.name,
        username: u.username,
        parentName: u.parentName,
        age: u.age,
        avatar: u.avatar,
        lastActive: ex?.lastActive ?? u.createdAt.slice(0, 10),
        cal: ex?.cal ?? 0,
        sha: ex?.sha ?? 0,
        nga: ex?.nga ?? 0,
      });
    });

    return Array.from(map.values()).filter(
      (r) =>
        (ageFilter === 'all' || r.age === ageFilter) &&
        (r.name.toLowerCase().includes(q.toLowerCase()) || (r.username ?? '').toLowerCase().includes(q.toLowerCase())),
    );
  }, [peserta, accounts, ageFilter, q]);

  const createStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await registerUserAsync({
      name: sName,
      username: sUser,
      password: sPin,
      age: sAge,
      avatar: sAvatar,
      autoLogin: false,
    });
    if (!res.ok) {
      setMsg(res.error);
      return;
    }
    setMsg(`Akun siswa ${res.user.name} (@${res.user.username}) berhasil disimpan ke database MySQL!`);
    setSName('');
    setSUser('');
    setAdding(false);
  };

  const downloadCsv = () => {
    const header = 'Nama,Username,Usia,Rata Calistung,Rata Salat,Rata Ngaji,Terakhir Aktif';
    const csvRows = rows.map(
      (r) => `"${r.name.replace(/"/g, '""')}",${r.username ?? '-'},${r.age},${r.cal},${r.sha},${r.nga},${r.lastActive}`,
    );
    const blob = new Blob([[header, ...csvRows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `data-siswa-edugrow-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h1>Data Siswa & Capaian Belajar</h1>
          <p>Pantau daftar akun siswa terdaftar, kelompok usia, serta ringkasan nilai rata-rata tiap bidang belajar.</p>
        </div>
        <div className="adm-quick-btns">
          <button type="button" className="adm-btn is-soft" onClick={downloadCsv} disabled={!rows.length}>
            Unduh CSV
          </button>
          <button type="button" className="adm-btn is-primary" onClick={() => setAdding((a) => !a)}>
            <Icon name="plus" size={18} /> Buat Akun Siswa
          </button>
        </div>
      </div>

      {msg && <div className="adm-toast">{msg}</div>}

      {adding && (
        <form className="adm-panel adm-wizard" onSubmit={createStudent}>
          <div className="adm-panel-head">
            <h2>Daftarkan Akun Login Siswa Baru</h2>
            <button type="button" className="adm-btn is-soft" onClick={() => setAdding(false)}>Tutup</button>
          </div>
          <div className="adm-grid-2">
            <label className="adm-input">
              <span>Nama Lengkap / Panggilan Siswa *</span>
              <input value={sName} onChange={(e) => setSName(e.target.value)} placeholder="Contoh: Zahra Humaira" required />
            </label>
            <label className="adm-input">
              <span>Username Login *</span>
              <input value={sUser} onChange={(e) => setSUser(e.target.value)} placeholder="contoh: zahra01" required />
            </label>
            <label className="adm-input">
              <span>PIN Login Siswa *</span>
              <input value={sPin} onChange={(e) => setSPin(e.target.value)} placeholder="1234" required />
            </label>
            <label className="adm-input">
              <span>Kelompok Usia</span>
              <select value={sAge} onChange={(e) => setSAge(e.target.value as AgeGroup)}>
                {AGE_OPTS.map((a) => (
                  <option key={a} value={a}>Usia {a} Tahun</option>
                ))}
              </select>
            </label>
          </div>
          <div className="adm-input">
            <span>Karakter Avatar</span>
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
          <button type="submit" className="adm-btn is-primary">Simpan Akun Siswa</button>
        </form>
      )}

      <div className="adm-filter-bar">
        <input
          className="adm-search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari nama atau username siswa…"
        />
        <div className="adm-chip-group">
          <button type="button" className={`adm-choice-chip ${ageFilter === 'all' ? 'is-on' : ''}`} onClick={() => setAgeFilter('all')}>
            Semua Usia
          </button>
          {AGE_OPTS.map((a) => (
            <button key={a} type="button" className={`adm-choice-chip ${ageFilter === a ? 'is-on' : ''}`} onClick={() => setAgeFilter(a)}>
              {a} Tahun
            </button>
          ))}
        </div>
      </div>

      <section className="adm-panel adm-students-panel">
        {/* Desktop Table View */}
        <div className="adm-table-wrap adm-desktop-only">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Siswa</th>
                <th>Usia</th>
                <th>Calistung</th>
                <th>Salat Kids</th>
                <th>Ngaji Kids</th>
                <th>Aktif</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="adm-student-cell">
                      <AvatarArt id={r.avatar} size={36} />
                      <div>
                        <strong>{r.name}</strong>
                        <small>{r.username ? `@${r.username}` : 'Profil lokal'} {r.parentName ? `· ${r.parentName}` : ''}</small>
                      </div>
                    </div>
                  </td>
                  <td><span className="adm-pill">{r.age} thn</span></td>
                  <td><ScoreBar val={r.cal} color="#22C55E" /></td>
                  <td><ScoreBar val={r.sha} color="#14B8A6" /></td>
                  <td><ScoreBar val={r.nga} color="#8B5CF6" /></td>
                  <td className="adm-date-cell">{r.lastActive}</td>
                  <td className="adm-act-col">
                    <button
                      type="button"
                      className="adm-del-btn"
                      title="Hapus akun siswa dari database"
                      onClick={() => deleteUserAccount(r.id)}
                    >
                      <Icon name="trash" size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Clean Natural Mobile Student Cards (Zero forced table-cell stretching) */}
        <div className="adm-student-cards adm-mobile-only">
          {rows.map((r) => (
            <article key={r.id} className="adm-stu-card">
              <div className="adm-stu-head">
                <div className="adm-student-cell">
                  <AvatarArt id={r.avatar} size={38} />
                  <div>
                    <strong>{r.name}</strong>
                    <small>{r.username ? `@${r.username}` : 'Lokal'} · {r.age} thn</small>
                  </div>
                </div>
                <button
                  type="button"
                  className="adm-del-btn"
                  title="Hapus siswa"
                  onClick={() => deleteUserAccount(r.id)}
                >
                  <Icon name="trash" size={15} />
                </button>
              </div>
              <div className="adm-stu-scores">
                <div>
                  <span>Calistung</span>
                  <b style={{ color: r.cal ? '#15803D' : '#94A3B8' }}>{r.cal ? `${r.cal}` : '—'}</b>
                </div>
                <div>
                  <span>Salat</span>
                  <b style={{ color: r.sha ? '#0F766E' : '#94A3B8' }}>{r.sha ? `${r.sha}` : '—'}</b>
                </div>
                <div>
                  <span>Ngaji</span>
                  <b style={{ color: r.nga ? '#6D28D9' : '#94A3B8' }}>{r.nga ? `${r.nga}` : '—'}</b>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function ScoreBar({ val, color }: { val: number; color: string }) {
  if (!val) return <span className="adm-muted">Belum mulai</span>;
  return (
    <div className="adm-scorebar">
      <div className="adm-scorebar-track">
        <div className="adm-scorebar-fill" style={{ width: `${val}%`, background: color }} />
      </div>
      <b>{val}</b>
    </div>
  );
}

/* ==================== 5. PENGATURAN & AKUN ADMIN ==================== */
function PengaturanAdmin() {
  const settings = useSettings();
  const admin = useAdminSession();

  const [teacher, setTeacher] = useState(settings.teacher);
  const [address, setAddress] = useState(settings.address);
  const [phone, setPhone] = useState(settings.phone);

  const [admName, setAdmName] = useState(admin?.name ?? settings.teacher);
  const [admEmail, setAdmEmail] = useState(admin?.email ?? 'admin@edugrow.id');
  const [admPass, setAdmPass] = useState('');
  const [msg, setMsg] = useState('');

  const saveLembaga = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings({ ...settings, teacher: teacher.trim(), address: address.trim(), phone: phone.trim() });
    setMsg('Informasi lembaga berhasil diperbarui.');
  };

  const saveAkun = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminCredentials({ name: admName, email: admEmail, newPassword: admPass });
    setAdmPass('');
    setMsg('Kredensial akun Admin berhasil diperbarui.');
  };

  const downloadBackup = () => {
    const blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `edugrow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  const onImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => {
      try {
        importAll(JSON.parse(txt));
        setMsg('Cadangan data JSON berhasil dipulihkan.');
      } catch {
        setMsg('Berkas JSON tidak valid.');
      }
    });
  };

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <h1>Pengaturan Lembaga & Akun Admin</h1>
          <p>Sesuaikan kontak lembaga, akun login pendidik, serta pencadangan paket modul dan data pendukung.</p>
        </div>
      </div>

      {msg && <div className="adm-toast">{msg}</div>}

      <div className="adm-overview-grid">
        <form className="adm-panel adm-wizard" onSubmit={saveLembaga}>
          <h2>Profil & Kontak Lembaga</h2>
          <label className="adm-input">
            <span>Nama Pendidik / Penanggung Jawab</span>
            <input value={teacher} onChange={(e) => setTeacher(e.target.value)} />
          </label>
          <label className="adm-input">
            <span>Kota / Alamat Lembaga</span>
            <input value={address} onChange={(e) => setAddress(e.target.value)} />
          </label>
          <label className="adm-input">
            <span>Nomor WhatsApp Pendamping</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <button type="submit" className="adm-btn is-primary">Simpan Kontak Lembaga</button>
        </form>

        <form className="adm-panel adm-wizard" onSubmit={saveAkun}>
          <h2>Keamanan Akun Login Admin</h2>
          <label className="adm-input">
            <span>Nama Admin</span>
            <input value={admName} onChange={(e) => setAdmName(e.target.value)} required />
          </label>
          <label className="adm-input">
            <span>Email Login Admin</span>
            <input value={admEmail} onChange={(e) => setAdmEmail(e.target.value)} required />
          </label>
          <label className="adm-input">
            <span>Kata Sandi Baru (kosongkan jika tidak diganti)</span>
            <input type="password" value={admPass} onChange={(e) => setAdmPass(e.target.value)} placeholder="Minimal 6 karakter" />
          </label>
          <button type="submit" className="adm-btn is-primary">Perbarui Akun Admin</button>
        </form>
      </div>

      <section className="adm-panel adm-backup-bar">
        <div>
          <h2>Cadangkan / Pindahkan Paket Data</h2>
          <p>Ekspor seluruh susunan modul, link bahan ajar, platform eksternal, dan rekap peserta ke berkas JSON.</p>
        </div>
        <div className="adm-quick-btns">
          <button type="button" className="adm-btn is-soft" onClick={downloadBackup}>
            Ekspor JSON
          </button>
          <label className="adm-btn is-soft adm-file-label">
            Impor JSON
            <input type="file" accept="application/json" onChange={onImport} hidden />
          </label>
        </div>
      </section>
    </div>
  );
}

/* ==================== MAIN ADMIN SHELL ==================== */
export default function AdminApp() {
  const admin = useAdminSession();
  const db = useDbStatus();
  const nav = useNavigate();

  return (
    <div className="adm-layout">
      <aside className="adm-sidebar">
        <div className="adm-brand-bar">
          <div className="adm-logo">
            <img src="/favicon.svg" alt="" width={36} height={36} />
            <div>
              <strong>EduGrow</strong>
              <span>Portal Admin</span>
            </div>
          </div>
          <div className="adm-mobile-actions">
            <span className={`adm-db-dot ${db.connected ? 'is-on' : ''}`} title={db.connected ? `MySQL: ${db.dbName}` : 'Cache Lokal'}>
              {db.connected ? 'DB' : 'Lokal'}
            </span>
            <a
              href={db.adminerUrl || ADMINER_URL}
              target="_blank"
              rel="noreferrer"
              className="adm-btn is-soft adm-btn-compact"
              title="Buka Database (Adminer)"
            >
              <Icon name="out" size={16} />
            </a>
            <Link to="/" className="adm-btn is-soft adm-btn-compact" title="Beranda Anak">
              <Icon name="home" size={16} />
            </Link>
            <button
              type="button"
              className="adm-btn is-danger-soft adm-btn-compact"
              title="Keluar Admin"
              onClick={() => {
                logoutAdmin();
                nav('/masuk?role=admin', { replace: true });
              }}
            >
              <Icon name="logout" size={16} />
            </button>
          </div>
        </div>

        <nav className="adm-menu" aria-label="Menu portal admin">
          <NavLink to="/admin" end>
            <Icon name="grid" size={19} /> Ringkasan
          </NavLink>
          <NavLink to="/admin/modul">
            <Icon name="bag" size={19} /> Modul & Bahan Ajar
          </NavLink>
          <NavLink to="/admin/platform">
            <Icon name="out" size={19} /> Platform Eksternal
          </NavLink>
          <NavLink to="/admin/peserta">
            <Icon name="users" size={19} /> Data Siswa
          </NavLink>
          <NavLink to="/admin/pengaturan">
            <Icon name="gear" size={19} /> Pengaturan
          </NavLink>
          <a href={db.adminerUrl || ADMINER_URL} target="_blank" rel="noreferrer">
            <Icon name="out" size={19} /> Database (Adminer)
          </a>
        </nav>

        <div className="adm-side-foot">
          <div className="adm-user-box">
            <strong>{admin?.name ?? 'Admin EduGrow'}</strong>
            <small>{admin?.email}</small>
            <small style={{ color: db.connected ? '#15803D' : '#B45309', fontWeight: 600 }}>
              {db.connected ? `● MySQL: ${db.dbName}` : '○ Mode Cache Lokal'}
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
                logoutAdmin();
                nav('/masuk?role=admin', { replace: true });
              }}
            >
              <Icon name="logout" size={15} /> Keluar
            </button>
          </div>
        </div>
      </aside>

      <main className="adm-content">
        <Routes>
          <Route index element={<DashboardHome />} />
          <Route path="modul" element={<ModulManager />} />
          <Route path="platform" element={<PlatformManager />} />
          <Route path="peserta" element={<PesertaViewer />} />
          <Route path="pengaturan" element={<PengaturanAdmin />} />
        </Routes>
      </main>

      {/* Mobile Bottom Navigation Bar for Admin (5 clear tabs, zero hidden horizontal scrolling) */}
      <nav className="adm-bottomnav" aria-label="Menu bawah admin">
        <NavLink to="/admin" end>
          <Icon name="grid" size={20} />
          <span>Ringkasan</span>
        </NavLink>
        <NavLink to="/admin/modul">
          <Icon name="bag" size={20} />
          <span>Modul</span>
        </NavLink>
        <NavLink to="/admin/platform">
          <Icon name="out" size={20} />
          <span>Platform</span>
        </NavLink>
        <NavLink to="/admin/peserta">
          <Icon name="users" size={20} />
          <span>Siswa</span>
        </NavLink>
        <NavLink to="/admin/pengaturan">
          <Icon name="gear" size={20} />
          <span>Setelan</span>
        </NavLink>
      </nav>
    </div>
  );
}
