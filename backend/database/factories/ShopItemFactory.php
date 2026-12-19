<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class ShopItemFactory extends Factory
{
    public function definition(): array
    {
        return ['name' => fake()->unique()->word(), 'type' => fake()->unique()->word()];
    }
}
