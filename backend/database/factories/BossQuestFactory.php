<?php

namespace Database\Factories;

use App\Models\Boss;
use App\Models\Quest;
use Illuminate\Database\Eloquent\Factories\Factory;

class BossQuestFactory extends Factory
{
    public function definition(): array
    {
        return ['boss_id' => Boss::factory(), 'quest_id' => Quest::factory()];
    }
}
