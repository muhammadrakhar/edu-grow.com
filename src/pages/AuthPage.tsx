import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Mascot } from '../components/Mascot';
import { AvatarArt, AVATAR_LIST } from '../components/ArtBadges';
import { BismillahBadge, FestiveGarland } from '../components/IslamicDecor';
import { Icon } from '../components/Icon';
import { loginAdminAsync, loginUserAsync, registerUserAsync } from '../lib/auth';
import type { AgeGroup } from '../lib/store';
import { chime, speak } from '../lib/voice';

const AGES: { v: AgeGroup; label: string }[] = [
  { v: '4-5', label: '4–5 thn' },
  { v: '6-7', label: '6–7 thn' },
  { v: '8-9', label: '8–9 thn' },
];

export default function AuthPage() {
  const [params] = useSearchParams();
  const nav = useNavigate();

  const initialRole = params.get('role') === 'admin' ? 'admin' : 'user';
  const nextPath = params.get('next') || (initialRole === 'admin' ? '/admin' : '/');

  const [role, setRole] = useState<'user' | 'admin'>(initialRole);
  const [tab, setTab] = useState<'login' | 'register'>(params.get('mode') === 'register' ? 'register' : 'login');

  // User login state
  const [uIdent, setUIdent] = useState('');
  const [uPin, setUPin] = useState('');

  // User register state
  const [rName, setRName] = useState('');
  const [rUser, setRUser] = useState('');
  const [rPin, setRPin] = useState('');
  const [rParent, setRParent] = useState('');
  const [rAge, setRAge] = useState<AgeGroup>('6-7');
  const [rAvatar, setRAvatar] = useState('zidan');

  // Admin login state
  const [aEmail, setAEmail] = useState('');
  const [aPass, setAPass] = useState('');

  const [err, setErr] = useState('');

  const switchRole = (r: 'user' | 'admin') => {
    setRole(r);
    setErr('');
  };

  const handleUserLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await loginUserAsync(uIdent, uPin);
    if (!res.ok) return setErr(res.error);
    chime('good');
    speak(`Selamat datang kembali, ${res.user.name}! Ayo kita mulai belajar!`);
    nav(nextPath.startsWith('/admin') ? '/' : nextPath, { replace: true });
  };

  const handleUserRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await registerUserAsync({
      name: rName,
      username: rUser,
      password: rPin,
      age: rAge,
      avatar: rAvatar,
      parentName: rParent,
    });
    if (!res.ok) return setErr(res.error);
    chime('good');
    speak(`Hore! Akun ${res.user.name} sudah siap. Ayo berpetualang!`);
    nav(nextPath.startsWith('/admin') ? '/' : nextPath, { replace: true });
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await loginAdminAsync(aEmail, aPass);
    if (!res.ok) return setErr(res.error);
    nav(nextPath.startsWith('/admin') ? nextPath : '/admin', { replace: true });
  };

  const fillDemoUser = (uname: string, pin: string) => {
    setRole('user');
    setTab('login');
    setUIdent(uname);
    setUPin(pin);
    setErr('');
  };

  const fillDemoAdmin = () => {
    setRole('admin');
    setAEmail('admin@edugrow.id');
    setAPass('admin123');
    setErr('');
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
          {/* Role Switcher: Siswa vs Admin */}
          <div className="auth-role-switch" role="tablist" aria-label="Pilih jenis pengguna">
            <button
              type="button"
              role="tab"
              aria-selected={role === 'user'}
              className={role === 'user' ? 'is-active' : ''}
              onClick={() => switchRole('user')}
            >
              <span>🎒</span> Siswa & Orang Tua
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'admin'}
              className={role === 'admin' ? 'is-active' : ''}
              onClick={() => switchRole('admin')}
            >
              <span>👩‍🏫</span> Guru & Admin
            </button>
          </div>

          {role === 'user' ? (
            <>
              <div className="auth-hero">
                <Mascot character={tab === 'login' ? 'zidan' : 'aisyah'} mood="cheer" size={92} />
                <div>
                  <span className="pill-tag is-warm">۞ Assalamu’alaikum Sahabat!</span>
                  <h1>{tab === 'login' ? 'Masuk ke Taman Belajar!' : 'Buat Akun Petualang Baru'}</h1>
                  <p>
                    {params.get('next')
                      ? 'Masuk dulu yuk supaya bintang, progres, dan raport belajarmu tersimpan aman!'
                      : 'Simpan koleksi stiker, bintang XP, dan raport perkembangan anak.'}
                  </p>
                </div>
              </div>

              <div className="auth-mode-pills">
                <button
                  type="button"
                  className={tab === 'login' ? 'is-on' : ''}
                  onClick={() => { setTab('login'); setErr(''); }}
                >
                  Masuk Akun
                </button>
                <button
                  type="button"
                  className={tab === 'register' ? 'is-on' : ''}
                  onClick={() => { setTab('register'); setErr(''); }}
                >
                  Daftar Baru
                </button>
              </div>

              {err && <div className="auth-alert" role="alert">{err}</div>}

              {tab === 'login' ? (
                <form className="auth-form" onSubmit={handleUserLogin}>
                  <label className="clean-field">
                    <span>Username Anak</span>
                    <input
                      value={uIdent}
                      onChange={(e) => setUIdent(e.target.value)}
                      placeholder="Contoh: aisyah"
                      required
                      autoComplete="username"
                    />
                  </label>
                  <label className="clean-field">
                    <span>PIN Belajar (4+ digit)</span>
                    <input
                      type="password"
                      value={uPin}
                      onChange={(e) => setUPin(e.target.value)}
                      placeholder="••••"
                      required
                      autoComplete="current-password"
                    />
                  </label>

                  <button type="submit" className="btn btn-leaf btn-big auth-submit">
                    Mulai Belajar Sekarang
                  </button>

                  <div className="demo-box">
                    <span>Coba cepat akun siswa contoh:</span>
                    <div className="demo-chips">
                      <button type="button" onClick={() => fillDemoUser('aisyah', '1234')}>
                        🧕 Aisyah (PIN: 1234)
                      </button>
                      <button type="button" onClick={() => fillDemoUser('rafa', '1234')}>
                        👳 Rafa (PIN: 1234)
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <form className="auth-form" onSubmit={handleUserRegister}>
                  <div className="auth-grid2">
                    <label className="clean-field">
                      <span>Nama Panggilan Anak *</span>
                      <input
                        value={rName}
                        onChange={(e) => setRName(e.target.value)}
                        placeholder="Contoh: Bilal"
                        maxLength={24}
                        required
                      />
                    </label>
                    <label className="clean-field">
                      <span>Nama Orang Tua (opsional)</span>
                      <input
                        value={rParent}
                        onChange={(e) => setRParent(e.target.value)}
                        placeholder="Contoh: Bunda Sarah"
                      />
                    </label>
                  </div>

                  <div className="auth-grid2">
                    <label className="clean-field">
                      <span>Username Login *</span>
                      <input
                        value={rUser}
                        onChange={(e) => setRUser(e.target.value)}
                        placeholder="contoh: bilal01"
                        required
                      />
                    </label>
                    <label className="clean-field">
                      <span>Buat PIN Belajar *</span>
                      <input
                        type="password"
                        value={rPin}
                        onChange={(e) => setRPin(e.target.value)}
                        placeholder="Min. 4 angka/huruf"
                        required
                      />
                    </label>
                  </div>

                  <div className="clean-field">
                    <span>Kelompok Usia Anak</span>
                    <div className="auth-age-row">
                      {AGES.map((a) => (
                        <button
                          type="button"
                          key={a.v}
                          className={rAge === a.v ? 'is-on' : ''}
                          onClick={() => setRAge(a.v)}
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="clean-field">
                    <span>Pilih Teman Karakter</span>
                    <div className="auth-av-row">
                      {AVATAR_LIST.map((av) => (
                        <button
                          type="button"
                          key={av.id}
                          className={rAvatar === av.id ? 'is-on' : ''}
                          onClick={() => setRAvatar(av.id)}
                          title={av.label}
                        >
                          <AvatarArt id={av.id} size={42} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <button type="submit" className="btn btn-leaf btn-big auth-submit">
                    Daftar & Masuk Taman Belajar
                  </button>
                </form>
              )}
            </>
          ) : (
            <>
              <div className="auth-hero is-admin">
                <div className="admin-badge-icon">
                  <Icon name="grid" size={28} />
                </div>
                <div>
                  <h1>Portal Guru & Admin EduGrow</h1>
                  <p>Kelola modul pembelajaran, bahan ajar, platform eksternal klien, dan pantau data siswa dengan mudah.</p>
                </div>
              </div>

              {err && <div className="auth-alert" role="alert">{err}</div>}

              <form className="auth-form" onSubmit={handleAdminLogin}>
                <label className="clean-field">
                  <span>Email Pendidik / Admin</span>
                  <input
                    type="text"
                    value={aEmail}
                    onChange={(e) => setAEmail(e.target.value)}
                    placeholder="admin@edugrow.id"
                    required
                    autoComplete="username"
                  />
                </label>
                <label className="clean-field">
                  <span>Kata Sandi</span>
                  <input
                    type="password"
                    value={aPass}
                    onChange={(e) => setAPass(e.target.value)}
                    placeholder="••••••••"
                    required
                    autoComplete="current-password"
                  />
                </label>

                <button type="submit" className="btn btn-sky btn-big auth-submit">
                  Masuk ke Dashboard Admin
                </button>

                <div className="demo-box">
                  <span>Akses cepat akun Admin bawaan:</span>
                  <div className="demo-chips">
                    <button type="button" onClick={fillDemoAdmin}>
                      👩‍🏫 admin@edugrow.id (Sandi: admin123)
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
