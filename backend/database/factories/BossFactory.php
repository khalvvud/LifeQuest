<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class BossFactory extends Factory
{
    public function definition(): array
    {
        return ['user_id' => User::factory(), 'name' => fake()->unique()->word(), 'description' => fake()->unique()->word(), 'difficulty' => 'Easy', 'deadline' => today(), 'art' => 'Ember'];
    }
}
