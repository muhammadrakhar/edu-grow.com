import { useState } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { Icon } from '../components/Icon';
import {
  exportAll,
  importAll,
  saveModules,
  savePeserta,
  savePlatforms,
  saveSettings,
  sha256,
  uid,
  useModules,
  usePeserta,
  usePlatforms,
  useRaport,
  useSettings,
  type AgeGroup,
  type Material,
  type Module,
  type Peserta,
  type Platform,
} from '../lib/store';
import '../styles/admin.css';

const AGE_OPTS: AgeGroup[] = ['4-5', '6-7', '8-9'];
const INTERNAL_ROUTES = [
  { label: '— Tidak ada (Gunakan Platform Eksternal / Bahan Ajar) —', value: '' },
  { label: 'Calistung Interaktif (/calistung)', value: '/calistung' },
  { label: 'Shalat Kids Seflow (/shalat)', value: '/shalat' },
  { label: 'Ngaji Kids Lentera Iqro (/ngaji)', value: '/ngaji' },
];

function ModulManager() {
  const modules = useModules();
  const platforms = usePlatforms();
  const emptyForm = (): Omit<Module, 'id' | 'updatedAt'> & { id?: string } => ({
    title: '',
    category: 'calistung',
    ages: ['4-5', '6-7'],
    summary: '',
    internalPath: '',
    platformId: '',
    materials: [{ label: '', url: '' }],
    published: true,
  });

  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState('');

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
      id: form.id ?? `m-${uid()}`,
      title: form.title.trim(),
      category: form.category,
      ages: form.ages,
      summary: form.summary.trim(),
      internalPath: form.internalPath || undefined,
      platformId: form.platformId || undefined,
      materials: cleanMaterials,
      published: form.published,
      updatedAt: new Date().toISOString(),
    };

    const next = form.id ? modules.map((m) => (m.id === form.id ? item : m)) : [item, ...modules];
    saveModules(next);
    setForm(emptyForm());
    setNotice(`Modul “${item.title}” tersimpan.`);
  };

  const editItem = (m: Module) => {
    setForm({
      id: m.id,
      title: m.title,
      category: m.category,
      ages: m.ages,
      summary: m.summary,
      internalPath: m.internalPath ?? '',
      platformId: m.platformId ?? '',
      materials: m.materials.length ? m.materials : [{ label: '', url: '' }],
      published: m.published,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="adm-split">
      <form className="adm-card adm-form" onSubmit={onSave}>
        <div className="adm-card-head">
          <h2>{form.id ? 'Edit Modul Pembelajaran' : 'Input Modul & Bahan Ajar Baru'}</h2>
          {form.id && (
            <button type="button" className="adm-btn-ghost" onClick={() => setForm(emptyForm())}>
              Batal Edit
            </button>
          )}
        </div>

        {notice && <p className="adm-toast" role="status">{notice}</p>}

        <label className="adm-field">
          <span>Judul Modul *</span>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Contoh: Mengenal Huruf Vokal & Angka 1–10"
            required
          />
        </label>

        <div className="adm-row2">
          <label className="adm-field">
            <span>Kategori</span>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as Module['category'] })}>
              <option value="calistung">Calistung</option>
              <option value="shalat">Shalat Kids</option>
              <option value="ngaji">Ngaji Kids</option>
              <option value="tahsin">Tahsin</option>
              <option value="umum">Umum / Tematik</option>
            </select>
          </label>

          <div className="adm-field">
            <span>Rentang Usia Anak</span>
            <div className="adm-checks">
              {AGE_OPTS.map((a) => (
                <label key={a} className="adm-check">
                  <input type="checkbox" checked={form.ages.includes(a)} onChange={() => toggleAge(a)} />
                  <span>{a} thn</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <label className="adm-field">
          <span>Ringkasan Modul (ditampilkan ke anak & orang tua)</span>
          <textarea
            rows={3}
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            placeholder="Jelaskan secara singkat kegiatan belajar di modul ini…"
            required
          />
        </label>

        <div className="adm-row2">
          <label className="adm-field">
            <span>Fitur Internal EduGrow (opsional)</span>
            <select value={form.internalPath} onChange={(e) => setForm({ ...form, internalPath: e.target.value })}>
              {INTERNAL_ROUTES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </label>

          <label className="adm-field">
            <span>Pengalihan Platform Eksternal Klien (opsional)</span>
            <select value={form.platformId} onChange={(e) => setForm({ ...form, platformId: e.target.value })}>
              <option value="">— Tidak dialihkan —</option>
              {platforms.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="adm-fieldset">
          <legend>Link Bahan Ajar (PDF, Video, Google Drive, Lembar Kerja)</legend>
          {form.materials.map((mt, i) => (
            <div key={i} className="adm-mat-row">
              <input
                value={mt.label}
                onChange={(e) => updateMat(i, { label: e.target.value })}
                placeholder="Nama bahan (mis. Modul PDF Jilid 1)"
              />
              <input
                type="url"
                value={mt.url}
                onChange={(e) => updateMat(i, { url: e.target.value })}
                placeholder="https://..."
              />
              <button
                type="button"
                className="adm-icon-btn"
                aria-label="Hapus baris bahan ajar"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    materials: f.materials.length > 1 ? f.materials.filter((_, idx) => idx !== i) : [{ label: '', url: '' }],
                  }))
                }
              >
                <Icon name="trash" size={18} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="adm-btn-ghost"
            onClick={() => setForm((f) => ({ ...f, materials: [...f.materials, { label: '', url: '' }] }))}
          >
            <Icon name="plus" size={16} /> Tambah Link Bahan Ajar
          </button>
        </fieldset>

        <label className="adm-check">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
          <span>Tampilkan langsung di halaman Tas Modul Anak</span>
        </label>

        <button type="submit" className="adm-btn-primary">
          <Icon name="check" size={18} /> {form.id ? 'Simpan Perubahan Modul' : 'Tambahkan Modul'}
        </button>
      </form>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Daftar Modul ({modules.length})</h2>
          <Link to="/modul" className="adm-btn-ghost">Lihat di Tampilan Anak</Link>
        </div>

        <div className="adm-list">
          {modules.map((m) => {
            const plat = platforms.find((p) => p.id === m.platformId);
            return (
              <article key={m.id} className="adm-item">
                <div className="adm-item-main">
                  <div className="adm-badges">
                    <span className={`adm-tag tag-${m.category}`}>{m.category}</span>
                    <span className="adm-tag">Usia {m.ages.join(', ')}</span>
                    {!m.published && <span className="adm-tag is-draft">Draf</span>}
                  </div>
                  <h3>{m.title}</h3>
                  <p>{m.summary}</p>
                  <div className="adm-links-meta">
                    {m.internalPath && <span>Rute: <code>{m.internalPath}</code></span>}
                    {plat && (
                      <Link to={`/jelajah/${plat.id}?from=/admin`}>
                        Platform: {plat.name} ↗
                      </Link>
                    )}
                    <span>{m.materials.length} link bahan ajar</span>
                  </div>
                </div>
                <div className="adm-item-actions">
                  <button type="button" className="adm-btn-ghost" onClick={() => editItem(m)}>
                    <Icon name="edit" size={16} /> Edit
                  </button>
                  <button
                    type="button"
                    className="adm-btn-ghost is-danger"
                    onClick={() => saveModules(modules.filter((x) => x.id !== m.id))}
                  >
                    <Icon name="trash" size={16} /> Hapus
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function PlatformManager() {
  const platforms = usePlatforms();
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [note, setNote] = useState('');
  const [editId, setEditId] = useState<string | null>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;
    const item: Platform = { id: editId ?? uid(), name: name.trim(), url: url.trim(), note: note.trim() };
    savePlatforms(editId ? platforms.map((p) => (p.id === editId ? item : p)) : [...platforms, item]);
    setName('');
    setUrl('');
    setNote('');
    setEditId(null);
  };

  return (
    <div className="adm-split">
      <form className="adm-card adm-form" onSubmit={onSubmit}>
        <h2>{editId ? 'Edit Platform Eksternal' : 'Tambah Platform Eksternal Klien'}</h2>
        <p className="adm-help">
          Setiap platform yang didaftarkan di sini otomatis dibuka lewat jembatan <code>/jelajah/:id</code> yang memiliki bar
          <strong> “Kembali ke EduGrow”</strong> tetap di bagian atas layar.
        </p>
        <label className="adm-field">
          <span>Nama Platform *</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Mis. Portal Kuis Sekolah / LMS Klien" required />
        </label>
        <label className="adm-field">
          <span>URL Tujuan (https://) *</span>
          <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." required />
        </label>
        <label className="adm-field">
          <span>Catatan Pendamping</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Keterangan singkat penggunaan platform" />
        </label>
        <div className="adm-btn-row">
          <button type="submit" className="adm-btn-primary">
            <Icon name="check" size={18} /> {editId ? 'Simpan' : 'Tambah Platform'}
          </button>
          {editId && (
            <button type="button" className="adm-btn-ghost" onClick={() => { setEditId(null); setName(''); setUrl(''); setNote(''); }}>
              Batal
            </button>
          )}
        </div>
      </form>

      <section className="adm-card">
        <h2>Platform Terdaftar ({platforms.length})</h2>
        <div className="adm-list">
          {platforms.map((p) => (
            <article key={p.id} className="adm-item">
              <div className="adm-item-main">
                <h3>{p.name}</h3>
                <p>{p.note || 'Tanpa catatan'}</p>
                <code>{p.url}</code>
              </div>
              <div className="adm-item-actions">
                <Link to={`/jelajah/${p.id}?from=/admin/platform`} className="adm-btn-ghost">
                  <Icon name="out" size={16} /> Tes + Tombol Back
                </Link>
                <button
                  type="button"
                  className="adm-btn-ghost"
                  onClick={() => { setEditId(p.id); setName(p.name); setUrl(p.url); setNote(p.note); }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="adm-btn-ghost is-danger"
                  onClick={() => savePlatforms(platforms.filter((x) => x.id !== p.id))}
                >
                  Hapus
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function PesertaViewer() {
  const peserta = usePeserta();
  const raports = useRaport();
  const modules = useModules();
  const [q, setQ] = useState('');
  const [ageFilter, setAgeFilter] = useState<'all' | AgeGroup>('all');
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState<AgeGroup>('6-7');

  const filtered = peserta.filter(
    (p) => (ageFilter === 'all' || p.age === ageFilter) && p.name.toLowerCase().includes(q.toLowerCase()),
  );

  const addManualPeserta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const now = new Date().toISOString();
    const item: Peserta = {
      id: uid(),
      name: newName.trim(),
      age: newAge,
      avatar: '🧒',
      createdAt: now,
      lastActive: now,
      source: 'impor',
      summary: [
        { area: 'calistung', sessions: 0, avg: 0 },
        { area: 'shalat', sessions: 0, avg: 0 },
        { area: 'ngaji', sessions: 0, avg: 0 },
      ],
    };
    savePeserta([item, ...peserta]);
    setNewName('');
  };

  const downloadCsv = () => {
    const header = 'Nama,Usia,Sumber,Terakhir Aktif,Sesi Calistung,Rata Calistung,Sesi Shalat,Rata Shalat,Sesi Ngaji,Rata Ngaji';
    const rows = peserta.map((p) => {
      const getS = (a: 'calistung' | 'shalat' | 'ngaji') => p.summary?.find((s) => s.area === a) ?? { sessions: 0, avg: 0 };
      const c = getS('calistung');
      const s = getS('shalat');
      const n = getS('ngaji');
      return `"${p.name.replace(/"/g, '""')}",${p.age},${p.source},${p.lastActive.slice(0, 10)},${c.sessions},${c.avg},${s.sessions},${s.avg},${n.sessions},${n.avg}`;
    });
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `peserta-edugrow-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <div className="adm-stack">
      <section className="adm-kpi-grid" aria-label="Ringkasan data pendukung">
        <div className="adm-kpi">
          <span>Total Peserta Terdata</span>
          <strong>{peserta.length}</strong>
          <small>Perangkat lokal & daftar kelas</small>
        </div>
        <div className="adm-kpi">
          <span>Modul Aktif</span>
          <strong>{modules.filter((m) => m.published).length}</strong>
          <small>Dari {modules.length} total modul</small>
        </div>
        <div className="adm-kpi">
          <span>Sesi Raport Lokal</span>
          <strong>{raports.length}</strong>
          <small>Tersimpan tanpa beban server</small>
        </div>
        <div className="adm-kpi">
          <span>Rata-Rata Capaian</span>
          <strong>{raports.length ? `${Math.round(raports.reduce((a, r) => a + r.score, 0) / raports.length)}/100` : '—'}</strong>
          <small>Gabungan seluruh kegiatan</small>
        </div>
      </section>

      <section className="adm-card">
        <div className="adm-card-head">
          <h2>Data Peserta & Rekap Capaian</h2>
          <button type="button" className="adm-btn-ghost" onClick={downloadCsv} disabled={!peserta.length}>
            Unduh CSV Kelas
          </button>
        </div>

        <div className="adm-toolbar">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari nama peserta…"
            aria-label="Cari nama peserta"
          />
          <select value={ageFilter} onChange={(e) => setAgeFilter(e.target.value as 'all' | AgeGroup)} aria-label="Filter kelompok usia">
            <option value="all">Semua Usia</option>
            {AGE_OPTS.map((a) => (
              <option key={a} value={a}>Usia {a} tahun</option>
            ))}
          </select>

          <form className="adm-inline-add" onSubmit={addManualPeserta}>
            <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Tambah peserta kelas…" />
            <select value={newAge} onChange={(e) => setNewAge(e.target.value as AgeGroup)}>
              {AGE_OPTS.map((a) => (
                <option key={a} value={a}>{a} thn</option>
              ))}
            </select>
            <button type="submit" className="adm-btn-primary">
              <Icon name="plus" size={16} /> Tambah
            </button>
          </form>
        </div>

        {filtered.length === 0 ? (
          <p className="adm-help">Belum ada data peserta yang cocok. Saat anak membuat profil di Beranda atau guru menambahkan nama di atas, datanya muncul di sini.</p>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Peserta</th>
                  <th>Usia</th>
                  <th>Sumber</th>
                  <th>Calistung</th>
                  <th>Shalat Kids</th>
                  <th>Ngaji Kids</th>
                  <th>Aktivitas Terakhir</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const cell = (area: 'calistung' | 'shalat' | 'ngaji') => {
                    const s = p.summary?.find((x) => x.area === area);
                    return s && s.sessions > 0 ? `${s.sessions}× (rata ${s.avg})` : '—';
                  };
                  return (
                    <tr key={p.id}>
                      <td><strong>{p.avatar} {p.name}</strong></td>
                      <td>{p.age} thn</td>
                      <td><span className="adm-tag">{p.source}</span></td>
                      <td>{cell('calistung')}</td>
                      <td>{cell('shalat')}</td>
                      <td>{cell('ngaji')}</td>
                      <td>{p.lastActive.slice(0, 10)}</td>
                      <td>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          aria-label={`Hapus ${p.name}`}
                          onClick={() => savePeserta(peserta.filter((x) => x.id !== p.id))}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function PengaturanAdmin() {
  const settings = useSettings();
  const [teacher, setTeacher] = useState(settings.teacher);
  const [address, setAddress] = useState(settings.address);
  const [phone, setPhone] = useState(settings.phone);
  const [pin, setPin] = useState('');
  const [msg, setMsg] = useState('');

  const saveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    const pinHash = pin.trim() ? await sha256(pin.trim()) : settings.pinHash;
    saveSettings({ teacher: teacher.trim(), address: address.trim(), phone: phone.trim(), pinHash });
    setPin('');
    setMsg('Data pendukung & pengaturan berhasil disimpan.');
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
        setMsg('Data cadangan JSON berhasil dipulihkan.');
      } catch {
        setMsg('Format berkas JSON tidak valid.');
      }
    });
  };

  return (
    <div className="adm-split">
      <form className="adm-card adm-form" onSubmit={saveInfo}>
        <h2>Data Pendukung Lembaga & Keamanan Portal</h2>
        {msg && <p className="adm-toast">{msg}</p>}
        <label className="adm-field">
          <span>Penanggung Jawab / Pendidik</span>
          <input value={teacher} onChange={(e) => setTeacher(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Alamat Lembaga</span>
          <input value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>Nomor WhatsApp / Kontak</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="adm-field">
          <span>{settings.pinHash ? 'Ganti PIN Portal Admin (kosongkan jika tetap)' : 'Pasang PIN Portal Admin (opsional, mencegah anak masuk)'}</span>
          <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Contoh: 2468" maxLength={12} />
        </label>
        <div className="adm-btn-row">
          <button type="submit" className="adm-btn-primary">Simpan Pengaturan</button>
          {settings.pinHash && (
            <button
              type="button"
              className="adm-btn-ghost is-danger"
              onClick={() => { saveSettings({ ...settings, pinHash: undefined }); setMsg('PIN dinonaktifkan.'); }}
            >
              Nonaktifkan PIN
            </button>
          )}
        </div>
      </form>

      <section className="adm-card adm-form">
        <h2>Ekspor & Impor Paket Modul / Data Pendukung</h2>
        <p className="adm-help">
          Gunakan fitur ini untuk menyalin susunan modul, link bahan ajar, platform eksternal, dan daftar peserta antar-perangkat guru atau mencadangkan data.
        </p>
        <div className="adm-btn-row">
          <button type="button" className="adm-btn-primary" onClick={downloadBackup}>
            Ekspor JSON Lengkap
          </button>
          <label className="adm-btn-ghost adm-upload">
            Impor Berkas JSON
            <input type="file" accept="application/json" onChange={onImport} hidden />
          </label>
        </div>
      </section>
    </div>
  );
}

export default function AdminApp() {
  const settings = useSettings();
  const [unlocked, setUnlocked] = useState(() => !settings.pinHash || sessionStorage.getItem('eg.adm') === '1');
  const [tryPin, setTryPin] = useState('');
  const [err, setErr] = useState('');

  if (settings.pinHash && !unlocked) {
    return (
      <div className="adm-shell adm-gate">
        <form
          className="adm-card adm-login"
          onSubmit={async (e) => {
            e.preventDefault();
            if ((await sha256(tryPin)) === settings.pinHash) {
              sessionStorage.setItem('eg.adm', '1');
              setUnlocked(true);
            } else {
              setErr('PIN tidak sesuai. Silakan coba kembali.');
            }
          }}
        >
          <h1>Portal Pendidik & Admin EduGrow</h1>
          <p className="adm-help">Halaman ini khusus pengelola modul dan data peserta.</p>
          <label className="adm-field">
            <span>Masukkan PIN Admin</span>
            <input type="password" value={tryPin} onChange={(e) => setTryPin(e.target.value)} autoFocus required />
          </label>
          {err && <p className="adm-err">{err}</p>}
          <div className="adm-btn-row">
            <button type="submit" className="adm-btn-primary">Buka Portal</button>
            <Link to="/" className="adm-btn-ghost">Kembali ke Ruang Anak</Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="adm-shell">
      <header className="adm-header">
        <div className="adm-brand">
          <strong>EduGrow</strong>
          <span>Portal Admin & Pendidik</span>
        </div>
        <nav className="adm-nav" aria-label="Menu portal admin">
          <NavLink to="/admin" end><Icon name="bag" size={18} /> Modul & Bahan Ajar</NavLink>
          <NavLink to="/admin/platform"><Icon name="out" size={18} /> Platform Eksternal</NavLink>
          <NavLink to="/admin/peserta"><Icon name="chart" size={18} /> Data Peserta & Pendukung</NavLink>
          <NavLink to="/admin/pengaturan"><Icon name="gear" size={18} /> Pengaturan</NavLink>
        </nav>
        <Link to="/" className="adm-btn-ghost">
          <Icon name="back" size={16} /> Ruang Belajar Anak
        </Link>
      </header>

      <main className="adm-main">
        <Routes>
          <Route index element={<ModulManager />} />
          <Route path="platform" element={<PlatformManager />} />
          <Route path="peserta" element={<PesertaViewer />} />
          <Route path="pengaturan" element={<PengaturanAdmin />} />
        </Routes>
      </main>
    </div>
  );
}
