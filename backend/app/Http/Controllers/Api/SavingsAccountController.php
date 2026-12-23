<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SavingsAccount;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SavingsAccountController extends Controller
{
    // Menampilkan rekening tabungan pengguna
    public function index(Request $request)
    {
        $account = SavingsAccount::where('user_id', $request->user()->id)
            ->first();

        return response()->json([
            'message' => 'Data rekening tabungan berhasil ditampilkan.',
            'data' => $account
        ]);
    }

    // Menambahkan rekening tabungan
    public function store(Request $request)
    {
        $validated = $request->validate([
            'account_number' => 'required|string|max:255',
        ]);

        // Memastikan pengguna hanya memiliki satu rekening
        $existingAccount = SavingsAccount::where(
            'user_id',
            $request->user()->id
        )->first();

        if ($existingAccount) {
            return response()->json([
                'message' => 'Rekening sudah tersedia. Hapus rekening lama terlebih dahulu.'
            ], 409);
        }

        $account = SavingsAccount::create([
            'user_id' => $request->user()->id,
            'account_number' => $validated['account_number'],
        ]);

        return response()->json([
            'message' => 'Rekening tabungan berhasil ditambahkan.',
            'data' => $account
        ], 201);
    }

    // Mengunggah gambar QRIS
    public function uploadQris(Request $request)
    {
        $request->validate([
            'qris_image' => 'required|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        $account = SavingsAccount::where('user_id', $request->user()->id)
            ->firstOrFail();

        // Menghapus gambar QRIS lama jika tersedia
        if ($account->qris_image) {
            Storage::disk('public')->delete($account->qris_image);
        }

        // Menyimpan gambar QRIS baru
        $path = $request->file('qris_image')
            ->store('qris', 'public');

        $account->update([
            'qris_image' => $path,
        ]);

        return response()->json([
            'message' => 'Gambar QRIS berhasil diunggah.',
            'data' => [
                'qris_image' => $path,
                'qris_url' => asset('storage/' . $path),
            ]
        ]);
    }

    // Menghapus gambar QRIS
    public function deleteQris(Request $request)
    {
        $account = SavingsAccount::where('user_id', $request->user()->id)
            ->firstOrFail();

        if (!$account->qris_image) {
            return response()->json([
                'message' => 'Gambar QRIS belum tersedia.'
            ], 404);
        }

        Storage::disk('public')->delete($account->qris_image);

        $account->update([
            'qris_image' => null,
        ]);

        return response()->json([
            'message' => 'Gambar QRIS berhasil dihapus.'
        ]);
    }

    // Menghapus rekening tabungan
    public function destroy(Request $request)
    {
        $account = SavingsAccount::where('user_id', $request->user()->id)
            ->firstOrFail();

        // Menghapus file QRIS jika tersedia
        if ($account->qris_image) {
            Storage::disk('public')->delete($account->qris_image);
        }

        // Menghapus informasi rekening saja
        $account->delete();

        return response()->json([
            'message' => 'Rekening tabungan berhasil dihapus. Riwayat transaksi tetap tersimpan.'
        ]);
    }
}
