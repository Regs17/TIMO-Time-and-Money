<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Throwable;

class SavingsTransactionController extends Controller
{
    // Menampilkan seluruh transaksi dan total tabungan
    public function index(Request $request)
    {
        $user = $request->user();

        $transactions = $user->savingsTransactions()
            ->orderBy('transaction_date', 'desc')
            ->get();

        $totalSavings = $user->savingsTransactions()
            ->sum('amount');

        return response()->json([
            'message' => 'Daftar transaksi tabungan berhasil ditampilkan.',
            'data' => $transactions,
            'total_savings' => $totalSavings,
        ]);
    }

    // Menambahkan transaksi tabungan
    public function store(Request $request)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|gt:0',
            'transaction_date' => 'required|date',
            'bukti_transfer' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
        ]);

        $user = $request->user();
        $proofPath = null;

        if ($request->hasFile('bukti_transfer')) {
            $proofPath = $request->file('bukti_transfer')->store('bukti-transfer', 'public');

            if ($proofPath === false) {
                throw new RuntimeException('Gagal menyimpan bukti transfer.');
            }
        }

        try {
            $transaction = $user->savingsTransactions()->create([
                'amount' => $validated['amount'],
                'transaction_date' => $validated['transaction_date'],
                'bukti_transfer' => $proofPath,
            ]);
        } catch (Throwable $error) {
            $this->deleteStoredProof($proofPath, 'Failed to clean up an unlinked savings proof.');
            throw $error;
        }

        return response()->json([
            'message' => 'Transaksi tabungan berhasil ditambahkan.',
            'data' => $transaction,
            'total_savings' => $user->savingsTransactions()->sum('amount'),
        ], 201);
    }

    // Menampilkan detail transaksi
    public function show(Request $request, string $id)
    {
        $transaction = $request->user()
            ->savingsTransactions()
            ->findOrFail($id);

        return response()->json([
            'message' => 'Detail transaksi berhasil ditampilkan.',
            'data' => $transaction,
        ]);
    }

    // Mengubah transaksi tabungan
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|gt:0',
            'transaction_date' => 'required|date',
            'bukti_transfer' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120',
            'hapus_bukti_transfer' => 'sometimes|boolean',
        ]);

        $user = $request->user();

        $transaction = $user->savingsTransactions()
            ->findOrFail($id);

        $oldProofPath = $transaction->bukti_transfer;
        $newProofPath = null;

        if ($request->hasFile('bukti_transfer')) {
            $newProofPath = $request->file('bukti_transfer')->store('bukti-transfer', 'public');

            if ($newProofPath === false) {
                throw new RuntimeException('Gagal menyimpan bukti transfer.');
            }
        }

        $attributes = [
            'amount' => $validated['amount'],
            'transaction_date' => $validated['transaction_date'],
        ];

        if ($newProofPath !== null) {
            $attributes['bukti_transfer'] = $newProofPath;
        } elseif ($request->boolean('hapus_bukti_transfer')) {
            $attributes['bukti_transfer'] = null;
        }

        try {
            $updated = $transaction->update($attributes);
        } catch (Throwable $error) {
            $this->deleteStoredProof($newProofPath, 'Failed to clean up a replacement savings proof.');
            throw $error;
        }

        if (! $updated) {
            $this->deleteStoredProof($newProofPath, 'Failed to clean up a replacement savings proof.');
            throw new RuntimeException('Gagal memperbarui transaksi tabungan.');
        }

        if ($newProofPath !== null || $request->boolean('hapus_bukti_transfer')) {
            $this->deleteStoredProof($oldProofPath, 'Failed to delete a replaced savings proof.');
        }

        return response()->json([
            'message' => 'Transaksi tabungan berhasil diperbarui.',
            'data' => $transaction->fresh(),
            'total_savings' => $user->savingsTransactions()->sum('amount'),
        ]);
    }

    public function proof(Request $request, string $id)
    {
        $transaction = $request->user()
            ->savingsTransactions()
            ->findOrFail($id);

        $path = $transaction->bukti_transfer;

        if (! $path || ! Storage::disk('public')->exists($path)) {
            return response()->json([
                'message' => 'Bukti transfer tidak ditemukan.',
            ], 404);
        }

        return response()->file(Storage::disk('public')->path($path), [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    // Menghapus transaksi tabungan
    public function destroy(Request $request, string $id)
    {
        $user = $request->user();

        $transaction = $user->savingsTransactions()
            ->findOrFail($id);

        $proofPath = $transaction->bukti_transfer;
        $transaction->delete();
        $this->deleteStoredProof($proofPath, 'Failed to delete a savings proof after transaction deletion.');

        return response()->json([
            'message' => 'Transaksi tabungan berhasil dihapus.',
            'total_savings' => $user->savingsTransactions()->sum('amount'),
        ]);
    }

    private function deleteStoredProof(?string $path, string $warning): void
    {
        if (! $path || ! Storage::disk('public')->exists($path)) {
            return;
        }

        if (! Storage::disk('public')->delete($path)) {
            Log::warning($warning, ['path' => $path]);
        }
    }
}
