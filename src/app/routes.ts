import { createBrowserRouter } from 'react-router';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { TambahKegiatan } from './pages/TambahKegiatan';
import { InputKegiatan } from './pages/InputKegiatan';
import { Notifikasi } from './pages/Notifikasi';
import { DashboardAnalitik } from './pages/DashboardAnalitik';
import { Profil } from './pages/Profil';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Home,
  },
  {
    path: '/login',
    Component: Login,
  },
  {
    path: '/register',
    Component: Register,
  },
  {
    path: '/',
    Component: Layout,
    children: [
      { path: 'dashboard', Component: Dashboard },
      { path: 'tambah-kegiatan', Component: TambahKegiatan },
      { path: 'input-kegiatan', Component: InputKegiatan },
      { path: 'notifikasi', Component: Notifikasi },
      { path: 'dashboard-analitik', Component: DashboardAnalitik },
      { path: 'profil', Component: Profil },
    ],
  },
]);