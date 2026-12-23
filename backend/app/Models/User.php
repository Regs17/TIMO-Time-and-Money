<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Relasi ke jadwal kuliah.
     */
    public function courseSchedules(): HasMany
    {
        return $this->hasMany(CourseSchedule::class);
    }

    /**
     * Relasi ke data tugas.
     */
    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    /**
     * Relasi ke agenda kampus.
     */
    public function campusAgendas(): HasMany
    {
        return $this->hasMany(CampusAgenda::class);
    }

    /**
     * Relasi ke agenda luar.
     */
    public function externalAgendas(): HasMany
    {
        return $this->hasMany(ExternalAgenda::class);
    }

    /**
     * Relasi ke informasi rekening tabungan.
     */
    public function savingsAccount(): HasOne
    {
        return $this->hasOne(SavingsAccount::class);
    }

    /**
     * Relasi ke riwayat transaksi tabungan.
     */
    public function savingsTransactions(): HasMany
    {
        return $this->hasMany(SavingsTransaction::class);
    }

    /**
     * Pengaturan tipe data atribut.
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
