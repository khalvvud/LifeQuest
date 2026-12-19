<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Boss extends Model
{
    use HasFactory;

    protected $table = 'bosses';

    protected $guarded = ['id'];

    public function quests()
    {
        return $this->belongsToMany(Quest::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
