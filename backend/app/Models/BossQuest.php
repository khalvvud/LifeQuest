<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BossQuest extends Model
{
    use HasFactory;

    protected $table = 'boss_quest';

    protected $guarded = ['id'];

    public function boss()
    {
        return $this->belongsTo(Boss::class, 'boss_id');
    }

    public function quest()
    {
        return $this->belongsTo(Quest::class, 'quest_id');
    }
}
