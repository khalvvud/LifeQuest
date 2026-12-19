<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class UserProfileFactory extends Factory
{
    public function definition(): array
    {
        return ['user_id' => User::factory(), 'username' => fake()->unique()->word(), 'class' => 'Mage', 'goals' => []];
    }
}
