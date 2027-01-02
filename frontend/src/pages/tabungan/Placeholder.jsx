import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ArrowLeft,
  Plus,
  Trash2,
  Pencil,
  Upload,
  Image,
  X,
  CalendarDays,
  CreditCard,
  Receipt,
  RefreshCw,
  Eye,
  TrendingUp,
  CircleDollarSign,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

import { apiRequest } from '../../services/api';
import ProtectedProofImage from '../../components/ProtectedProofImage';

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || '/api'
).replace(/\/+$/, '');

const API_ORIGIN = API_BASE.endsWith('/api')
  ? API_BASE.slice(0, -4)
  : API_BASE;

function getQrisUrl(account) {
  if (!account?.qris_image) return null;

  if (account.qris_image.startsWith('http')) {
    return account.qris_image;
  }

  return `${API_ORIGIN}/storage/${account.qris_image.replace(/^\/+/, '')}`;
}

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatDate(date) {
  if (!date) return '-';

  return new Date(date).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function Toast({ toast, onClose }) {
  if (!toast) return null;

  const success = toast.type === 'success';

  return (
    <div
      className={`fixed bottom-5 right-5 z-[100] flex max-w-sm items-center gap-3 rounded-xl border p-4 shadow-xl ${
        success
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >
      {success ? (
        <CheckCircle2 className="h-5 w-5 shrink-0" />
      ) : (
        <AlertCircle className="h-5 w-5 shrink-0" />
      )}

      <span className="flex-1 text-sm font-medium">{toast.message}</span>

      <button onClick={onClose} aria-label="Tutup notifikasi">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100';

const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-200/60 transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-xl hover:shadow-emerald-200/70 disabled:cursor-not-allowed disabled:opacity-50';

export default function TabunganPlaceholder() {
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [totalSavings, setTotalSavings] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [transactionDate, setTransactionDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [proofFile, setProofFile] = useState(null);
  const [proofRemoved, setProofRemoved] = useState(false);
  const [proofPreviewUrl, setProofPreviewUrl] = useState(null);
  const [isDraggingProof, setIsDraggingProof] = useState(false);

  const [editingTransaction, setEditingTransaction] = useState(null);
  const [previewTransaction, setPreviewTransaction] = useState(null);
  const [proofZoom, setProofZoom] = useState(1);
  const [isPreviewFullscreen, setIsPreviewFullscreen] = useState(false);

  const fileInputRef = useRef(null);
  const proofFileInputRef = useRef(null);
  const previewContainerRef = useRef(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3500);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);

    try {
      const [accountResponse, transactionResponse] = await Promise.all([
        apiRequest('/savings-account'),
        apiRequest('/savings-transactions'),
      ]);

      setAccount(accountResponse?.data || null);

      setTransactions(
        Array.isArray(transactionResponse?.data)
          ? transactionResponse.data
          : []
      );

      setTotalSavings(Number(transactionResponse?.total_savings) || 0);
    } catch (error) {
      notify(error.message || 'Gagal memuat data tabungan.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!proofFile) {
      setProofPreviewUrl(null);
      return undefined;
    }

    const previewUrl = URL.createObjectURL(proofFile);
    setProofPreviewUrl(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [proofFile]);

  useEffect(() => {
    if (!previewTransaction) return undefined;

    function handlePreviewKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeProofPreview();
      }
    }

    window.addEventListener('keydown', handlePreviewKeyDown);
    return () => window.removeEventListener('keydown', handlePreviewKeyDown);
  }, [previewTransaction]);

  useEffect(() => {
    function handleFullscreenChange() {
      setIsPreviewFullscreen(Boolean(document.fullscreenElement));
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Menambahkan rekening tabungan
  async function handleSaveAccount(e) {
    e.preventDefault();

    if (!accountNumber.trim()) {
      notify('Nomor rekening wajib diisi.', 'error');
      return;
    }

    setSaving(true);

    try {
      await apiRequest('/savings-account', {
        method: 'POST',
        body: {
          account_number: accountNumber.trim(),
        },
      });

      setAccountNumber('');
      setModal(null);

      notify('Rekening tabungan berhasil ditambahkan.');
      await loadData();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  // Menghapus rekening
  async function handleDeleteAccount() {
    if (
      !window.confirm(
        'Yakin ingin menghapus rekening tabungan beserta gambar QRIS-nya? Riwayat transaksi akan tetap tersimpan.'
      )
    ) {
      return;
    }

    try {
      await apiRequest('/savings-account', {
        method: 'DELETE',
      });

      setAccount(null);
      notify('Rekening berhasil dihapus.');
      await loadData();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  // Upload QRIS
  async function handleUploadQris(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];

    if (!allowedTypes.includes(file.type)) {
      notify('Format gambar harus JPG, JPEG, atau PNG.', 'error');
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      notify('Ukuran gambar maksimal 2 MB.', 'error');
      e.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('qris_image', file);

    setUploading(true);

    try {
      await apiRequest('/savings-account/qris', {
        method: 'POST',
        body: formData,
      });

      notify('Gambar QRIS berhasil diunggah.');
      await loadData();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  // Menghapus QRIS
  async function handleDeleteQris() {
    if (!window.confirm('Yakin ingin menghapus gambar QRIS?')) return;

    try {
      await apiRequest('/savings-account/qris', {
        method: 'DELETE',
      });

      notify('Gambar QRIS berhasil dihapus.');
      await loadData();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  function handleProofSelection(file) {
    if (!file) return;

    const extension = file.name.split('.').pop()?.toLowerCase();
    const allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

    if (
      !allowedExtensions.includes(extension) ||
      (file.type && !allowedTypes.includes(file.type))
    ) {
      notify('Format bukti transfer harus JPG, JPEG, PNG, atau WEBP.', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify('Ukuran bukti transfer maksimal 5 MB.', 'error');
      return;
    }

    setProofRemoved(false);
    setProofFile(file);
  }

  function handleProofDrop(event) {
    event.preventDefault();
    setIsDraggingProof(false);
    handleProofSelection(event.dataTransfer.files?.[0]);
  }

  function openEditTransaction(transaction) {
    setEditingTransaction(transaction);
    setAmount(transaction.amount);
    setTransactionDate(String(transaction.transaction_date).slice(0, 10));
    setProofFile(null);
    setProofRemoved(false);
    setModal('transaction');
  }

  function openAddTransaction() {
    setEditingTransaction(null);
    setAmount('');
    setTransactionDate(new Date().toISOString().slice(0, 10));
    setProofFile(null);
    setProofRemoved(false);
    setModal('transaction');
  }

  function closeTransactionModal() {
    setModal(null);
    setProofFile(null);
    setProofRemoved(false);
    setEditingTransaction(null);
  }

  function openProofPreview(transaction) {
    setProofZoom(1);
    setPreviewTransaction(transaction);
  }

  async function closeProofPreview() {
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        notify('Tidak dapat keluar dari mode layar penuh.', 'error');
      }
    }

    setPreviewTransaction(null);
    setProofZoom(1);
  }

  async function toggleProofFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await previewContainerRef.current?.requestFullscreen();
      }
    } catch {
      notify('Mode layar penuh tidak tersedia di browser ini.', 'error');
    }
  }

  // Menyimpan transaksi
  async function handleSaveTransaction(e) {
    e.preventDefault();

    if (!amount || Number(amount) <= 0) {
      notify('Nominal transaksi harus lebih dari nol.', 'error');
      return;
    }

    if (!transactionDate) {
      notify('Tanggal transaksi wajib diisi.', 'error');
      return;
    }

    setSaving(true);

    try {
      const needsMultipart = Boolean(proofFile || (editingTransaction && proofRemoved));
      let body = {
        amount: Number(amount),
        transaction_date: transactionDate,
      };
      let method = editingTransaction ? 'PUT' : 'POST';

      if (needsMultipart) {
        const formData = new FormData();
        formData.append('amount', String(Number(amount)));
        formData.append('transaction_date', transactionDate);

        if (proofFile) {
          formData.append('bukti_transfer', proofFile);
        }

        if (editingTransaction && proofRemoved && !proofFile) {
          formData.append('hapus_bukti_transfer', '1');
        }

        if (editingTransaction) {
          formData.append('_method', 'PUT');
          method = 'POST';
        }

        body = formData;
      }

      if (editingTransaction) {
        await apiRequest(
          `/savings-transactions/${editingTransaction.id}`,
          {
            method,
            body,
          }
        );

        notify('Transaksi berhasil diperbarui.');
      } else {
        await apiRequest('/savings-transactions', {
          method: 'POST',
          body,
        });

        notify('Transaksi berhasil ditambahkan.');
      }

      setAmount('');
      setTransactionDate(new Date().toISOString().slice(0, 10));
      setProofFile(null);
      setProofRemoved(false);
      setEditingTransaction(null);
      setModal(null);

      await loadData();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  // Menghapus transaksi
  async function handleDeleteTransaction(id) {
    if (!window.confirm('Yakin ingin menghapus transaksi ini?')) return;

    try {
      await apiRequest(`/savings-transactions/${id}`, {
        method: 'DELETE',
      });

      notify('Transaksi berhasil dihapus.');
      await loadData();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  const qrisUrl = getQrisUrl(account);

  return (
    <div className="min-h-full space-y-6 rounded-2xl bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/60 pb-10">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Manajemen Tabungan
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Kelola rekening, QRIS, dan transaksi tabungan pribadi.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-100 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-50 hover:shadow-md disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
          />
          Muat Ulang
        </button>
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="flex min-h-72 items-center justify-center rounded-2xl border border-emerald-100 bg-white">
          <div className="text-center">
            <LoaderCircle className="mx-auto h-9 w-9 animate-spin text-emerald-600" />
            <p className="mt-3 text-sm text-slate-500">
              Memuat data tabungan...
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* RINGKASAN */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-500 p-6 text-white shadow-lg shadow-emerald-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-200/80">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-emerald-100">
                    Total Tabungan
                  </p>

                  <h2 className="mt-3 text-2xl font-extrabold">
                    {formatRupiah(totalSavings)}
                  </h2>
                </div>

                <div className="rounded-2xl bg-white/20 p-3">
                  <Wallet className="h-7 w-7" />
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 text-xs text-emerald-100">
                <TrendingUp className="h-4 w-4" />
                Total akumulasi transaksi tabungan
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-100/70 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-100/70">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Status Rekening
                  </p>

                  <h2 className="mt-3 text-xl font-bold text-slate-900">
                    {account ? 'Aktif' : 'Belum Ada'}
                  </h2>
                </div>

                <div className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
                  <CreditCard className="h-7 w-7" />
                </div>
              </div>

              <p className="mt-5 text-xs text-slate-400">
                {account
                  ? 'Rekening sudah terdaftar.'
                  : 'Silakan tambahkan rekening.'}
              </p>
            </div>

            <div className="rounded-2xl border border-emerald-100/70 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-100/70 sm:col-span-2 xl:col-span-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Total Transaksi
                  </p>

                  <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
                    {transactions.length}
                  </h2>
                </div>

                <div className="rounded-2xl bg-teal-50 p-3 text-teal-600">
                  <Receipt className="h-7 w-7" />
                </div>
              </div>

              <p className="mt-5 text-xs text-slate-400">
                Seluruh transaksi yang tersimpan
              </p>
            </div>
          </div>

          {/* REKENING */}
          <section className="rounded-2xl border border-emerald-100/70 bg-white p-5 shadow-sm transition-all duration-300 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-100/60 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <CreditCard className="h-6 w-6" />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Informasi Rekening
                  </h2>

                  <p className="text-xs text-slate-500">
                    Informasi rekening tabungan pribadi
                  </p>
                </div>
              </div>

              {!account && (
                <button
                  onClick={() => setModal('account')}
                  className={primaryButton}
                >
                  <Plus className="h-4 w-4" />
                  Tambah Rekening
                </button>
              )}
            </div>

            {account ? (
              <div className="rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 to-teal-50 p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                      Nomor Rekening
                    </p>

                    <p className="mt-2 break-all text-xl font-extrabold tracking-wide text-slate-900">
                      {account.account_number}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      Rekening tabungan TIMO
                    </p>
                  </div>

                  <button
                    onClick={handleDeleteAccount}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Hapus Rekening
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 py-10 text-center">
                <CreditCard className="mx-auto h-10 w-10 text-emerald-300" />

                <p className="mt-3 font-semibold text-slate-700">
                  Belum ada rekening tabungan
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  Tambahkan nomor rekening untuk memulai.
                </p>
              </div>
            )}
          </section>

          {/* QRIS */}
          <section className="rounded-2xl border border-emerald-100/70 bg-white p-5 shadow-sm transition-all duration-300 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-100/60 sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-teal-50 p-3 text-teal-600">
                <Image className="h-6 w-6" />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  QRIS Tabungan
                </h2>

                <p className="text-xs text-slate-500">
                  Kelola gambar QRIS untuk pembayaran
                </p>
              </div>
            </div>

            {!account ? (
              <div className="rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 p-6 text-center">
                <p className="text-sm text-slate-500">
                  Tambahkan rekening terlebih dahulu sebelum mengunggah QRIS.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-2xl border border-emerald-100 bg-emerald-50/40 p-6">
                {qrisUrl ? (
                  <>
                    <img
                      src={qrisUrl}
                      alt="QRIS Tabungan"
                      className="max-h-72 w-full max-w-xs rounded-xl border border-emerald-100 bg-white object-contain p-3 shadow-sm"
                    />

                    <p className="mt-3 text-xs font-medium text-emerald-600">
                      QRIS berhasil tersimpan
                    </p>

                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                      <button
                        onClick={() => setModal('qris')}
                        className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-600 transition hover:bg-emerald-50"
                      >
                        <Eye className="h-4 w-4" />
                        Lihat QRIS
                      </button>

                      <button
                        onClick={handleDeleteQris}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Hapus QRIS
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rounded-2xl bg-white p-5 text-emerald-200 shadow-sm">
                      <Image className="h-14 w-14" />
                    </div>

                    <p className="mt-4 font-semibold text-slate-700">
                      QRIS belum tersedia
                    </p>

                    <p className="mt-1 text-center text-sm text-slate-400">
                      Upload gambar QRIS dalam format JPG atau PNG.
                    </p>
                  </>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handleUploadQris}
                  className="hidden"
                />

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className={`${primaryButton} mt-5`}
                >
                  {uploading ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}

                  {uploading
                    ? 'Mengunggah...'
                    : qrisUrl
                      ? 'Ganti QRIS'
                      : 'Upload QRIS'}
                </button>

                <p className="mt-2 text-xs text-slate-400">
                  Maksimal ukuran gambar 2 MB.
                </p>
              </div>
            )}
          </section>

          {/* TRANSAKSI */}
          <section className="overflow-hidden rounded-2xl border border-emerald-100/70 bg-white shadow-sm transition-all duration-300 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-100/60">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                  <Receipt className="h-6 w-6" />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900">
                    Riwayat Transaksi
                  </h2>

                  <p className="text-xs text-slate-500">
                    Catatan transaksi tabungan kamu
                  </p>
                </div>
              </div>

              <button
                onClick={openAddTransaction}
                className={primaryButton}
              >
                <Plus className="h-4 w-4" />
                Tambah Transaksi
              </button>
            </div>

            {transactions.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-300">
                  <Receipt className="h-8 w-8" />
                </div>

                <h3 className="mt-4 font-bold text-slate-700">
                  Belum ada transaksi
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Mulai catat transaksi tabungan kamu.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead className="bg-emerald-50/70 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Tanggal</th>
                      <th className="px-6 py-4 font-semibold">Keterangan</th>
                      <th className="px-6 py-4 font-semibold">Nominal</th>
                      <th className="px-6 py-4 font-semibold">Bukti Transfer</th>
                      <th className="px-6 py-4 text-right font-semibold">
                        Aksi
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-emerald-50">
                    {transactions.map((transaction) => (
                      <tr
                        key={transaction.id}
                        className="transition-colors hover:bg-emerald-50/40"
                      >
                        <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <CalendarDays className="h-4 w-4 text-emerald-500" />
                            {formatDate(transaction.transaction_date)}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-800">
                            Tabungan
                          </div>

                          <div className="text-xs text-slate-400">
                            Transaksi #{transaction.id}
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-6 py-4 text-sm font-bold text-emerald-600">
                          +{formatRupiah(transaction.amount)}
                        </td>

                        <td className="px-6 py-4">
                          {transaction.bukti_transfer ? (
                            <button
                              type="button"
                              onClick={() => openProofPreview(transaction)}
                              title="Lihat bukti transfer"
                              aria-label={`Lihat bukti transfer transaksi ${transaction.id}`}
                              className="rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            >
                              <ProtectedProofImage
                                transactionId={transaction.id}
                                alt={`Bukti transfer transaksi ${transaction.id}`}
                                className="h-14 w-14 rounded-lg border border-emerald-100 object-cover shadow-sm"
                              />
                            </button>
                          ) : (
                            <span className="text-sm text-slate-400">-</span>
                          )}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() =>
                                openEditTransaction(transaction)
                              }
                              title="Edit transaksi"
                              className="rounded-lg border border-emerald-100 p-2 text-emerald-600 transition hover:bg-emerald-50"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>

                            <button
                              onClick={() =>
                                handleDeleteTransaction(transaction.id)
                              }
                              title="Hapus transaksi"
                              className="rounded-lg border border-red-100 p-2 text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-100 bg-emerald-50/40 px-6 py-4">
              <span className="text-sm text-slate-500">
                Total {transactions.length} transaksi
              </span>

              <span className="text-sm font-bold text-slate-800">
                Total: {formatRupiah(totalSavings)}
              </span>
            </div>
          </section>
        </>
      )}

      {/* MODAL REKENING */}
      {modal === 'account' && (
        <Modal
          title="Tambah Rekening Tabungan"
          onClose={() => setModal(null)}
        >
          <form onSubmit={handleSaveAccount} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Nomor Rekening
              </label>

              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Masukkan nomor rekening"
                className={inputClass}
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={() => setModal(null)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={saving}
                className={primaryButton}
              >
                {saving && (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                )}
                Simpan Rekening
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL TRANSAKSI */}
      {modal === 'transaction' && (
        <Modal
          title={
            editingTransaction
              ? 'Edit Transaksi Tabungan'
              : 'Tambah Transaksi Tabungan'
          }
          onClose={closeTransactionModal}
        >
          <form onSubmit={handleSaveTransaction} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Nominal Tabungan (Rp)
              </label>

              <div className="relative">
                <CircleDollarSign className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Contoh: 100000"
                  className={`${inputClass} pl-11`}
                  required
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-sm font-semibold text-slate-700">
                  Bukti Transfer <span className="font-normal text-slate-400">(opsional)</span>
                </label>
                {proofRemoved && !proofFile && (
                  <button
                    type="button"
                    onClick={() => setProofRemoved(false)}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                  >
                    Urungkan hapus
                  </button>
                )}
              </div>

              <input
                ref={proofFileInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  handleProofSelection(event.target.files?.[0]);
                  event.target.value = '';
                }}
                className="hidden"
              />

              {proofFile ? (
                <div className="flex items-center gap-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3">
                  {proofPreviewUrl ? (
                    <img
                      src={proofPreviewUrl}
                      alt="Preview bukti transfer yang dipilih"
                      className="h-20 w-20 rounded-lg border border-emerald-100 bg-white object-cover shadow-sm"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-white text-emerald-600">
                      <LoaderCircle className="h-5 w-5 animate-spin" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {proofFile.name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {(proofFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => proofFileInputRef.current?.click()}
                        className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
                      >
                        Ganti
                      </button>
                      <button
                        type="button"
                        onClick={() => setProofFile(null)}
                        className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ) : editingTransaction?.bukti_transfer && !proofRemoved ? (
                <div
                  onDragOver={(event) => {
                    event.preventDefault();
                    setIsDraggingProof(true);
                  }}
                  onDragLeave={() => setIsDraggingProof(false)}
                  onDrop={handleProofDrop}
                  className={`flex items-center gap-4 rounded-xl border p-3 transition ${
                    isDraggingProof
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-emerald-100 bg-emerald-50/40'
                  }`}
                >
                  <ProtectedProofImage
                    transactionId={editingTransaction.id}
                    alt="Bukti transfer yang tersimpan"
                    className="h-20 w-20 rounded-lg border border-emerald-100 bg-white object-cover shadow-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      Bukti transfer tersimpan
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Lepaskan gambar di sini untuk mengganti bukti.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => proofFileInputRef.current?.click()}
                        className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
                      >
                        Ganti
                      </button>
                      <button
                        type="button"
                        onClick={() => setProofRemoved(true)}
                        className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => proofFileInputRef.current?.click()}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setIsDraggingProof(true);
                  }}
                  onDragLeave={() => setIsDraggingProof(false)}
                  onDrop={handleProofDrop}
                  className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
                    isDraggingProof
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-400 hover:bg-emerald-50'
                  }`}
                >
                  <Upload className="h-7 w-7 text-emerald-600" />
                  <span className="mt-2 text-sm font-semibold text-slate-700">
                    Tarik gambar ke sini atau pilih file
                  </span>
                  <span className="mt-1 text-xs text-slate-500">
                    JPG, JPEG, PNG, atau WEBP • Maksimal 5 MB
                  </span>
                </button>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Tanggal Transaksi
              </label>

              <input
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={closeTransactionModal}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="submit"
                disabled={saving}
                className={primaryButton}
              >
                {saving && (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                )}

                {editingTransaction
                  ? 'Simpan Perubahan'
                  : 'Simpan Transaksi'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL PREVIEW QRIS */}
      {modal === 'qris' && qrisUrl && (
        <Modal
          title="QRIS Tabungan"
          onClose={() => setModal(null)}
        >
          <div className="flex justify-center rounded-xl bg-emerald-50 p-4">
            <img
              src={qrisUrl}
              alt="QRIS Tabungan"
              className="max-h-[60vh] max-w-full object-contain"
            />
          </div>

          <button
            onClick={() => setModal(null)}
            className={`${primaryButton} mt-5 w-full`}
          >
            Tutup
          </button>
        </Modal>
      )}

      {previewTransaction && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-3 sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeProofPreview();
          }}
        >
          <div
            ref={previewContainerRef}
            className={`flex w-full flex-col bg-slate-950 p-4 text-white shadow-2xl ${
              isPreviewFullscreen
                ? 'h-screen w-screen max-w-none rounded-none'
                : 'max-h-[92vh] max-w-5xl rounded-2xl'
            }`}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold">
                Bukti Transfer #{previewTransaction.id}
              </h2>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setProofZoom((zoom) =>
                      Math.max(1, Number((zoom - 0.25).toFixed(2)))
                    )
                  }
                  disabled={proofZoom <= 1}
                  aria-label="Perkecil gambar"
                  className="rounded-lg p-2 transition hover:bg-white/10 disabled:opacity-40"
                >
                  <ZoomOut className="h-5 w-5" />
                </button>
                <span className="min-w-12 text-center text-sm text-slate-300">
                  {Math.round(proofZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setProofZoom((zoom) =>
                      Math.min(3, Number((zoom + 0.25).toFixed(2)))
                    )
                  }
                  disabled={proofZoom >= 3}
                  aria-label="Perbesar gambar"
                  className="rounded-lg p-2 transition hover:bg-white/10 disabled:opacity-40"
                >
                  <ZoomIn className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={toggleProofFullscreen}
                  aria-label={
                    isPreviewFullscreen
                      ? 'Keluar dari layar penuh'
                      : 'Tampilkan layar penuh'
                  }
                  className="rounded-lg p-2 transition hover:bg-white/10"
                >
                  <Maximize2 className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={closeProofPreview}
                  aria-label="Tutup preview bukti transfer"
                  className="rounded-lg p-2 transition hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center overflow-auto rounded-xl bg-black/30 p-2">
              <ProtectedProofImage
                transactionId={previewTransaction.id}
                alt={`Preview bukti transfer transaksi ${previewTransaction.id}`}
                className="max-h-[calc(100vh-7rem)] max-w-full object-contain transition-transform duration-150"
                style={{ transform: `scale(${proofZoom})` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-2 text-xs text-slate-400">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 font-semibold text-emerald-600 transition hover:text-emerald-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Dashboard
        </Link>

        <span>TIMO • Time & Money</span>
      </div>
    </div>
  );
}