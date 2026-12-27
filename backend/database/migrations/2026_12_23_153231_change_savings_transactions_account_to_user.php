<?php

use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // Tidak perlu menambahkan user_id lagi.
        // Kolom user_id sudah dibuat pada migration
        // create_savings_transactions_table.
    }

    public function down(): void
    {
        // Tidak ada perubahan yang perlu dibatalkan.
    }
};
