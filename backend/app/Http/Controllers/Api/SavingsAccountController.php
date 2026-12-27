<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SavingsAccountController extends Controller
{
    /**
     * Menampilkan rekening tabungan pengguna.
     */
    public function index(Request $request)
    {
        $account = $request->user()
            ->savingsAccount()
            ->first();

        if ($account) {
            $account->qris_url = $account->qris_image
                ? asset('storage/' . $account->qris_image)
                : null;
        }

        return response()->json([
            'message' => 'Data rekening tabungan berhasil ditampilkan.',
            'data' => $account,
        ], 200);
    }

    /**
     * Menambahkan rekening tabungan baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'account_number' => 'required|string|max:255',
        ]);

        $user = $request->user();

        $existingAccount = $user->savingsAccount()->first();

        if ($existingAccount) {
            return response()->json([
                'message' => 'Rekening sudah tersedia. Hapus rekening lama terlebih dahulu.',
                'data' => $existingAccount,
            ], 409);
        }

        $account = $user->savingsAccount()->create([
            'account_number' => $validated['account_number'],
        ]);

        return response()->json([
            'message' => 'Rekening tabungan berhasil ditambahkan.',
            'data' => $account,
        ], 201);
    }

    /**
     * Mengunggah gambar QRIS.
     */
    public function uploadQris(Request $request)
    {
        $request->validate([
            'qris_image' => 'required|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        $account = $request->user()
            ->savingsAccount()
            ->first();

        if (!$account) {
            return response()->json([
                'message' => 'Rekening tabungan belum tersedia.',
            ], 404);
        }

        // Menyimpan gambar QRIS baru.
        $path = $request->file('qris_image')
            ->store('qris', 'public');

        if (!$path) {
            return response()->json([
                'message' => 'Gagal menyimpan gambar QRIS.',
            ], 500);
        }

        // Mengambil lokasi gambar QRIS lama.
        $oldPath = $account->qris_image;

        // Memperbarui data QRIS.
        $account->update([
            'qris_image' => $path,
        ]);

        // Menghapus gambar QRIS lama.
        if ($oldPath) {
            Storage::disk('public')->delete($oldPath);
        }

        // Membuat URL gambar QRIS.
        // Menggunakan asset() agar kompatibel dengan Laravel.
        $qrisUrl = asset('storage/' . $path);

        return response()->json([
            'message' => 'Gambar QRIS berhasil diunggah.',
            'data' => [
                'qris_image' => $path,
                'qris_url' => $qrisUrl,
            ],
        ], 200);
    }

    /**
     * Menghapus gambar QRIS.
     */
    public function deleteQris(Request $request)
    {
        $account = $request->user()
            ->savingsAccount()
            ->first();

        if (!$account) {
            return response()->json([
                'message' => 'Rekening tabungan tidak ditemukan.',
            ], 404);
        }

        if (!$account->qris_image) {
            return response()->json([
                'message' => 'Gambar QRIS belum tersedia.',
            ], 404);
        }

        // Menghapus gambar dari storage.
        Storage::disk('public')->delete($account->qris_image);

        // Mengosongkan data QRIS.
        $account->update([
            'qris_image' => null,
        ]);

        return response()->json([
            'message' => 'Gambar QRIS berhasil dihapus.',
            'data' => $account,
        ], 200);
    }

    /**
     * Menghapus rekening tabungan.
     */
    public function destroy(Request $request)
    {
        $user = $request->user();

        $account = $user->savingsAccount()->first();

        if (!$account) {
            return response()->json([
                'message' => 'Rekening tabungan tidak ditemukan.',
            ], 404);
        }

        // Menghapus gambar QRIS jika tersedia.
        if ($account->qris_image) {
            Storage::disk('public')->delete($account->qris_image);
        }

        // Menghapus data rekening.
        $account->delete();

        return response()->json([
            'message' => 'Rekening tabungan berhasil dihapus. Riwayat transaksi tetap tersimpan.',
        ], 200);
    }
}
