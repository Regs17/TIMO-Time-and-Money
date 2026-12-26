/**
 * Menormalkan string waktu dari Laravel (mis. "08:00:00" atau "08:00") menjadi "HH:mm".
 */
export function normalizeTime(value) {
  if (!value) return '';
  return String(value).slice(0, 5);
}

/**
 * Menormalkan tanggal ISO dari Laravel ("2026-12-26T00:00:00.000000Z") menjadi "YYYY-MM-DD".
 */
export function normalizeDate(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

/**
 * Memformat tanggal YYYY-MM-DD / ISO menjadi format Indonesia yang mudah dibaca.
 */
export function formatDateId(value) {
  const iso = normalizeDate(value);
  if (!iso) return '-';
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return iso;

  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Menghitung selisih hari dari hari ini terhadap suatu tanggal deadline.
 */
export function getDeadlineMeta(deadline, status) {
  if (status === 'selesai') {
    return { label: 'Selesai', tone: 'emerald' };
  }

  const iso = normalizeDate(deadline);
  if (!iso) return { label: '-', tone: 'slate' };

  const [year, month, day] = iso.split('-').map(Number);
  const target = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: `Terlambat ${Math.abs(diffDays)} hari`, tone: 'rose' };
  }
  if (diffDays === 0) {
    return { label: 'Deadline Hari Ini', tone: 'amber' };
  }
  if (diffDays <= 3) {
    return { label: `${diffDays} hari lagi`, tone: 'sky' };
  }
  return { label: `${diffDays} hari lagi`, tone: 'blue' };
}

export const DAYS_OF_WEEK = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
  'Minggu',
];

export const TASK_STATUS_OPTIONS = [
  { value: 'belum_dikerjakan', label: 'Belum Dikerjakan' },
  { value: 'sedang_dikerjakan', label: 'Sedang Dikerjakan' },
  { value: 'selesai', label: 'Selesai' },
];

export function getTodayDayNameId() {
  const map = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  return map[new Date().getDay()];
}

export function getLocalTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
