<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            $table->string('task_name');
            $table->string('course_name')->nullable();
            $table->text('description')->nullable();
            $table->date('deadline');
            $table->enum('status', [
                'belum_dikerjakan',
                'sedang_dikerjakan',
                'selesai'
            ])->default('belum_dikerjakan');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
