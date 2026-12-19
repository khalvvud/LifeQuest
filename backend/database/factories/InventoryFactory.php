<?php

namespace Database\Factories;

use App\Models\ShopItem;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class InventoryFactory extends Factory
{
    public function definition(): array
    {
        return ['user_id' => User::factory(), 'shop_item_id' => ShopItem::factory()];
    }
}
