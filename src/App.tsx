import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { KidLayout } from './components/KidLayout';
import Home from './pages/Home';
import Modul from './pages/Modul';
import Jelajah from './pages/Jelajah';
import Calistung from './pages/Calistung';
import Shalat from './pages/Shalat';
import Ngaji from './pages/Ngaji';
import Profil from './pages/Profil';
import NotFound from './pages/NotFound';

const Admin = lazy(() => import('./admin/AdminApp'));

export default function App() {
  return (
    <Routes>
      <Route element={<KidLayout />}>
        <Route index element={<Home />} />
        <Route path="modul" element={<Modul />} />
        <Route path="shalat" element={<Shalat />} />
        <Route path="calistung" element={<Calistung />} />
        <Route path="ngaji" element={<Ngaji />} />
        <Route path="profil" element={<Profil />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {/* External platform bridge: full-screen with a persistent Back bar */}
      <Route path="jelajah/:id" element={<Jelajah />} />
      <Route
        path="admin/*"
        element={
          <Suspense fallback={<div className="admin-loading">Memuat portal admin…</div>}>
            <Admin />
          </Suspense>
        }
      />
    </Routes>
  );
}
