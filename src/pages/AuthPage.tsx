import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mascot } from '../components/Mascot';
import { BismillahBadge, FestiveGarland } from '../components/IslamicDecor';
import { Icon } from '../components/Icon';
import { loginStaff, loginStudent, normalizeBirthDate } from '../services/authService';
import { useClassrooms } from '../services/userService';
import { chime, speak } from '../lib/voice';

type PortalRole = 'siswa' | 'staff';

function resolveInitialRole(raw: string | null): PortalRole {
  if (raw === 'admin' || raw === 'guru' || raw === 'teacher' || raw === 'staff') return 'staff';
  return 'siswa';
}

export default function AuthPage() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const classrooms = useClassrooms();

  const initialRole = resolveInitialRole(params.get('role'));
  const nextPath = params.get('next') || '/';

  const [role, setRole] = useState<PortalRole>(initialRole);

  // Siswa login: Nama Lengkap + Kelas + Tanggal Lahir (DDMMYYYY)
  const [sFullName, setSFullName] = useState('');
  const [sClassId, setSClassId] = useState(() => classrooms[0]?.id ?? 'cls-3-abdullah');
  const [sBirthDate, setSBirthDate] = useState('');

  // Guru & Admin unified login
  const [staffIdent, setStaffIdent] = useState('');
  const [staffPass, setStaffPass] = useState('');

  const [err, setErr] = useState('');

  const switchRole = (r: PortalRole) => {
    setRole(r);
    setErr('');
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');

    const normalized = normalizeBirthDate(sBirthDate);
    if (!normalized.ok) {
      setErr(normalized.error);
      return;
    }

    const res = await loginStudent({
      fullName: sFullName,
      classId: sClassId,
      birthDate: normalized.iso,
    });

    if (!res.ok) {
      setErr(res.error);
      return;
    }

    chime('good');
    speak(`Selamat datang kembali, ${res.student.name}! Ayo kita mulai belajar!`);
    const safeNext = nextPath.startsWith('/admin') || nextPath.startsWith('/guru') ? '/' : nextPath;
    nav(safeNext, { replace: true });
  };

  const handleStaffLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await loginStaff(staffIdent, staffPass);
    if (!res.ok) {
      setErr(res.error);
      return;
    }
    if (res.role === 'guru') {
      nav(nextPath.startsWith('/guru') ? nextPath : '/guru', { replace: true });
      return;
    }
    nav(nextPath.startsWith('/admin') ? nextPath : '/admin', { replace: true });
  };

  return (
    <div className="auth-sky">
      <div className="auth-clouds" aria-hidden="true" />
      <div className="auth-topbar">
        <Link to="/" className="btn btn-white">
          <Icon name="back" size={18} /> Lihat Beranda
        </Link>
        <BismillahBadge
          onPlay={() => {
            chime('pop');
            speak('بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ', {
              lang: 'ar-SA',
              rate: 0.78,
              fallback: 'Bismillaahir-rahmaanir-rahiim',
            });
          }}
        />
      </div>

      <div className="auth-wrap">
        <section className="auth-card has-garland is-islamic-auth">
          <FestiveGarland />

          <div className="auth-role-switch" role="tablist" aria-label="Pilih portal masuk">
            <button
              type="button"
              role="tab"
              aria-selected={role === 'siswa'}
              className={role === 'siswa' ? 'is-active' : ''}
              onClick={() => switchRole('siswa')}
            >
              <span>🎒</span> Siswa & Orang Tua
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'staff'}
              className={role === 'staff' ? 'is-active' : ''}
              onClick={() => switchRole('staff')}
            >
              <span>👩‍🏫</span> Guru & Admin
            </button>
          </div>

          {role === 'siswa' && (
            <>
              <div className="auth-hero">
                <Mascot character="zidan" mood="cheer" size={92} />
                <div>
                  <span className="pill-tag is-warm">۞ Assalamu’alaikum Sahabat!</span>
                  <h1>Masuk ke Taman Belajar!</h1>
                  <p>Simpan koleksi stiker, bintang XP, dan raport perkembangan anak.</p>
                </div>
              </div>

              {err && (
                <div className="auth-alert" role="alert">
                  {err}
                </div>
              )}

              <form className="auth-form" onSubmit={handleStudentLogin}>
                <label className="clean-field">
                  <span>Nama Lengkap Anak</span>
                  <input
                    value={sFullName}
                    onChange={(e) => setSFullName(e.target.value)}
                    placeholder="Masukkan nama lengkap siswa"
                    required
                    autoComplete="name"
                  />
                </label>

                <label className="clean-field">
                  <span>Kelas</span>
                  <select value={sClassId} onChange={(e) => setSClassId(e.target.value)} required>
                    {classrooms.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="clean-field">
                  <span>Kata Sandi (Tanggal Lahir)</span>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={sBirthDate}
                    onChange={(e) => setSBirthDate(e.target.value)}
                    placeholder="DDMMYYYY (contoh: 12012019)"
                    required
                  />
                </label>

                <button type="submit" className="btn btn-leaf btn-big auth-submit">
                  Mulai Belajar Sekarang
                </button>
              </form>
            </>
          )}

          {role === 'staff' && (
            <>
              <div className="auth-hero is-admin">
                <div className="admin-badge-icon">
                  <Icon name="grid" size={28} />
                </div>
                <div>
                  <span className="pill-tag is-sky">Portal Pendidik & Pengelola</span>
                  <h1>Masuk Guru & Admin EduGrow</h1>
                  <p>Masuk menggunakan akun Wali Kelas, Guru Mapel, atau Admin.</p>
                </div>
              </div>

              {err && (
                <div className="auth-alert" role="alert">
                  {err}
                </div>
              )}

              <form className="auth-form" onSubmit={handleStaffLogin}>
                <label className="clean-field">
                  <span>Username / Email</span>
                  <input
                    type="text"
                    value={staffIdent}
                    onChange={(e) => setStaffIdent(e.target.value)}
                    placeholder="Masukkan username atau email"
                    required
                    autoComplete="username"
                  />
                </label>
                <label className="clean-field">
                  <span>Kata Sandi</span>
                  <input
                    type="password"
                    value={staffPass}
                    onChange={(e) => setStaffPass(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    required
                    autoComplete="current-password"
                  />
                </label>

                <button type="submit" className="btn btn-sky btn-big auth-submit">
                  Masuk ke Dashboard
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
