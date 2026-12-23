<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CampusAgenda extends Model
{
    protected $fillable = [
        'user_id',
        'agenda_name',
        'description',
        'date',
        'start_time',
        'end_time',
        'location',
        'organizer',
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
