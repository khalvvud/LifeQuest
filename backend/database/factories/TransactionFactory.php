<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TransactionFactory extends Factory
{
    public function definition(): array
    {
        return ['user_id' => User::factory(), 'label' => fake()->unique()->word(), 'amount' => 10];
    }
}
