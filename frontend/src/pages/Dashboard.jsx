import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  Calendar,
  CalendarDays,
  CheckSquare,
  Clock,
  Compass,
  MapPin,
  RefreshCw,
  Wallet,
  Sparkles,
  PiggyBank,
  Landmark,
  TrendingUp,
  Star,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import {
  campusAgendaService,
  courseScheduleService,
  externalAgendaService,
  taskService,
} from '../services/scheduleService';

import {
  formatDateId,
  getDeadlineMeta,
  getTodayDayNameId,
  normalizeDate,
  normalizeTime,
} from '../utils/formatters';

export default function Dashboard() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [summary, setSummary] = useState({
    schedulesTotal: 0,
    tasksTotal: 0,
    campusTotal: 0,
    externalTotal: 0,
    todaySchedules: [],
    upcomingTasks: [],
    upcomingAgendas: [],
  });

  const todayName = getTodayDayNameId();

  const loadDashboard = async () => {
    setLoading(true);
    setError('');

    try {
      const [
        schedulesRes,
        todayRes,
        tasksRes,
        campusRes,
        externalRes,
      ] = await Promise.all([
        courseScheduleService.list({ page: 1 }),
        courseScheduleService.list({ day: todayName, page: 1 }),
        taskService.list({ page: 1 }),
        campusAgendaService.list({ page: 1 }),
        externalAgendaService.list({ page: 1 }),
      ]);

      const tasksList = tasksRes?.data?.data || [];

      const activeTasks = tasksList
        .filter((t) => t.status !== 'selesai')
        .sort((a, b) =>
          normalizeDate(a.deadline).localeCompare(normalizeDate(b.deadline))
        )
        .slice(0, 4);

      const campusList = (campusRes?.data?.data || []).map((item) => ({
        ...item,
        category: 'Kampus',
        href: '/jadwal/agenda-kampus',
      }));

      const externalList = (externalRes?.data?.data || []).map((item) => ({
        ...item,
        category: 'Eksternal',
        href: '/jadwal/agenda-eksternal',
      }));

      const combinedAgendas = [...campusList, ...externalList]
        .sort((a, b) =>
          normalizeDate(a.date).localeCompare(normalizeDate(b.date))
        )
        .slice(0, 4);

      setSummary({
        schedulesTotal: schedulesRes?.data?.total || 0,
        tasksTotal: tasksRes?.data?.total || 0,
        campusTotal: campusRes?.data?.total || 0,
        externalTotal: externalRes?.data?.total || 0,

        todaySchedules: (todayRes?.data?.data || []).sort((a, b) =>
          normalizeTime(a.start_time).localeCompare(normalizeTime(b.start_time))
        ),

        upcomingTasks: activeTasks,
        upcomingAgendas: combinedAgendas,
      });
    } catch (err) {
      setError(err.message || 'Gagal memuat ringkasan dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const statCards = [
    {
      label: 'Jadwal Kuliah',
      value: summary.schedulesTotal,
      sub: `Hari ini: ${summary.todaySchedules.length} kelas`,
      to: '/jadwal/kuliah',
      icon: BookOpen,
      color: 'from-blue-600 to-blue-700',
    },
    {
      label: 'Total Tugas',
      value: summary.tasksTotal,
      sub: `${summary.upcomingTasks.length} tugas aktif terdekat`,
      to: '/jadwal/tugas',
      icon: CheckSquare,
      color: 'from-sky-500 to-blue-600',
    },
    {
      label: 'Agenda Kuliah',
      value: summary.campusTotal,
      sub: 'Kegiatan akademik & organisasi',
      to: '/jadwal/agenda-kampus',
      icon: Building2,
      color: 'from-indigo-500 to-blue-700',
    },
    {
      label: 'Agenda Luar',
      value: summary.externalTotal,
      sub: 'Agenda pribadi & eksternal',
      to: '/jadwal/agenda-eksternal',
      icon: Compass,
      color: 'from-cyan-500 to-sky-600',
    },
  ];

  return (
    <div className="space-y-7 pb-10">

      {/* HERO NEON GALAXY */}
      <section className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#090B25] via-[#241052] to-[#101D4D] p-7 text-white shadow-xl shadow-purple-950/20 sm:p-9">

        {/* Cahaya galaxy */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-fuchsia-500/30 blur-[90px]" />

        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-72 w-72 rounded-full bg-cyan-400/25 blur-[90px]" />

        <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/20 blur-[100px]" />

        {/* Bintang galaxy */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(#c4b5fd 1px, transparent 1px)',
            backgroundSize: '35px 35px',
          }}
        />

        {/* Dekorasi lingkaran */}
        <div className="pointer-events-none absolute -right-10 bottom-0 h-40 w-40 rounded-full border border-cyan-300/20" />
        <div className="pointer-events-none absolute -right-5 bottom-5 h-28 w-28 rounded-full border border-fuchsia-300/20" />

        <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">

          <div className="max-w-2xl">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300/30 bg-white/10 px-3 py-1.5 text-xs font-bold text-violet-100 shadow-lg backdrop-blur-md">
              <Sparkles className="h-4 w-4 text-cyan-300" />
              TIMO • Time and Money Management
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Halo, {user?.name || 'Pengguna'}!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-violet-100 sm:text-base">
              Atur aktivitas perkuliahan dan kelola tabunganmu
              dalam satu tempat. Semua kebutuhanmu menjadi lebih
              terorganisir bersama TIMO.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-cyan-300/30 bg-white/10 px-5 py-3 text-sm font-bold text-white shadow-lg backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-cyan-300/60 hover:bg-white/20 disabled:opacity-50 md:self-center"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
            />
            Muat Ulang
          </button>
        </div>

        <div className="relative z-10 mt-8 flex flex-wrap gap-3 border-t border-violet-300/20 pt-5 text-xs font-medium text-violet-100">

          <span className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-cyan-300" />
            Manajemen Waktu
          </span>

          <span className="text-white/40">•</span>

          <span className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-emerald-300" />
            Manajemen Keuangan
          </span>
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* PILIHAN DUA MODUL */}
      <section>
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <span className="h-6 w-1 rounded-full bg-violet-600" />
            <h2 className="text-xl font-extrabold text-slate-900">
              Modul Utama TIMO
            </h2>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Pilih modul yang ingin kamu gunakan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

          {/* MODUL JADWAL */}
          <Link
            to="/jadwal/kuliah"
            className="group relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#123D91] via-[#1760C9] to-[#0795D5] p-6 text-white shadow-lg shadow-blue-900/15 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/25 sm:p-7"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl transition duration-500 group-hover:scale-150" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner backdrop-blur-md">
                <CalendarDays className="h-7 w-7" />
              </div>

              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-100">
                Modul 01
              </span>
            </div>

            <div className="relative z-10 mt-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
                Time Management
              </p>

              <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Manajemen Jadwal
              </h3>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-blue-100">
                Atur seluruh kegiatan akademik dan aktivitas harianmu
                agar lebih terencana dan tidak terlewat.
              </p>
            </div>

            <div className="relative z-10 mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                <BookOpen className="mb-2 h-5 w-5 text-blue-200" />
                <p className="text-xs font-bold">Jadwal Kuliah</p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                <CheckSquare className="mb-2 h-5 w-5 text-blue-200" />
                <p className="text-xs font-bold">Manajemen Tugas</p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                <Building2 className="mb-2 h-5 w-5 text-blue-200" />
                <p className="text-xs font-bold">Agenda Kuliah</p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                <Compass className="mb-2 h-5 w-5 text-blue-200" />
                <p className="text-xs font-bold">Agenda Luar</p>
              </div>
            </div>

            <div className="relative z-10 mt-7 flex items-center justify-between border-t border-white/20 pt-5">
              <span className="text-sm font-bold">
                Masuk Manajemen Jadwal
              </span>

              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-blue-700 transition duration-300 group-hover:translate-x-1 group-hover:rotate-45">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </div>
          </Link>

          {/* MODUL TABUNGAN */}
          <Link
            to="/tabungan"
            className="group relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#075B49] via-[#07966F] to-[#13B58D] p-6 text-white shadow-lg shadow-emerald-900/15 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-900/25 sm:p-7"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl transition duration-500 group-hover:scale-150" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-inner backdrop-blur-md">
                <Wallet className="h-7 w-7" />
              </div>

              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-100">
                Modul 02
              </span>
            </div>

            <div className="relative z-10 mt-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">
                Money Management
              </p>

              <h3 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                Manajemen Tabungan
              </h3>

              <p className="mt-3 max-w-md text-sm leading-relaxed text-emerald-100">
                Kelola informasi rekening, simpan QRIS, dan catat
                setiap transaksi tabunganmu dengan mudah.
              </p>
            </div>

            <div className="relative z-10 mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                <Landmark className="mb-2 h-5 w-5 text-emerald-200" />
                <p className="text-xs font-bold">Rekening</p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                <PiggyBank className="mb-2 h-5 w-5 text-emerald-200" />
                <p className="text-xs font-bold">Total Tabungan</p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                <Wallet className="mb-2 h-5 w-5 text-emerald-200" />
                <p className="text-xs font-bold">Transaksi</p>
              </div>

              <div className="rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                <TrendingUp className="mb-2 h-5 w-5 text-emerald-200" />
                <p className="text-xs font-bold">Riwayat Tabungan</p>
              </div>
            </div>

            <div className="relative z-10 mt-7 flex items-center justify-between border-t border-white/20 pt-5">
              <span className="text-sm font-bold">
                Masuk Manajemen Tabungan
              </span>

              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-emerald-700 transition duration-300 group-hover:translate-x-1 group-hover:rotate-45">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* RINGKASAN JADWAL */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-6 w-1 rounded-full bg-blue-600" />
              <h2 className="text-xl font-extrabold text-slate-900">
                Ringkasan Manajemen Jadwal
              </h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Pantau aktivitas akademikmu secara singkat.
            </p>
          </div>

          <Link
            to="/jadwal/kuliah"
            className="text-xs font-bold text-blue-600 transition hover:text-blue-800"
          >
            Kelola Jadwal <ArrowRight className="inline h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                key={card.label}
                to={card.to}
                className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-900/5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      {card.label}
                    </p>

                    <p className="mt-2 text-3xl font-extrabold text-slate-900 tabular-nums">
                      {loading ? '—' : card.value}
                    </p>
                  </div>

                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.color} text-white shadow-sm`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>{card.sub}</span>
                  <ArrowRight className="h-4 w-4 text-blue-500 transition group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* JADWAL DAN TUGAS */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        {/* KULIAH HARI INI */}
        <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900">
                Kuliah Hari Ini ({todayName})
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Jadwal perkuliahan hari ini
              </p>
            </div>

            <Link
              to="/jadwal/kuliah"
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Kelola Semua
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-16 animate-pulse rounded-xl bg-blue-50"
                />
              ))}
            </div>
          ) : summary.todaySchedules.length === 0 ? (
            <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-6 text-center">
              <CalendarDays className="mx-auto mb-2 h-8 w-8 text-blue-300" />

              <p className="text-sm font-semibold text-blue-900">
                Tidak ada jadwal kuliah di hari {todayName}.
              </p>

              <Link
                to="/jadwal/kuliah"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
              >
                Tambah jadwal kuliah <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {summary.todaySchedules.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/40 p-3.5 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {item.course_name}
                      </span>

                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        item.type === 'praktikum'
                          ? 'bg-sky-100 text-sky-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {item.type}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-xs text-slate-600">
                      {item.lecturer} • Ruang {item.room}
                    </p>
                  </div>

                  <div className="shrink-0 rounded-lg bg-white px-3 py-2 text-xs font-bold text-blue-700 ring-1 ring-blue-100 tabular-nums">
                    {normalizeTime(item.start_time)} – {normalizeTime(item.end_time)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* TUGAS PRIORITAS */}
        <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900">
                Tugas Prioritas
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Tugas aktif berdasarkan deadline terdekat
              </p>
            </div>

            <Link
              to="/jadwal/tugas"
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Lihat Tugas
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-16 animate-pulse rounded-xl bg-blue-50"
                />
              ))}
            </div>
          ) : summary.upcomingTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-6 text-center">
              <CheckSquare className="mx-auto mb-2 h-8 w-8 text-blue-300" />

              <p className="text-sm font-semibold text-blue-900">
                Semua tugas sudah beres atau belum ada tugas.
              </p>

              <Link
                to="/jadwal/tugas"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
              >
                Tambah tugas baru <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {summary.upcomingTasks.map((task) => {
                const meta = getDeadlineMeta(task.deadline, task.status);

                const badgeTone =
                  meta.tone === 'rose'
                    ? 'bg-rose-100 text-rose-700'
                    : meta.tone === 'amber'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-700';

                return (
                  <div
                    key={task.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/40 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {task.task_name}
                      </p>

                      <p className="mt-1 truncate text-xs text-slate-600">
                        {task.course_name || 'Umum'} • {formatDateId(task.deadline)}
                      </p>
                    </div>

                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${badgeTone}`}>
                      {meta.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* AGENDA KAMPUS DAN EKSTERNAL */}
      <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-slate-900">
              Agenda Kampus & Eksternal
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Gabungan agenda terbaru dari dalam dan luar kampus
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/jadwal/agenda-kampus"
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              Agenda Kuliah
            </Link>

            <Link
              to="/jadwal/agenda-eksternal"
              className="text-xs font-bold text-sky-600 hover:underline"
            >
              Agenda Luar
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-20 animate-pulse rounded-xl bg-blue-50"
              />
            ))}
          </div>
        ) : summary.upcomingAgendas.length === 0 ? (
          <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-7 text-center text-sm font-medium text-blue-900">
            <Calendar className="mx-auto mb-2 h-8 w-8 text-blue-300" />
            Belum ada agenda kampus atau agenda luar yang tercatat.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {summary.upcomingAgendas.map((agenda) => (
              <Link
                key={`${agenda.category}-${agenda.id}`}
                to={agenda.href}
                className="rounded-xl border border-blue-100 bg-blue-50/30 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">
                    {agenda.agenda_name}
                  </p>

                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                    agenda.category === 'Kampus'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-cyan-100 text-cyan-800'
                  }`}>
                    {agenda.category}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-blue-500" />
                    {formatDateId(agenda.date)}
                  </span>

                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-blue-500" />
                    {normalizeTime(agenda.start_time)} – {normalizeTime(agenda.end_time)}
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-blue-500" />
                    {agenda.location}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-2 text-xs text-slate-400">
        <span>TIMO • Time and Money Management</span>
        <span>Manage your time. Manage your money.</span>
      </div>

    </div>
  );
}
