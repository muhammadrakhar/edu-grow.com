import { useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import { AvatarArt } from './ArtBadges';
import { SoundWaveBars } from './IslamicDecor';
import { isMuted, replay, setMuted, stop, toggleVoiceStyle, useVoice } from '../lib/voice';
import { useProfile, useRaport } from '../lib/store';
import { useAdminSession, useUserSession } from '../lib/auth';

const NAV: { to: string; label: string; icon: IconName; zone: string; public?: boolean }[] = [
  { to: '/', label: 'Beranda', icon: 'home', zone: 'home', public: true },
  { to: '/calistung', label: 'Calistung', icon: 'abc', zone: 'calistung' },
  { to: '/salat', label: 'Salat', icon: 'mosque', zone: 'shalat' },
  { to: '/ngaji', label: 'Ngaji', icon: 'lantern', zone: 'ngaji' },
  { to: '/modul', label: 'Modul', icon: 'bag', zone: 'modul' },
];

export function VoiceControls({ compact = false }: { compact?: boolean }) {
  const v = useVoice();
  return (
    <div className={`voice-ctl ${compact ? 'is-compact' : ''} ${v.speaking ? 'is-speaking' : ''}`} role="group" aria-label="Kontrol suara">
      {!compact && (
        <button
          type="button"
          className={`voice-btn voice-mood-btn ${v.style === 'ceria' ? 'is-ceria' : 'is-hangat'}`}
          onClick={() => toggleVoiceStyle()}
          disabled={v.muted}
          title={`Gaya suara: ${v.voiceLabel} — Klik untuk ganti Ceria / Hangat`}
          aria-label={`Gaya suara ${v.style === 'ceria' ? 'Ceria' : 'Hangat'}`}
        >
          <span>{v.style === 'ceria' ? '✨ Ceria' : '🌙 Hangat'}</span>
        </button>
      )}
      <button
        type="button"
        className="voice-btn"
        onClick={() => replay()}
        disabled={!v.hasLast || v.muted}
        aria-label="Dengar lagi"
        title="Dengar lagi (R)"
      >
        <Icon name="replay" size={18} />
        {!compact && <span>Ulang</span>}
      </button>
      <button
        type="button"
        className={`voice-btn ${v.muted ? 'is-off' : ''} ${v.speaking ? 'is-live-voice' : ''}`}
        onClick={() => setMuted(!v.muted)}
        aria-pressed={v.muted}
        aria-label={v.muted ? 'Nyalakan suara' : 'Matikan suara'}
        title="Suara (M)"
      >
        {v.speaking && !v.muted ? <SoundWaveBars active /> : <Icon name={v.muted ? 'mute' : 'sound'} size={18} />}
        {!compact && <span>{v.muted ? 'Senyap' : v.speaking ? 'Bicara' : 'Suara'}</span>}
      </button>
    </div>
  );
}

export function KidLayout() {
  const loc = useLocation();
  const user = useUserSession();
  const admin = useAdminSession();
  const profile = useProfile();
  const raports = useRaport();

  const mine = user ? raports.filter((r) => r.profileId === user.id || r.profileId === profile?.id) : [];
  const gems = mine.reduce((a, r) => a + r.stars * 15, 0) + (user ? 30 : 0);
  const xp = mine.reduce((a, r) => a + r.score, 0);

  const zone =
    NAV.find((n) => n.to !== '/' && loc.pathname.startsWith(n.to))?.zone ??
    (loc.pathname === '/' ? 'home' : 'misc');

  useEffect(() => {
    stop();
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'r' || e.key === 'R') replay();
      if (e.key === 'm' || e.key === 'M') setMuted(!isMuted());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className={`kid-app zone-${zone}`}>
      <a href="#main" className="skip-link">Langsung ke isi</a>

      <header className="topbar">
        <NavLink to="/" className="brand" aria-label="EduGrow Beranda">
          <img src="/favicon.svg" alt="" width={38} height={38} />
          <span>EduGrow</span>
        </NavLink>

        <nav className="topnav" aria-label="Menu utama">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={`topnav-link nav-${n.zone}`}>
              <Icon name={n.icon} size={20} />
              <span>{n.label}</span>
              {!user && !n.public && <Icon name="lock" size={13} className="nav-lock" />}
            </NavLink>
          ))}
        </nav>

        <div className="topbar-end">
          {user && (
            <div className="stat-capsules" aria-label="Poin belajar">
              <span className="stat-cap is-gem" title="Permata Bintang">
                <Icon name="gem" size={16} />
                <b>{gems}</b>
              </span>
              <span className="stat-cap is-xp" title="Total XP Semangat">
                <Icon name="bolt" size={16} />
                <b>{xp}</b>
              </span>
            </div>
          )}

          <VoiceControls />

          {/* Profile / Auth button always stays cleanly in the top header (Desktop & Mobile) */}
          {user ? (
            <NavLink to="/profil" className="me-chip" aria-label="Profil dan raport">
              <AvatarArt id={user.avatar} size={32} />
              <span className="me-name">{user.name.split(' ')[0]}</span>
            </NavLink>
          ) : (
            <div className="guest-actions">
              <Link to="/masuk" className="btn btn-leaf btn-sm">
                <Icon name="user" size={16} />
                <span>Masuk</span>
              </Link>
              <Link to={admin ? '/admin' : '/masuk?role=admin'} className="btn btn-white btn-sm hide-sm">
                Admin
              </Link>
            </div>
          )}
        </div>
      </header>

      <main id="main" className="kid-main">
        <Outlet />
      </main>

      <div className="floating-voice">
        <VoiceControls compact />
      </div>

      {/* Mobile Floating Capsule Bottom Dock — strictly 5 balanced items */}
      <nav className="bottomnav" aria-label="Menu bawah">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className="bottomnav-link">
            <span className="bn-icon">
              <Icon name={n.icon} size={23} />
              {!user && !n.public && <i className="bn-dot-lock" />}
            </span>
            <span className="bn-label">{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
