import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Icon, type IconName } from './Icon';
import { AvatarArt } from './ArtBadges';
import { isMuted, replay, setMuted, stop, useVoice } from '../lib/voice';
import { useProfile } from '../lib/store';

const NAV: { to: string; label: string; icon: IconName; zone: string }[] = [
  { to: '/', label: 'Beranda', icon: 'home', zone: 'home' },
  { to: '/modul', label: 'Modul', icon: 'bag', zone: 'modul' },
  { to: '/shalat', label: 'Shalat', icon: 'mosque', zone: 'shalat' },
  { to: '/calistung', label: 'Calistung', icon: 'abc', zone: 'calistung' },
  { to: '/ngaji', label: 'Ngaji', icon: 'lantern', zone: 'ngaji' },
];

export function VoiceControls({ compact = false }: { compact?: boolean }) {
  const v = useVoice();
  return (
    <div className={`voice-ctl ${compact ? 'is-compact' : ''}`} role="group" aria-label="Kontrol suara">
      <button className="voice-btn" onClick={() => replay()} disabled={!v.hasLast || v.muted} aria-label="Dengar lagi" title="Dengar lagi (R)">
        <Icon name="replay" />
        {!compact && <span>Ulang</span>}
      </button>
      <button className={`voice-btn ${v.muted ? 'is-off' : ''}`} onClick={() => setMuted(!v.muted)} aria-pressed={v.muted} aria-label={v.muted ? 'Nyalakan suara' : 'Matikan suara'} title="Suara (M)">
        <Icon name={v.muted ? 'mute' : 'sound'} />
        {!compact && <span>{v.muted ? 'Senyap' : 'Suara'}</span>}
      </button>
    </div>
  );
}

export function KidLayout() {
  const loc = useLocation();
  const profile = useProfile();
  const zone = NAV.find((n) => n.to !== '/' && loc.pathname.startsWith(n.to))?.zone ?? (loc.pathname === '/' ? 'home' : 'misc');

  useEffect(() => {
    stop();
    window.scrollTo(0, 0);
  }, [loc.pathname]);

  // Desktop keyboard shortcuts: R = replay, M = mute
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
        <NavLink to="/" className="brand" aria-label="EduGrow beranda">
          <img src="/favicon.svg" alt="" width={40} height={40} />
          <span>EduGrow</span>
        </NavLink>
        <nav className="topnav" aria-label="Menu utama">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className={`topnav-link nav-${n.zone}`}>
              <Icon name={n.icon} size={22} />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="topbar-end">
          <VoiceControls />
          <NavLink to="/profil" className="me-chip" aria-label="Profil dan raport">
            <AvatarArt id={profile?.avatar} size={32} />
            <span className="me-name">{profile?.name ?? 'Profil'}</span>
          </NavLink>
        </div>
      </header>

      <main id="main" className="kid-main">
        <Outlet />
      </main>

      <div className="floating-voice">
        <VoiceControls compact />
      </div>
      <nav className="bottomnav" aria-label="Menu utama">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className={`bottomnav-link nav-${n.zone}`}>
            <span className="bn-icon"><Icon name={n.icon} size={26} /></span>
            <span className="bn-label">{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
