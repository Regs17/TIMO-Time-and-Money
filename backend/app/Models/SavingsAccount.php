<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SavingsAccount extends Model
{
    protected $fillable = [
        'user_id',
        'account_number',
        'qris_image'
    ];

    /**
     * Relasi ke pengguna pemilik rekening.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
