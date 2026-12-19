<?php

namespace App\Services;

use App\Models\UserProfile;

class ExperienceService
{
    public static function target(int $level): int
    {
        return 100 + 50 * $level;
    }

    public static function earn(UserProfile $p, int $xp): void
    {
        $p->xp += $xp;
        while ($p->xp >= self::target($p->level)) {
            $p->xp -= self::target($p->level);
            $p->level++;
            $p->points++;
        }
    }
}
