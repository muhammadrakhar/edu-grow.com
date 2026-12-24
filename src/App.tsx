import { lazy, Suspense } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { KidLayout } from './components/KidLayout';
import Home from './pages/Home';
import Modul from './pages/Modul';
import Jelajah from './pages/Jelajah';
import Calistung from './pages/Calistung';
import Shalat from './pages/Shalat';
import Tahsin from './pages/Tahsin';
import Ngaji from './pages/Ngaji';
import Profil from './pages/Profil';
import AuthPage from './pages/AuthPage';
import NotFound from './pages/NotFound';
import { useAdminSession, useTeacherSession, useUserSession } from './lib/auth';

const Admin = lazy(() => import('./admin/AdminApp'));
const GuruDashboard = lazy(() => import('./pages/GuruDashboard'));

/** Allows guest access ONLY on Home (`/`). Redirects any protected child feature to `/masuk?next=...` */
function RequireUserAuth() {
  const user = useUserSession();
  const loc = useLocation();
  if (!user) {
    const next = encodeURIComponent(loc.pathname + loc.search);
    return <Navigate to={`/masuk?next=${next}`} replace />;
  }
  return <Outlet />;
}

/** Protects `/guru/*` strictly for authenticated Guru (Wali Kelas / Guru Mapel) */
function RequireTeacherAuth() {
  const teacher = useTeacherSession();
  const loc = useLocation();
  if (!teacher) {
    const next = encodeURIComponent(loc.pathname + loc.search);
    return <Navigate to={`/masuk?role=guru&next=${next}`} replace />;
  }
  return (
    <Suspense fallback={<div className="admin-loading">Memuat panel guru…</div>}>
      <GuruDashboard />
    </Suspense>
  );
}

/** Protects `/admin/*` strictly for authenticated Admin role (`admin_1` / `admin_2` / `admin_3`) */
function RequireAdminAuth() {
  const admin = useAdminSession();
  const loc = useLocation();
  if (!admin) {
    const next = encodeURIComponent(loc.pathname + loc.search);
    return <Navigate to={`/masuk?role=admin&next=${next}`} replace />;
  }
  return (
    <Suspense fallback={<div className="admin-loading">Memuat dashboard admin…</div>}>
      <Admin />
    </Suspense>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="masuk" element={<AuthPage />} />

      <Route element={<KidLayout />}>
        {/* Home is publicly accessible to everyone before authentication */}
        <Route index element={<Home />} />

        {/* Every other learning feature requires Siswa authentication (Salat Kids #1) */}
        <Route element={<RequireUserAuth />}>
          <Route path="salat" element={<Shalat />} />
          <Route path="shalat" element={<Shalat />} />
          <Route path="tahsin" element={<Tahsin />} />
          <Route path="calistung" element={<Calistung />} />
          <Route path="ngaji" element={<Ngaji />} />
          <Route path="modul" element={<Modul />} />
          <Route path="profil" element={<Profil />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>

      {/* External platform bridge requires Siswa, Guru, or Admin authentication */}
      <Route path="jelajah/:id" element={<RequireBridgeAuth />} />

      {/* Dedicated Guru portal (Wali Kelas & Guru Mapel) */}
      <Route path="guru/*" element={<RequireTeacherAuth />} />

      {/* Dedicated Admin portal (3 Admin accounts) */}
      <Route path="admin/*" element={<RequireAdminAuth />} />
    </Routes>
  );
}

function RequireBridgeAuth() {
  const user = useUserSession();
  const teacher = useTeacherSession();
  const admin = useAdminSession();
  const loc = useLocation();
  if (!user && !teacher && !admin) {
    const next = encodeURIComponent(loc.pathname + loc.search);
    return <Navigate to={`/masuk?next=${next}`} replace />;
  }
  return <Jelajah />;
}
