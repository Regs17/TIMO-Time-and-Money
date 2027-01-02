# TIMO - Time and Money

TIMO adalah aplikasi web untuk membantu mahasiswa mengelola jadwal kuliah, tugas, agenda kampus/eksternal, dan catatan tabungan pribadi dalam satu tempat.

## Fitur

- Registrasi, login, dan data yang dibatasi berdasarkan pengguna.
- CRUD jadwal kuliah, tugas, agenda kampus, dan agenda eksternal.
- Pengelolaan rekening tabungan dan QRIS.
- Pencatatan, pengubahan, dan penghapusan transaksi tabungan.
- Upload bukti transfer opsional pada transaksi tabungan, dengan thumbnail, preview, zoom, dan layar penuh.

## Arsitektur

- `backend/`: Laravel REST API dengan prefix `/api` dan autentikasi Bearer Token melalui Laravel Sanctum.
- `frontend/`: React JSX dan Vite; komunikasi ke backend menggunakan Fetch API.
- Database: MySQL. Migration dan seeder berada di `backend/database`.
- Bukti transfer: file disimpan pada Laravel `public` disk di `backend/storage/app/public/bukti-transfer/`; database menyimpan path file, bukan konten Base64. Gambar ditampilkan melalui endpoint API yang memeriksa autentikasi dan pemilik transaksi.

## Prasyarat

- PHP 8.3 atau lebih baru, Composer, dan ekstensi PHP `pdo_mysql`.
- MySQL (Laragon dapat digunakan).
- Node.js dan npm.

## Setup dan Menjalankan Proyek

### 1. Buat database MySQL

Jalankan MySQL dari Laragon, lalu buat database `timo` melalui HeidiSQL/phpMyAdmin atau jalankan SQL berikut:

```sql
CREATE DATABASE timo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Konfigurasi dan jalankan backend

Dari PowerShell di root repository:

```powershell
Set-Location .\backend
composer install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
code .env
```

Pastikan `.env` menggunakan database MySQL. Sesuaikan username dan password dengan konfigurasi lokal:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=timo
DB_USERNAME=root
DB_PASSWORD=
```

Kemudian jalankan:

```powershell
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

Seeder membuat akun lokal untuk pengujian:

```text
Email: test@example.com
Password: password
```

Akun tersebut hanya untuk development/demo lokal. Ganti atau jangan gunakan kredensial ini di production.

### 3. Jalankan frontend

Buka terminal PowerShell kedua dari root repository:

```powershell
Set-Location .\frontend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm.cmd run dev
```

Buka URL yang ditampilkan Vite, biasanya `http://localhost:5173`. Konfigurasi Vite meneruskan `/api` ke backend Laravel di `http://127.0.0.1:8000`.

## API Endpoint

Seluruh endpoint menggunakan prefix `/api`. Endpoint yang memerlukan autentikasi harus menyertakan Bearer Token.

### 1. Autentikasi

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/register` | Registrasi pengguna |
| POST | `/login` | Login pengguna |
| POST | `/logout` | Logout pengguna |
| GET | `/user` | Menampilkan informasi pengguna |

### 2. Manajemen Jadwal

Fitur manajemen jadwal dibagi menjadi empat kategori:

**A. Jadwal Kuliah**

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/course-schedules` | Menampilkan seluruh jadwal kuliah |
| POST | `/course-schedules` | Menambahkan jadwal kuliah |
| GET | `/course-schedules/{id}` | Menampilkan detail jadwal kuliah |
| PUT/PATCH | `/course-schedules/{id}` | Mengubah jadwal kuliah |
| DELETE | `/course-schedules/{id}` | Menghapus jadwal kuliah |

**B. Manajemen Tugas**

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/tasks` | Menampilkan seluruh tugas |
| POST | `/tasks` | Menambahkan tugas |
| GET | `/tasks/{id}` | Menampilkan detail tugas |
| PUT/PATCH | `/tasks/{id}` | Mengubah tugas |
| DELETE | `/tasks/{id}` | Menghapus tugas |

**C. Agenda Kampus**

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/campus-agendas` | Menampilkan seluruh agenda kampus |
| POST | `/campus-agendas` | Menambahkan agenda kampus |
| GET | `/campus-agendas/{id}` | Menampilkan detail agenda kampus |
| PUT/PATCH | `/campus-agendas/{id}` | Mengubah agenda kampus |
| DELETE | `/campus-agendas/{id}` | Menghapus agenda kampus |

**D. Agenda Eksternal**

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/external-agendas` | Menampilkan seluruh agenda eksternal |
| POST | `/external-agendas` | Menambahkan agenda eksternal |
| GET | `/external-agendas/{id}` | Menampilkan detail agenda eksternal |
| PUT/PATCH | `/external-agendas/{id}` | Mengubah agenda eksternal |
| DELETE | `/external-agendas/{id}` | Menghapus agenda eksternal |

### 3. Manajemen Rekening Tabungan

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/savings-account` | Menampilkan informasi rekening |
| POST | `/savings-account` | Menambahkan rekening |
| DELETE | `/savings-account` | Menghapus rekening |

### 4. Manajemen QRIS

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/savings-account/qris` | Mengunggah gambar QRIS |
| DELETE | `/savings-account/qris` | Menghapus gambar QRIS |

### 5. Manajemen Transaksi Tabungan

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `/savings-transactions` | Menampilkan riwayat transaksi |
| POST | `/savings-transactions` | Menambahkan transaksi |
| GET | `/savings-transactions/{id}` | Menampilkan detail transaksi |
| PUT/PATCH | `/savings-transactions/{id}` | Mengubah transaksi |
| DELETE | `/savings-transactions/{id}` | Menghapus transaksi |
| GET | `/savings-transactions/{id}/bukti-transfer` | Menampilkan bukti transfer milik pengguna yang sedang login |

Pembuatan dan pengubahan transaksi dapat mengirim `multipart/form-data` dengan field `amount`, `transaction_date`, dan `bukti_transfer` (opsional). Bukti harus berupa JPG, JPEG, PNG, atau WEBP dengan ukuran maksimal 5 MB. Untuk menghapus bukti yang sudah tersimpan, kirim `hapus_bukti_transfer=1`; permintaan multipart untuk mengubah transaksi menggunakan method spoofing `_method=PUT`.

File disimpan pada disk `public` di `storage/app/public/bukti-transfer/`, sedangkan database hanya menyimpan path file. Endpoint bukti transfer memerlukan Bearer Token dan hanya pemilik transaksi yang dapat melihat gambarnya. Frontend mengambil gambar melalui endpoint terproteksi, bukan URL file statis. Jika `storage:link` dipakai untuk aset publik lain seperti QRIS, pastikan web server tidak menyajikan folder `storage/bukti-transfer` secara langsung.

Jika memperbarui instalasi yang sudah ada, jalankan migration backend:

```bash
cd backend
php artisan migrate
```

## Autentikasi API

Endpoint yang berada di dalam middleware `auth:sanctum` memerlukan Bearer Token.

Tambahkan token pada bagian Authorization di Postman:

```text
Authorization: Bearer {token}
```

Token diperoleh setelah pengguna berhasil melakukan login.

## Pengujian API

Jalankan pengujian backend dari folder `backend`:

```powershell
php artisan test
```

PHPUnit proyek menggunakan SQLite in-memory. Jika tes gagal dengan pesan driver SQLite tidak ditemukan, aktifkan ekstensi `sqlite3` dan `pdo_sqlite` pada `php.ini` PHP yang digunakan untuk menjalankan tes. Database aplikasi saat development tetap menggunakan MySQL sesuai `.env`.

Pengujian endpoint backend juga dapat dilakukan menggunakan Postman dengan memeriksa:
- Status HTTP response.
- Struktur respons JSON.
- Validasi data.
- Autentikasi pengguna.
- Hak akses data setiap pengguna.
- Operasi pengelolaan jadwal dan tabungan.

## Repository

GitHub: https://github.com/Regs17/TIMO-Time-and-Money

---

**TIMO – Time and Money**  
Aplikasi Manajemen Jadwal dan Tabungan Pribadi Berbasis RESTful API.