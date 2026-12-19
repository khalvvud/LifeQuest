<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Quest;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class QuestCompletionFactory extends Factory
{
    public function definition(): array
    {
        return ['user_id' => User::factory(), 'quest_id' => Quest::factory(), 'category_id' => Category::factory(), 'period' => fake()->unique()->word()];
    }
}
