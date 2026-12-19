<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class QuestFactory extends Factory
{
    public function definition(): array
    {
        return ['user_id' => User::factory(), 'category_id' => Category::factory(), 'name' => fake()->unique()->word(), 'difficulty' => 'Easy', 'frequency' => 'Daily', 'priority' => 'Normal'];
    }
}
