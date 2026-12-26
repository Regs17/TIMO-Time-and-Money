import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckSquare,
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import ConfirmDialog from '../../components/ConfirmDialog';
import Modal from '../../components/Modal';
import Pagination from '../../components/Pagination';
import { useToast } from '../../components/Toast';
import { taskService } from '../../services/scheduleService';
import {
  TASK_STATUS_OPTIONS,
  formatDateId,
  getDeadlineMeta,
  getLocalTodayIso,
  normalizeDate,
} from '../../utils/formatters';

const STATUS_BADGE_MAP = {
  belum_dikerjakan: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
  sedang_dikerjakan: 'bg-blue-100 text-blue-800 ring-1 ring-blue-200',
  selesai: 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200',
};

export default function Tugas() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter lokal untuk daftar tugas pada halaman aktif
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modal Tambah / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({
    task_name: '',
    course_name: '',
    deadline: getLocalTodayIso(),
    status: 'belum_dikerjakan',
    description: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  // Detail & Delete
  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await taskService.list({ page });
      const paginator = res?.data;
      setItems(paginator?.data || []);
      setMeta(paginator || null);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar tugas.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      const matchStatus = !statusFilter || item.status === statusFilter;
      const matchQuery =
        !query ||
        item.task_name?.toLowerCase().includes(query) ||
        item.course_name?.toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });
  }, [items, searchTerm, statusFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      task_name: '',
      course_name: '',
      deadline: getLocalTodayIso(),
      status: 'belum_dikerjakan',
      description: '',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      task_name: item.task_name || '',
      course_name: item.course_name || '',
      deadline: normalizeDate(item.deadline) || getLocalTodayIso(),
      status: item.status || 'belum_dikerjakan',
      description: item.description || '',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenDetail = async (item) => {
    setDetailItem(item);
    try {
      const res = await taskService.get(item.id);
      if (res?.data) setDetailItem(res.data);
    } catch {
      // Gunakan item yang sudah ada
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
    setSaving(true);

    const payload = {
      task_name: form.task_name.trim(),
      course_name: form.course_name.trim() || null,
      deadline: normalizeDate(form.deadline),
      status: form.status,
      description: form.description.trim() || null,
    };

    try {
      if (editingItem) {
        const res = await taskService.update(editingItem.id, payload);
        showToast(res?.message || 'Tugas berhasil diperbarui.');
      } else {
        const res = await taskService.create(payload);
        showToast(res?.message || 'Tugas berhasil ditambahkan.');
      }
      setModalOpen(false);
      fetchTasks();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan tugas.');
      if (err.errors) setFieldErrors(err.errors);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (task, nextStatus) => {
    setUpdatingStatusId(task.id);
    try {
      const res = await taskService.update(task.id, { status: nextStatus });
      setItems((prev) =>
        prev.map((row) => (row.id === task.id ? { ...row, status: nextStatus } : row))
      );
      showToast(res?.message || 'Status tugas diperbarui.');
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui status.', 'error');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await taskService.remove(deleteTarget.id);
      showToast(res?.message || 'Tugas berhasil dihapus.');
      setDeleteTarget(null);
      fetchTasks();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus tugas.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Filter */}
      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xs">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/25">
              <CheckSquare className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Daftar Manajemen Tugas</h2>
              <p className="text-xs text-slate-500">
                Total {meta?.total ?? items.length} tugas tersimpan
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:from-blue-700 hover:to-sky-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Tugas</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-blue-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari judul tugas atau mata kuliah..."
              className="w-full rounded-xl border border-blue-200 bg-blue-50/30 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-blue-200 bg-blue-50/30 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
          >
            <option value="">Semua Status</option>
            {TASK_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* List Tugas */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-2xl border border-blue-100 bg-white" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <FileText className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-extrabold text-slate-900">
            Belum ada tugas yang sesuai
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Catat tugas kuliah dan deadline agar progres belajarmu terkontrol.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Tugas Baru</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((task) => {
            const deadlineMeta = getDeadlineMeta(task.deadline, task.status);
            const deadlineTone =
              deadlineMeta.tone === 'rose'
                ? 'bg-rose-100 text-rose-700'
                : deadlineMeta.tone === 'amber'
                  ? 'bg-amber-100 text-amber-800'
                  : deadlineMeta.tone === 'emerald'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-blue-100 text-blue-700';

            return (
              <article
                key={task.id}
                className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md hover:shadow-blue-900/5"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {task.course_name && (
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 ring-1 ring-blue-100">
                          {task.course_name}
                        </span>
                      )}
                      <span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${deadlineTone}`}>
                        {deadlineMeta.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                        <Calendar className="h-3.5 w-3.5 text-blue-500" />
                        Deadline: {formatDateId(task.deadline)}
                      </span>
                    </div>

                    <h3
                      className={`mt-2.5 text-base font-extrabold ${
                        task.status === 'selesai'
                          ? 'text-slate-400 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {task.task_name}
                    </h3>

                    {task.description && (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                        {task.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={`Ubah status ${task.task_name}`}
                      value={task.status}
                      disabled={updatingStatusId === task.id}
                      onChange={(e) => handleQuickStatusChange(task, e.target.value)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold outline-none transition ${
                        STATUS_BADGE_MAP[task.status] || STATUS_BADGE_MAP.belum_dikerjakan
                      }`}
                    >
                      {TASK_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-white text-slate-900">
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => handleOpenDetail(task)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-100 bg-blue-50/60 px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Detail</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(task)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />

      {/* Modal Tambah / Edit */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Tugas' : 'Tambah Tugas Baru'}
        subtitle="Atur nama tugas, mata kuliah terkait, deadline, dan status pengerjaan"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
              Nama Tugas *
            </label>
            <input
              name="task_name"
              type="text"
              required
              value={form.task_name}
              onChange={handleFormChange}
              placeholder="Contoh: Membuat Frontend React TIMO"
              className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
            {fieldErrors.task_name && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.task_name[0]}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
              Mata Kuliah (Opsional)
            </label>
            <input
              name="course_name"
              type="text"
              value={form.course_name}
              onChange={handleFormChange}
              placeholder="Contoh: Pemrograman Web"
              className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
            {fieldErrors.course_name && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.course_name[0]}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Deadline *
              </label>
              <input
                name="deadline"
                type="date"
                required
                value={form.deadline}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
              {fieldErrors.deadline && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.deadline[0]}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Status *
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              >
                {TASK_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {fieldErrors.status && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.status[0]}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
              Deskripsi (Opsional)
            </label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleFormChange}
              placeholder="Catatan tambahan tugas..."
              className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.description[0]}</p>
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
              {saving ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Simpan Tugas'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title="Detail Tugas"
        maxWidth="max-w-md"
      >
        {detailItem && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-blue-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                {detailItem.course_name || 'Tugas Umum'}
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                {detailItem.task_name}
              </h3>
            </div>
            <dl className="space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-blue-100 p-3">
                <dt className="font-semibold text-slate-500">Deadline</dt>
                <dd className="font-bold text-slate-900">{formatDateId(detailItem.deadline)}</dd>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-blue-100 p-3">
                <dt className="font-semibold text-slate-500">Status</dt>
                <dd className="font-bold text-blue-700">
                  {TASK_STATUS_OPTIONS.find((s) => s.value === detailItem.status)?.label ||
                    detailItem.status}
                </dd>
              </div>
              <div className="rounded-xl border border-blue-100 p-3">
                <dt className="font-semibold text-slate-500">Deskripsi</dt>
                <dd className="mt-1 leading-relaxed text-slate-700">
                  {detailItem.description || 'Tidak ada deskripsi tambahan.'}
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
            ? `Apakah kamu yakin ingin menghapus tugas "${deleteTarget.task_name}"?`
            : ''
        }
      />
    </div>
  );
}
