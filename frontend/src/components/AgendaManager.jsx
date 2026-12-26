import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Clock,
  Eye,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import ConfirmDialog from './ConfirmDialog';
import Modal from './Modal';
import Pagination from './Pagination';
import { useToast } from './Toast';
import {
  formatDateId,
  getLocalTodayIso,
  normalizeDate,
  normalizeTime,
} from '../utils/formatters';

/**
 * Komponen manajemen agenda terpadu untuk Agenda Kampus maupun Agenda Eksternal.
 */
export default function AgendaManager({
  service,
  title,
  subtitle,
  addButtonLabel,
  badgeLabel,
  emptyTitle,
  emptyDescription,
  icon: Icon,
  hasOrganizer = false,
}) {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Modal Tambah / Edit
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({
    agenda_name: '',
    date: getLocalTodayIso(),
    start_time: '09:00',
    end_time: '11:00',
    location: '',
    organizer: '',
    description: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Detail & Delete
  const [detailItem, setDetailItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAgendas = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await service.list({ page });
      const paginator = res?.data;
      setItems(paginator?.data || []);
      setMeta(paginator || null);
    } catch (err) {
      setError(err.message || `Gagal memuat ${title.toLowerCase()}.`);
    } finally {
      setLoading(false);
    }
  }, [page, service, title]);

  useEffect(() => {
    fetchAgendas();
  }, [fetchAgendas]);

  const filteredItems = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      const matchDate = !dateFilter || normalizeDate(item.date) === dateFilter;
      const matchQuery =
        !query ||
        item.agenda_name?.toLowerCase().includes(query) ||
        item.location?.toLowerCase().includes(query) ||
        (hasOrganizer && item.organizer?.toLowerCase().includes(query));
      return matchDate && matchQuery;
    });
  }, [items, searchTerm, dateFilter, hasOrganizer]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm({
      agenda_name: '',
      date: getLocalTodayIso(),
      start_time: '09:00',
      end_time: '11:00',
      location: '',
      organizer: '',
      description: '',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      agenda_name: item.agenda_name || '',
      date: normalizeDate(item.date) || getLocalTodayIso(),
      start_time: normalizeTime(item.start_time) || '09:00',
      end_time: normalizeTime(item.end_time) || '11:00',
      location: item.location || '',
      organizer: item.organizer || '',
      description: item.description || '',
    });
    setFieldErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenDetail = async (item) => {
    setDetailItem(item);
    try {
      const res = await service.get(item.id);
      if (res?.data) setDetailItem(res.data);
    } catch {
      // Gunakan data dari daftar jika gagal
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
      const msg = 'Waktu selesai harus setelah waktu mulai.';
      setFormError(msg);
      setFieldErrors({ end_time: [msg] });
      return;
    }

    setSaving(true);
    const payload = {
      agenda_name: form.agenda_name.trim(),
      date: normalizeDate(form.date),
      start_time: normalizeTime(form.start_time),
      end_time: normalizeTime(form.end_time),
      location: form.location.trim(),
      description: form.description.trim() || null,
      ...(hasOrganizer ? { organizer: form.organizer.trim() || null } : {}),
    };

    try {
      if (editingItem) {
        const res = await service.update(editingItem.id, payload);
        showToast(res?.message || `${title} berhasil diperbarui.`);
      } else {
        const res = await service.create(payload);
        showToast(res?.message || `${title} berhasil ditambahkan.`);
      }
      setModalOpen(false);
      fetchAgendas();
    } catch (err) {
      setFormError(err.message || `Gagal menyimpan ${title.toLowerCase()}.`);
      if (err.errors) setFieldErrors(err.errors);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await service.remove(deleteTarget.id);
      showToast(res?.message || `${title} berhasil dihapus.`);
      setDeleteTarget(null);
      fetchAgendas();
    } catch (err) {
      showToast(err.message || `Gagal menghapus ${title.toLowerCase()}.`, 'error');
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
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">{title}</h2>
              <p className="text-xs text-slate-500">
                {subtitle} • Total {meta?.total ?? items.length} agenda
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:from-blue-700 hover:to-sky-700"
          >
            <Plus className="h-4 w-4" />
            <span>{addButtonLabel}</span>
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-blue-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                hasOrganizer
                  ? 'Cari nama agenda, lokasi, atau penyelenggara...'
                  : 'Cari nama agenda atau lokasi...'
              }
              className="w-full rounded-xl border border-blue-200 bg-blue-50/30 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-xl border border-blue-200 bg-blue-50/30 px-3.5 py-2.5 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
            />
            {dateFilter && (
              <button
                type="button"
                onClick={() => setDateFilter('')}
                className="shrink-0 rounded-xl border border-blue-200 bg-white px-3 py-2.5 text-xs font-bold text-blue-700 hover:bg-blue-50"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
          {error}
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-2xl border border-blue-100 bg-white" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <Icon className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-base font-extrabold text-slate-900">{emptyTitle}</h3>
          <p className="mt-1 text-sm text-slate-500">{emptyDescription}</p>
          <button
            type="button"
            onClick={openCreateModal}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            <span>{addButtonLabel}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-blue-100 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md hover:shadow-blue-900/5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-bold text-white">
                    {badgeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {normalizeTime(item.start_time)} – {normalizeTime(item.end_time)}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-extrabold text-slate-900">{item.agenda_name}</h3>

                {item.description && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                )}

                <div className="mt-3 space-y-1.5 text-xs font-medium text-slate-600">
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-500" />
                    <span>{formatDateId(item.date)}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-blue-500" />
                    <span>{item.location}</span>
                  </p>
                  {hasOrganizer && item.organizer && (
                    <p className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-500" />
                      <span>Penyelenggara: {item.organizer}</span>
                    </p>
                  )}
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

      <Pagination meta={meta} onPageChange={setPage} />

      {/* Modal Tambah / Edit */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? `Edit ${title}` : `Tambah ${title}`}
        subtitle="Lengkapi detail nama agenda, tanggal, waktu, dan lokasi"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
              Nama Agenda *
            </label>
            <input
              name="agenda_name"
              type="text"
              required
              value={form.agenda_name}
              onChange={handleFormChange}
              placeholder={
                hasOrganizer ? 'Contoh: Seminar Web Modern HIMTI' : 'Contoh: Rapat Komunitas Tech'
              }
              className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
            {fieldErrors.agenda_name && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.agenda_name[0]}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Tanggal *
              </label>
              <input
                name="date"
                type="date"
                required
                value={form.date}
                onChange={handleFormChange}
                className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
              {fieldErrors.date && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.date[0]}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Mulai *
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
                Selesai *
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
              Lokasi *
            </label>
            <input
              name="location"
              type="text"
              required
              value={form.location}
              onChange={handleFormChange}
              placeholder={hasOrganizer ? 'Contoh: Auditorium Kampus' : 'Contoh: Kafe Literasi'}
              className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
            {fieldErrors.location && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.location[0]}</p>
            )}
          </div>

          {hasOrganizer && (
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Penyelenggara (Opsional)
              </label>
              <input
                name="organizer"
                type="text"
                value={form.organizer}
                onChange={handleFormChange}
                placeholder="Contoh: Himpunan Mahasiswa / Fakultas"
                className="w-full rounded-xl border border-blue-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
              {fieldErrors.organizer && (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.organizer[0]}</p>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-700">
              Deskripsi (Opsional)
            </label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleFormChange}
              placeholder="Detail agenda..."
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
              {saving ? 'Menyimpan...' : editingItem ? 'Simpan Perubahan' : 'Simpan Agenda'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Detail */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={`Detail ${title}`}
        maxWidth="max-w-md"
      >
        {detailItem && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-blue-50/70 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                {badgeLabel}
              </p>
              <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                {detailItem.agenda_name}
              </h3>
            </div>
            <dl className="space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-blue-100 p-3">
                <dt className="font-semibold text-slate-500">Tanggal</dt>
                <dd className="font-bold text-slate-900">{formatDateId(detailItem.date)}</dd>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-blue-100 p-3">
                <dt className="font-semibold text-slate-500">Waktu</dt>
                <dd className="font-bold text-blue-700 tabular-nums">
                  {normalizeTime(detailItem.start_time)} – {normalizeTime(detailItem.end_time)}
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-blue-100 p-3">
                <dt className="font-semibold text-slate-500">Lokasi</dt>
                <dd className="font-bold text-slate-900">{detailItem.location}</dd>
              </div>
              {hasOrganizer && (
                <div className="flex items-center justify-between rounded-xl border border-blue-100 p-3">
                  <dt className="font-semibold text-slate-500">Penyelenggara</dt>
                  <dd className="font-bold text-slate-900">{detailItem.organizer || '-'}</dd>
                </div>
              )}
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
            ? `Apakah kamu yakin ingin menghapus agenda "${deleteTarget.agenda_name}"?`
            : ''
        }
      />
    </div>
  );
}
