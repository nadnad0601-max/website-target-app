import { Link, useLocation } from 'react-router';
import { Home, Calendar, Bell, BarChart3, User } from 'lucide-react';
import logoKeSamping from '../../imports/logo_ke_samping.png';

export function Sidebar() {
  const location = useLocation();

  const navItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard' },
    { icon: Calendar, label: 'Semua Kegiatan', path: '/tambah-kegiatan' },
    { icon: Bell, label: 'Notifikasi', path: '/notifikasi' },
    { icon: BarChart3, label: 'Dashboard Analitik', path: '/dashboard-analitik' },
    { icon: User, label: 'Profil', path: '/profil' },
  ];

  return (
    <div className="fixed left-0 top-0 h-full w-[220px] bg-[#FFBF00] flex flex-col">
      <div className="flex items-center justify-center px-4 py-5">
        <img
          src={logoKeSamping}
          alt="Target.in"
          className="h-10 w-auto object-contain"
        />
      </div>

      <nav className="flex flex-col gap-1 px-3">
        {navItems.map(({ icon: Icon, label, path }) => {
          const isActive = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-colors ${
                isActive
                  ? 'bg-white text-[#FFBF00]'
                  : 'text-white hover:bg-white/10'
              }`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}