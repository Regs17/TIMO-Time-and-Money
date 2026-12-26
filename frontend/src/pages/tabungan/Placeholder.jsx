import { Link } from 'react-router-dom';
import { ArrowLeft, Wallet } from 'lucide-react';

export default function TabunganPlaceholder() {
  return (
    <div className="rounded-3xl border border-blue-100 bg-white p-8 text-center shadow-xs sm:p-12">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
        <Wallet className="h-8 w-8" />
      </div>
      <h2 className="mt-5 text-xl font-extrabold text-slate-900">
        Modul Manajemen Tabungan
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        Halaman pengelolaan rekening tabungan, QRIS, dan pencatatan transaksi akan segera tersedia di sini.
      </p>
      <Link
        to="/jadwal/kuliah"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Jadwal Kuliah</span>
      </Link>
    </div>
  );
}
