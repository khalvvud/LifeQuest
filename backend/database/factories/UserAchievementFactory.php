<?php

namespace Database\Factories;

use App\Models\Achievement;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class UserAchievementFactory extends Factory
{
    public function definition(): array
    {
        return ['user_id' => User::factory(), 'achievement_id' => Achievement::factory()];
    }
}
