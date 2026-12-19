<?php

namespace App\Services;

use App\Models\Boss;

class BattleService
{
    public static function hit(?Boss $boss, int $xp): array
    {
        if (! $boss || ! $boss->hp) {
            return [0, false];
        }
        $damage = min($boss->hp, $xp);
        $boss->hp -= $damage;
        $boss->save();

        return [$damage, $boss->hp === 0];
    }
}
