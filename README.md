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

File disimpan pada disk `public` di `storage/app/public/bukti-transfer/`, sedangkan database hanya menyimpan path file. Endpoint bukti transfer memerlukan Bearer Token dan hanya pemilik transaksi yang dapat melihat gambarnya.

Setelah mengambil perubahan ini, jalankan migration backend:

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

Pengujian endpoint backend dilakukan menggunakan Postman dengan memeriksa:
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