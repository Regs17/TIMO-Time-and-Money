import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastProvider } from './components/Toast';
import { AuthProvider } from './context/AuthContext';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import AgendaEksternal from './pages/jadwal/AgendaEksternal';
import AgendaKampus from './pages/jadwal/AgendaKampus';
import Kuliah from './pages/jadwal/Kuliah';
import Tugas from './pages/jadwal/Tugas';
import TabunganPlaceholder from './pages/tabungan/Placeholder';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Halaman Publik Auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Halaman Terproteksi */}
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/jadwal/kuliah" element={<Kuliah />} />
                <Route path="/jadwal/tugas" element={<Tugas />} />
                <Route path="/jadwal/agenda-kampus" element={<AgendaKampus />} />
                <Route path="/jadwal/agenda-eksternal" element={<AgendaEksternal />} />
                <Route path="/tabungan" element={<TabunganPlaceholder />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
