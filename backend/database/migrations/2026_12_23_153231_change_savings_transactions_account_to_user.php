<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Menambahkan kolom user_id.
        Schema::table('savings_transactions', function (Blueprint $table) {
            $table->foreignId('user_id')
                ->nullable()
                ->constrained()
                ->cascadeOnDelete();
        });

        // Memindahkan kepemilikan transaksi berdasarkan rekening.
        DB::table('savings_transactions')
            ->join(
                'savings_accounts',
                'savings_transactions.savings_account_id',
                '=',
                'savings_accounts.id'
            )
            ->update([
                'savings_transactions.user_id' =>
                    DB::raw('savings_accounts.user_id')
            ]);

        // Menghapus relasi lama dengan rekening.
        Schema::table('savings_transactions', function (Blueprint $table) {
            $table->dropForeign(
                'savings_transactions_savings_account_id_foreign'
            );

            $table->dropColumn('savings_account_id');
        });
    }

    public function down(): void
    {
        // Mengembalikan kolom rekening jika migration di-rollback.
        Schema::table('savings_transactions', function (Blueprint $table) {
            $table->foreignId('savings_account_id')
                ->nullable()
                ->constrained('savings_accounts')
                ->nullOnDelete();
        });

        DB::table('savings_transactions')
            ->join(
                'savings_accounts',
                'savings_transactions.user_id',
                '=',
                'savings_accounts.user_id'
            )
            ->update([
                'savings_transactions.savings_account_id' =>
                    DB::raw('savings_accounts.id')
            ]);

        Schema::table('savings_transactions', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropColumn('user_id');
        });
    }
};
