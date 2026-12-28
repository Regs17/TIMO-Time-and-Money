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
  '/': {
    title: 'Dashboard Jadwal',
    subtitle: 'Pantau perkuliahan, tugas, dan seluruh agenda dalam satu tampilan',
  },
  '/jadwal/kuliah': {
    title: 'Jadwal Kuliah',
    subtitle: 'Kelola mata kuliah, praktikum, dosen, dan ruang kelas',
  },
  '/jadwal/tugas': {
    title: 'Manajemen Tugas',
    subtitle: 'Pantau deadline dan progres tugas kuliah kamu',
  },
  '/jadwal/agenda-kampus': {
    title: 'Agenda Kuliah & Kampus',
    subtitle: 'Catat kegiatan organisasi, seminar, dan agenda kampus',
  },
  '/jadwal/agenda-eksternal': {
    title: 'Agenda Luar & Eksternal',
    subtitle: 'Kelola agenda pribadi maupun kegiatan di luar kampus',
  },
  '/tabungan': {
    title: 'Manajemen Tabungan',
    subtitle: 'Pantau rekening tabungan dan catatan transaksi pribadi',
  },
};

// TEMA WARNA BERDASARKAN HALAMAN
const THEMES = {
  galaxy: {
    sidebar: 'bg-gradient-to-b from-[#100B2B] via-[#211044] to-[#17102F]',
    brandIcon: 'from-violet-500 to-fuchsia-500 shadow-purple-950/40',
    brandSubtitle: 'text-violet-200/80',
    groupLabel: 'text-violet-300/75',
    inactive: 'text-violet-100/85 hover:bg-white/10 hover:text-white',
    active: 'bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-md shadow-purple-950/40',
    closeButton: 'text-violet-200 hover:bg-white/10 hover:text-white',
    profile: 'bg-violet-400 text-white',
    email: 'text-violet-200/80',
    logout: 'border-violet-400/30 bg-violet-950/40 text-violet-100 hover:bg-rose-600 hover:border-rose-500 hover:text-white',
    headerButton: 'border-violet-100 bg-violet-50 text-violet-700 hover:bg-violet-100',
    date: 'border-violet-100 bg-violet-50/80 text-violet-700',
    status: 'bg-violet-600',
    userBadge: 'border-violet-100 text-violet-900',
    bottomActive: 'text-violet-600',
    bottomInactive: 'text-slate-500 hover:text-violet-600',
  },

  blue: {
    sidebar: 'bg-gradient-to-b from-[#0b1f44] via-[#12326b] to-[#1d4ed8]',
    brandIcon: 'from-sky-400 to-blue-500 shadow-blue-950/40',
    brandSubtitle: 'text-blue-200/80',
    groupLabel: 'text-blue-300/75',
    inactive: 'text-blue-100/85 hover:bg-white/10 hover:text-white',
    active: 'bg-gradient-to-r from-blue-500 to-sky-500 text-white shadow-md shadow-blue-950/30',
    closeButton: 'text-blue-200 hover:bg-white/10 hover:text-white',
    profile: 'bg-sky-400 text-slate-950',
    email: 'text-blue-200/80',
    logout: 'border-blue-400/30 bg-blue-950/40 text-blue-100 hover:bg-rose-600 hover:border-rose-500 hover:text-white',
    headerButton: 'border-blue-100 bg-blue-50 text-blue-700 hover:bg-blue-100',
    date: 'border-blue-100 bg-blue-50/80 text-blue-700',
    status: 'bg-blue-600',
    userBadge: 'border-blue-100 text-blue-900',
    bottomActive: 'text-blue-600',
    bottomInactive: 'text-slate-500 hover:text-blue-600',
  },

  green: {
    sidebar: 'bg-gradient-to-b from-[#063B32] via-[#075B49] to-[#047857]',
    brandIcon: 'from-emerald-400 to-teal-500 shadow-emerald-950/40',
    brandSubtitle: 'text-emerald-200/80',
    groupLabel: 'text-emerald-300/75',
    inactive: 'text-emerald-100/85 hover:bg-white/10 hover:text-white',
    active: 'bg-gradient-to-r from-emerald-500 to-teal-400 text-white shadow-md shadow-emerald-950/30',
    closeButton: 'text-emerald-200 hover:bg-white/10 hover:text-white',
    profile: 'bg-emerald-400 text-emerald-950',
    email: 'text-emerald-200/80',
    logout: 'border-emerald-400/30 bg-emerald-950/40 text-emerald-100 hover:bg-rose-600 hover:border-rose-500 hover:text-white',
    headerButton: 'border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
    date: 'border-emerald-100 bg-emerald-50/80 text-emerald-700',
    status: 'bg-emerald-600',
    userBadge: 'border-emerald-100 text-emerald-900',
    bottomActive: 'text-emerald-600',
    bottomInactive: 'text-slate-500 hover:text-emerald-600',
  },
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const currentPath = location.pathname;

  const currentHeader =
    PAGE_TITLES[currentPath] || PAGE_TITLES['/'];

  // MENENTUKAN TEMA BERDASARKAN HALAMAN
  const theme =
    currentPath === '/tabungan'
      ? THEMES.green
      : currentPath === '/'
        ? THEMES.galaxy
        : THEMES.blue;

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await logout();
      showToast('Berhasil keluar dari akun.', 'info');
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNavContent = () => (
    <div className="flex h-full flex-col">

      {/* BRAND */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${theme.brandIcon} text-white shadow-lg`}
          >
            <CalendarClock className="h-5 w-5" />
          </div>

          <div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              TIMO
            </span>

            <p className={`text-[11px] font-medium ${theme.brandSubtitle}`}>
              Time &amp; Money
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className={`rounded-lg p-1.5 lg:hidden ${theme.closeButton}`}
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p
              className={`mb-2 px-3 text-[11px] font-bold uppercase tracking-wider ${theme.groupLabel}`}
            >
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
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition duration-200 ${
                        isActive
                          ? theme.active
                          : theme.inactive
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

      {/* USER PROFILE & LOGOUT */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/10 p-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${theme.profile}`}
          >
            {user?.name
              ? user.name.charAt(0).toUpperCase()
              : 'U'}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white">
              {user?.name || 'Pengguna'}
            </p>

            <p className={`truncate text-xs ${theme.email}`}>
              {user?.email || '-'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${theme.logout} disabled:opacity-60`}
        >
          <LogOut className="h-4 w-4" />
          <span>{loggingOut ? 'Keluar...' : 'Logout'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-[#f2f7ff]">

      {/* DESKTOP SIDEBAR */}
      <aside
        className={`hidden w-72 shrink-0 transition-colors duration-500 lg:block ${theme.sidebar}`}
      >
        <div className="sticky top-0 h-screen">
          {renderNavContent()}
        </div>
      </aside>

      {/* MOBILE SIDEBAR */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />

          <aside
            className={`relative z-10 h-dvh w-72 max-w-[85vw] shadow-2xl transition-colors duration-500 ${theme.sidebar}`}
          >
            {renderNavContent()}
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* HEADER */}
        <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">

            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className={`shrink-0 rounded-xl border p-2 transition lg:hidden ${theme.headerButton}`}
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
              <div
                className={`hidden rounded-xl border px-3 py-1.5 text-xs font-semibold md:block ${theme.date}`}
              >
                {todayFormatted}
              </div>

              <div
                className={`flex items-center gap-2 rounded-xl border bg-white px-2.5 py-1.5 shadow-sm sm:px-3 ${theme.userBadge}`}
              >
                <span className={`h-2 w-2 shrink-0 rounded-full ${theme.status}`} />

                <span className="max-w-[110px] truncate text-xs font-bold sm:max-w-[180px]">
                  {user?.name || 'Pengguna'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 px-4 pt-5 pb-24 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>

        {/* MOBILE BOTTOM NAVIGATION */}
        <nav
          aria-label="Navigasi cepat mobile"
          className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-100 bg-white/95 px-1 py-1.5 backdrop-blur-md sm:hidden"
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
                    isActive
                      ? theme.bottomActive
                      : theme.bottomInactive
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
