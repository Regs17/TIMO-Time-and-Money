import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calendar,
  CheckSquare,
  Clock,
  Compass,
  MapPin,
  RefreshCw,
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
      const [schedulesRes, todayRes, tasksRes, campusRes, externalRes] = await Promise.all([
        courseScheduleService.list({ page: 1 }),
        courseScheduleService.list({ day: todayName, page: 1 }),
        taskService.list({ page: 1 }),
        campusAgendaService.list({ page: 1 }),
        externalAgendaService.list({ page: 1 }),
      ]);

      const tasksList = tasksRes?.data?.data || [];
      const activeTasks = tasksList
        .filter((t) => t.status !== 'selesai')
        .sort((a, b) => normalizeDate(a.deadline).localeCompare(normalizeDate(b.deadline)))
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
        .sort((a, b) => normalizeDate(a.date).localeCompare(normalizeDate(b.date)))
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
      sub: `Hari ini (${todayName}): ${summary.todaySchedules.length} kelas`,
      to: '/jadwal/kuliah',
      icon: BookOpen,
      accent: 'from-blue-600 to-blue-700',
    },
    {
      label: 'Total Tugas',
      value: summary.tasksTotal,
      sub: `${summary.upcomingTasks.length} tugas aktif terdekat`,
      to: '/jadwal/tugas',
      icon: CheckSquare,
      accent: 'from-sky-500 to-blue-600',
    },
    {
      label: 'Agenda Kuliah',
      value: summary.campusTotal,
      sub: 'Kegiatan akademik & organisasi',
      to: '/jadwal/agenda-kampus',
      icon: Building2,
      accent: 'from-indigo-500 to-blue-700',
    },
    {
      label: 'Agenda Luar',
      value: summary.externalTotal,
      sub: 'Agenda pribadi & eksternal',
      to: '/jadwal/agenda-eksternal',
      icon: Compass,
      accent: 'from-cyan-500 to-sky-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Banner Selamat Datang */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f295c] via-[#1d4ed8] to-[#0284c7] p-6 text-white shadow-xl shadow-blue-900/15 sm:p-8">
        <div className="pointer-events-none absolute -top-14 -right-14 h-56 w-56 rounded-full bg-sky-300/20 blur-2xl" />
        <div className="relative z-10 flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-bold tracking-wide text-sky-100">
              TIMO • Manajemen Jadwal
            </span>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Halo, {user?.name || 'Pengguna'}!
            </h2>
            <p className="max-w-2xl text-sm text-blue-100">
              Semua jadwal kuliah, deadline tugas, agenda kampus, dan agenda eksternal kamu terangkum rapi di sini.
            </p>
          </div>
          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white ring-1 ring-white/25 transition hover:bg-white/25 disabled:opacity-60 md:self-center"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* Kartu Ringkasan */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md hover:shadow-blue-900/5"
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
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.accent} text-white shadow-sm`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{card.sub}</span>
                <ArrowRight className="h-4 w-4 text-blue-500 transition group-hover:translate-x-0.5" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* Grid Konten Bawah */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Jadwal Hari Ini */}
        <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Kuliah Hari Ini ({todayName})
              </h3>
              <p className="text-xs text-slate-500">Diambil dari jadwal kuliah yang cocok hari ini</p>
            </div>
            <Link
              to="/jadwal/kuliah"
              className="text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline"
            >
              Kelola Semua
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-16 animate-pulse rounded-xl bg-blue-50" />
              ))}
            </div>
          ) : summary.todaySchedules.length === 0 ? (
            <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-6 text-center">
              <p className="text-sm font-semibold text-blue-900">
                Tidak ada jadwal kuliah di hari {todayName}.
              </p>
              <Link
                to="/jadwal/kuliah"
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
              >
                Tambah jadwal kuliah <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {summary.todaySchedules.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/40 p-3.5 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-slate-900">
                        {item.course_name}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          item.type === 'praktikum'
                            ? 'bg-sky-100 text-sky-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {item.type}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-slate-600">
                      {item.lecturer} • Ruang {item.room}
                    </p>
                  </div>
                  <div className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-blue-700 ring-1 ring-blue-100 tabular-nums">
                    {normalizeTime(item.start_time)} – {normalizeTime(item.end_time)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Tugas Belum Selesai */}
        <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Tugas Prioritas</h3>
              <p className="text-xs text-slate-500">Tugas aktif diurutkan berdasarkan deadline terdekat</p>
            </div>
            <Link
              to="/jadwal/tugas"
              className="text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline"
            >
              Lihat Tugas
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div key={n} className="h-16 animate-pulse rounded-xl bg-blue-50" />
              ))}
            </div>
          ) : summary.upcomingTasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-6 text-center">
              <p className="text-sm font-semibold text-blue-900">
                Semua tugas sudah beres atau belum ada tugas.
              </p>
              <Link
                to="/jadwal/tugas"
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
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
                    className="flex flex-col justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/40 p-3.5 sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">{task.task_name}</p>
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

      {/* Agenda Terbaru (Kampus & Luar) */}
      <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">Agenda Kampus &amp; Eksternal</h3>
            <p className="text-xs text-slate-500">Gabungan agenda terbaru dari dalam dan luar kampus</p>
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
              <div key={n} className="h-20 animate-pulse rounded-xl bg-blue-50" />
            ))}
          </div>
        ) : summary.upcomingAgendas.length === 0 ? (
          <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 p-6 text-center text-sm font-medium text-blue-900">
            Belum ada agenda kampus atau agenda luar yang tercatat.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {summary.upcomingAgendas.map((agenda) => (
              <Link
                key={`${agenda.category}-${agenda.id}`}
                to={agenda.href}
                className="flex flex-col justify-between rounded-xl border border-blue-100 bg-blue-50/30 p-4 transition hover:border-blue-300 hover:bg-blue-50/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">{agenda.agenda_name}</p>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      agenda.category === 'Kampus'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-cyan-100 text-cyan-800'
                    }`}
                  >
                    {agenda.category}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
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
    </div>
  );
}
