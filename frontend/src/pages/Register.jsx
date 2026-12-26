import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Register() {
  const { isAuthenticated, initializing, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  if (!initializing && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setFieldErrors({});

    if (form.password.length < 8) {
      setFieldErrors({ password: ['Password minimal 8 karakter.'] });
      setErrorMessage('Password minimal 8 karakter.');
      return;
    }

    if (form.password !== form.password_confirmation) {
      setFieldErrors({ password_confirmation: ['Konfirmasi password tidak cocok.'] });
      setErrorMessage('Konfirmasi password tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        password_confirmation: form.password_confirmation,
      });
      showToast(res.message || 'Registrasi berhasil! Selamat datang di TIMO.');
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMessage(err.message || 'Gagal melakukan registrasi.');
      if (err.errors) setFieldErrors(err.errors);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#eff6ff]">
      {/* Panel Kiri - Branding Biru TIMO */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-[#091c40] via-[#13387d] to-[#2563eb] p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-20 h-96 w-96 rounded-full bg-blue-300/15 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-md">
            <CalendarClock className="h-6 w-6 text-sky-300" />
          </div>
          <div>
            <span className="text-2xl font-extrabold tracking-tight">TIMO</span>
            <p className="text-xs font-medium text-blue-200">Time and Money Management</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-400/20 px-3.5 py-1 text-xs font-bold tracking-wide text-sky-200 ring-1 ring-sky-300/30">
            Buat Akun Baru
          </span>
          <h2 className="text-4xl leading-tight font-extrabold tracking-tight">
            Mulai kelola waktu kuliah dan agenda pribadimu sekarang.
          </h2>
          <p className="text-sm leading-relaxed text-blue-100/90">
            Setelah mendaftar, kamu langsung masuk ke dashboard manajemen jadwal dengan akses penuh ke Jadwal Kuliah, Tugas, Agenda Kampus, dan Agenda Eksternal.
          </p>
          <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
            <ShieldCheck className="h-6 w-6 shrink-0 text-sky-300" />
            <p className="text-xs leading-relaxed text-blue-100">
              Autentikasi aman berbasis token. Seluruh jadwal dan agenda tersimpan rapi untuk setiap akun pengguna.
            </p>
          </div>
        </div>

        <p className="relative z-10 text-xs text-blue-200/80">
          &copy; {new Date().getFullYear()} TIMO — Time and Money Management
        </p>
      </div>

      {/* Panel Kanan - Form Register */}
      <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
        <div className="w-full max-w-md rounded-3xl border border-blue-100 bg-white p-6 shadow-xl shadow-blue-900/10 sm:p-10">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <CalendarClock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">TIMO</h1>
              <p className="text-xs font-medium text-blue-600">Manajemen Jadwal</p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
              Daftar Akun TIMO
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Lengkapi data di bawah ini untuk membuat akun baru.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-blue-500" />
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  className="w-full rounded-xl border border-blue-200 bg-blue-50/30 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>
              {fieldErrors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.name[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-blue-500" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  className="w-full rounded-xl border border-blue-200 bg-blue-50/30 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.email[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-blue-500" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimal 8 karakter"
                  className="w-full rounded-xl border border-blue-200 bg-blue-50/30 py-2.5 pr-11 pl-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-blue-600"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-medium text-rose-600">{fieldErrors.password[0]}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="password_confirmation"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700"
              >
                Konfirmasi Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-blue-500" />
                <input
                  id="password_confirmation"
                  name="password_confirmation"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={form.password_confirmation}
                  onChange={handleChange}
                  placeholder="Ulangi password"
                  className="w-full rounded-xl border border-blue-200 bg-blue-50/30 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                />
              </div>
              {fieldErrors.password_confirmation && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.password_confirmation[0]}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/25 transition hover:from-blue-700 hover:to-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>{submitting ? 'Mendaftarkan...' : 'Buat Akun'}</span>
              {!submitting && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Sudah punya akun?{' '}
            <Link to="/login" className="font-bold text-blue-600 hover:text-blue-800 hover:underline">
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
