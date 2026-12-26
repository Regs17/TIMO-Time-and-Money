import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Clock,
  Eye,
  GraduationCap,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import { useToast } from '../../components/Toast';
import { courseScheduleService } from '../../services/scheduleService';
import { DAYS_OF_WEEK, normalizeTime } from '../../utils/formatters';

const INITIAL_FORM = {
  course_name: '',
  lecturer: '',
  day: 'Senin',
  start_time: '08:00',
  end_time: '10:00',
  room: '',
  type: 'kuliah',
};

export default function Kuliah() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter sesuai query param backend CourseScheduleController@index
  const [searchInput, setSearchInput] = useState('');
  const [filters, setFilters] = useState({ search: '', day: '', type: '', page: 1 });

  // Modal Tambah / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Detail & Delete
  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSchedules = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await courseScheduleService.list(filters);
      const paginator = res?.data;
      setItems(paginator?.data || []);
      setMeta(paginator || null);
    } catch (err) {
      setError(err.message || 'Gagal memuat jadwal kuliah.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchSchedules();
  }, [fetchSchedules]);

  // Debounce pencarian mata kuliah ke API
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === searchInput.trim()
          ? prev
          : { ...prev, search: searchInput.trim(), page: 1 }
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(INITIAL_FORM);
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      course_name: item.course_name || '',
      lecturer: item.lecturer || '',
      day: item.day || 'Senin',
      start_time: normalizeTime(item.start_time) || '08:00',
      end_time: normalizeTime(item.end_time) || '10:00',
      room: item.room || '',
      type: item.type || 'kuliah',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenDetail = async (item) => {
    setDetailItem(item);
    try {
      const res = await courseScheduleService.get(item.id);
      if (res?.data) setDetailItem(res.data);
    } catch {
      // Gunakan data lokal jika fetch detail gagal sesaat
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});

    if (form.end_time <= form.start_time) {
      const msg = 'Jam selesai harus lebih besar dari jam mulai.';
      setFormError(msg);
      setFieldErrors({ end_time: [msg] });
      return;
    }

    setSaving(true);
    const payload = {
      course_name: form.course_name.trim(),
      lecturer: form.lecturer.trim(),
      day: form.day,
      start_time: normalizeTime(form.start_time),
      end_time: normalizeTime(form.end_time),
      room: form.room.trim(),
      type: form.type,
    };

    try {
      if (editingItem) {
        const res = await courseScheduleService.update(editingItem.id, payload);
        showToast(res?.message || 'Jadwal kuliah berhasil diperbarui.');
      } else {
        const res = await courseScheduleService.create(payload);
        showToast(res?.message || 'Jadwal kuliah berhasil ditambahkan.');
      }
      setModalOpen(false);
      fetchSchedules();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan jadwal kuliah.');
      if (err.errors) setFieldErrors(err.errors);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await courseScheduleService.remove(deleteTarget.id);
      showToast(res?.message || 'Jadwal kuliah berhasil dihapus.');
      setDeleteTarget(null);
      fetchSchedules();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus jadwal kuliah.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Filter Bar */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/25">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Daftar Jadwal Kuliah</h2>
              <p className="text-xs text-slate-500">
                Total {meta?.total ?? items.length} jadwal kuliah &amp; praktikum
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:from-blue-700 hover:to-sky-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Jadwal</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-blue-500" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari nama mata kuliah..."
              className="w-full rounded-xl border border-blue-200 bg-blue-50/30 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <select
            value={filters.day}
            onChange={(e) => setFilters((prev) => ({ ...prev, day: e.target.value, page: 1 }))}
            className="rounded-xl border border-blue-200 bg-blue-50/30 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
          >
            <option value="">Semua Hari</option>
            {DAYS_OF_WEEK.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>

          <select
            value={filters.type}
            onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value, page: 1 }))}
            className="rounded-xl border border-blue-200 bg-blue-50/30 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
          >
            <option value="">Semua Jenis</option>
            <option value="kuliah">Kuliah</option>
            <option value="praktikum">Praktikum</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* List / Empty / Loading */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-40 animate-pulse rounded-2xl border border-blue-100 bg-white" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <GraduationCap className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-extrabold text-slate-900">
            Belum ada jadwal kuliah ditemukan
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Tambahkan jadwal mata kuliah atau ubah filter pencarian kamu.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Jadwal Pertama</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-blue-100 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md hover:shadow-blue-900/5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-bold text-white">
                      {item.day}
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase ${
                        item.type === 'praktikum'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-blue-50 text-blue-700 ring-1 ring-blue-200'
                      }`}
                    >
                      {item.type}
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      {normalizeTime(item.start_time)} – {normalizeTime(item.end_time)}
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 text-lg font-extrabold text-slate-900">{item.course_name}</h3>

                <div className="mt-3 space-y-1.5 text-xs font-medium text-slate-600">
                  <p className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-blue-500" />
                    <span>{item.lecturer}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-500" />
                    <span>Ruang {item.room}</span>
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-blue-50 pt-3.5">
                <button
                  type="button"
                  onClick={() => handleOpenDetail(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50/60 px-3 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Detail</span>
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-50"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Pagination
        meta={meta}
        onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
      />

      {/* Modal Tambah / Edit */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Jadwal Kuliah' : 'Tambah Jadwal Kuliah'}
        subtitle="Isi detail mata kuliah, dosen pengampu, hari, waktu, dan ruangan"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
              Nama Mata Kuliah *
            </label>
            <input
              name="course_name"
              type="text"
              required
              value={form.course_name}
              onChange={handleFormChange}
              placeholder="Contoh: Pemrograman Web"
              className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
            {fieldErrors.course_name && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.course_name[0]}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
              Dosen Pengampu *
            </label>
            <input
              name="lecturer"
              type="text"
              required
              value={form.lecturer}
              onChange={handleFormChange}
              placeholder="Contoh: Dr. Budi Santoso"
              className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
            {fieldErrors.lecturer && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.lecturer[0]}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Hari *
              </label>
              <select
                name="day"
                value={form.day}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              {fieldErrors.day && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.day[0]}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Jenis Jadwal *
              </label>
              <select
                name="type"
                value={form.type}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              >
                <option value="kuliah">Kuliah</option>
                <option value="praktikum">Praktikum</option>
              </select>
              {fieldErrors.type && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.type[0]}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Jam Mulai *
              </label>
              <input
                name="start_time"
                type="time"
                required
                value={form.start_time}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
              {fieldErrors.start_time && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.start_time[0]}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Jam Selesai *
              </label>
              <input
                name="end_time"
                type="time"
                required
                value={form.end_time}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
              {fieldErrors.end_time && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.end_time[0]}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
              Ruangan *
            </label>
            <input
              name="room"
              type="text"
              required
              value={form.room}
              onChange={handleFormChange}
              placeholder="Contoh: Lab Komputer 2 / Gedung B-301"
              className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
            {fieldErrors.room && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.room[0]}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Simpan Jadwal'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title="Detail Jadwal Kuliah"
        maxWidth="max-w-md"
      >
        {detailItem && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-blue-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                {detailItem.day} • {detailItem.type}
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                {detailItem.course_name}
              </h3>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-blue-100 p-3">
                <dt className="font-semibold text-slate-500">Dosen</dt>
                <dd className="mt-1 font-bold text-slate-900">{detailItem.lecturer}</dd>
              </div>
              <div className="rounded-xl border border-blue-100 p-3">
                <dt className="font-semibold text-slate-500">Ruangan</dt>
                <dd className="mt-1 font-bold text-slate-900">{detailItem.room}</dd>
              </div>
              <div className="col-span-2 rounded-xl border border-blue-100 p-3">
                <dt className="font-semibold text-slate-500">Waktu Kuliah</dt>
                <dd className="mt-1 font-bold text-blue-700 tabular-nums">
                  {normalizeTime(detailItem.start_time)} – {normalizeTime(detailItem.end_time)}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={deleting}
        description={
          deleteTarget
            ? `Apakah kamu yakin ingin menghapus jadwal "${deleteTarget.course_name}" (${deleteTarget.day})?`
            : ''
        }
      />
    </div>
  );
}
