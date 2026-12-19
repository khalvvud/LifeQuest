<?php

namespace App\Services;

use App\Models\UserProfile;

class StreakService
{
    public static function current(UserProfile $p): int
    {
        return $p->last_day >= today()->subDay()->toDateString() ? $p->streak : 0;
    }

    public static function tick(UserProfile $p): void
    {
        if ($p->last_day === today()->toDateString()) {
            return;
        }
        $p->streak = self::current($p) + 1;
        $p->longest = max($p->longest, $p->streak);
        $p->last_day = today()->toDateString();
    }
}
