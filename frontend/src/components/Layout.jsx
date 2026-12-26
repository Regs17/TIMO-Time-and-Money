import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  CalendarClock,
  CheckSquare,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Wallet,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from './Toast';

const NAV_GROUPS = [
  {
    label: 'Ringkasan',
    items: [
      { to: '/', title: 'Dashboard', icon: LayoutDashboard, end: true },
    ],
  },
  {
    label: 'Manajemen Jadwal',
    items: [
      { to: '/jadwal/kuliah', title: 'Jadwal Kuliah', icon: BookOpen },
      { to: '/jadwal/tugas', title: 'Manajemen Tugas', icon: CheckSquare },
      { to: '/jadwal/agenda-kampus', title: 'Agenda Kuliah', icon: Building2 },
      { to: '/jadwal/agenda-eksternal', title: 'Agenda Luar', icon: Compass },
    ],
  },
  {
    label: 'Keuangan',
    items: [
      { to: '/tabungan', title: 'Tabungan', icon: Wallet },
    ],
  },
];

const PAGE_TITLES = {
  '/': { title: 'Dashboard Jadwal', subtitle: 'Pantau perkuliahan, tugas, dan seluruh agenda dalam satu tampilan' },
  '/jadwal/kuliah': { title: 'Jadwal Kuliah', subtitle: 'Kelola mata kuliah, praktikum, dosen, dan ruang kelas' },
  '/jadwal/tugas': { title: 'Manajemen Tugas', subtitle: 'Pantau deadline dan progres tugas kuliah kamu' },
  '/jadwal/agenda-kampus': { title: 'Agenda Kuliah & Kampus', subtitle: 'Catat kegiatan organisasi, seminar, dan agenda kampus' },
  '/jadwal/agenda-eksternal': { title: 'Agenda Luar & Eksternal', subtitle: 'Kelola agenda pribadi maupun kegiatan di luar kampus' },
  '/tabungan': { title: 'Manajemen Tabungan', subtitle: 'Pantau rekening tabungan dan catatan transaksi pribadi' },
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const currentHeader = PAGE_TITLES[location.pathname] || PAGE_TITLES['/'];

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    showToast('Berhasil keluar dari akun.', 'info');
    navigate('/login', { replace: true });
  };

  const renderNavContent = () => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-lg shadow-blue-950/40">
            <CalendarClock className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-white">TIMO</span>
            </div>
            <p className="text-[11px] font-medium text-blue-200/80">Time &amp; Money</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-blue-300/75">
              {group.label}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-gradient-to-r from-blue-500 to-sky-500 text-white shadow-md shadow-blue-950/30'
                          : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    <span>{item.title}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User card & logout */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/10 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-400 text-sm font-bold text-slate-950">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white">{user?.name || 'Pengguna'}</p>
            <p className="truncate text-xs text-blue-200/80">{user?.email || '-'}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-400/30 bg-blue-950/40 px-3 py-2.5 text-sm font-semibold text-blue-100 transition hover:bg-rose-600 hover:border-rose-500 hover:text-white disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" />
          <span>{loggingOut ? 'Keluar...' : 'Logout'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-[#f2f7ff]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 bg-gradient-to-b from-[#0b1f44] via-[#12326b] to-[#1d4ed8] lg:block">
        <div className="sticky top-0 h-screen">{renderNavContent()}</div>
      </aside>

      {/* Mobile & Tablet Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-dvh w-72 max-w-[85vw] bg-gradient-to-b from-[#0b1f44] via-[#12326b] to-[#1d4ed8] shadow-2xl">
            {renderNavContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-blue-100 bg-white/90 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="shrink-0 rounded-xl border border-blue-100 bg-blue-50 p-2 text-blue-700 hover:bg-blue-100 lg:hidden"
                aria-label="Buka menu navigasi"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-xl">
                  {currentHeader.title}
                </h1>
                <p className="hidden truncate text-xs font-medium text-slate-500 sm:block">
                  {currentHeader.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
              <div className="hidden rounded-xl border border-blue-100 bg-blue-50/80 px-3 py-1.5 text-xs font-semibold text-blue-700 md:block">
                {todayFormatted}
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-white px-2.5 py-1.5 shadow-2xs sm:px-3">
                <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                <span className="max-w-[110px] truncate text-xs font-bold text-blue-900 sm:max-w-[180px]">
                  {user?.name || 'Pengguna'}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 pt-5 pb-24 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>

        {/* Bottom Navigation untuk HP */}
        <nav
          aria-label="Navigasi cepat mobile"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-blue-100 bg-white/95 px-1 py-1.5 backdrop-blur-md sm:hidden"
        >
          {[
            { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
            { to: '/jadwal/kuliah', label: 'Kuliah', icon: BookOpen },
            { to: '/jadwal/tugas', label: 'Tugas', icon: CheckSquare },
            { to: '/jadwal/agenda-kampus', label: 'Kampus', icon: Building2 },
            { to: '/jadwal/agenda-eksternal', label: 'Luar', icon: Compass },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold transition ${
                    isActive ? 'text-blue-600' : 'text-slate-500 hover:text-blue-600'
                  }`
                }
              >
                <Icon className="h-4.5 w-4.5" />
                <span>{tab.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
