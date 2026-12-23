<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExternalAgenda extends Model
{
    protected $fillable = [
        'user_id',
        'agenda_name',
        'description',
        'date',
        'start_time',
        'end_time',
        'location',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
