<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SavingsTransaction;
use Illuminate\Http\Request;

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
            'total_savings' => $totalSavings
        ]);
    }

    // Menambahkan transaksi tabungan
    public function store(Request $request)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|gt:0',
            'transaction_date' => 'required|date',
        ]);

        $user = $request->user();

        $transaction = $user->savingsTransactions()->create([
            'amount' => $validated['amount'],
            'transaction_date' => $validated['transaction_date'],
        ]);

        return response()->json([
            'message' => 'Transaksi tabungan berhasil ditambahkan.',
            'data' => $transaction,
            'total_savings' => $user->savingsTransactions()->sum('amount')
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
            'data' => $transaction
        ]);
    }

    // Mengubah transaksi tabungan
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|gt:0',
            'transaction_date' => 'required|date',
        ]);

        $user = $request->user();

        $transaction = $user->savingsTransactions()
            ->findOrFail($id);

        $transaction->update([
            'amount' => $validated['amount'],
            'transaction_date' => $validated['transaction_date'],
        ]);

        return response()->json([
            'message' => 'Transaksi tabungan berhasil diperbarui.',
            'data' => $transaction,
            'total_savings' => $user->savingsTransactions()->sum('amount')
        ]);
    }

    // Menghapus transaksi tabungan
    public function destroy(Request $request, string $id)
    {
        $user = $request->user();

        $transaction = $user->savingsTransactions()
            ->findOrFail($id);

        $transaction->delete();

        return response()->json([
            'message' => 'Transaksi tabungan berhasil dihapus.',
            'total_savings' => $user->savingsTransactions()->sum('amount')
        ]);
    }
}
