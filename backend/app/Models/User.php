<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class User extends \Illuminate\Foundation\Auth\User
{
    use HasFactory,\Laravel\Sanctum\HasApiTokens;

    protected $fillable = ['name', 'email', 'password'];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = ['password' => 'hashed'];

    public function profile()
    {
        return $this->hasOne(UserProfile::class);
    }

    public function quests()
    {
        return $this->hasMany(Quest::class);
    }

    public function bosses()
    {
        return $this->hasMany(Boss::class);
    }

    public function completions()
    {
        return $this->hasMany(QuestCompletion::class);
    }
}
