<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Quest extends Model
{
    use HasFactory;

    protected $table = 'quests';

    protected $guarded = ['id'];

    use SoftDeletes;

    public function bosses()
    {
        return $this->belongsToMany(Boss::class);
    }

    public function completions()
    {
        return $this->hasMany(QuestCompletion::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function category()
    {
        return $this->belongsTo(Category::class, 'category_id');
    }
}
