<?php

namespace App\Services;

use App\Models\Quest;
use App\Models\UserProfile;

class QuestService
{
    const REWARDS = ['Easy' => [25, 10], 'Medium' => [50, 25], 'Hard' => [100, 50], 'Legendary' => [250, 100]];

    public static function period(Quest $q): string
    {
        return match ($q->frequency) {
            'Daily' => today()->toDateString(),'Weekly' => today()->startOfWeek(1)->toDateString(),default => 'once'
        };
    }

    public static function complete(UserProfile $p, Quest $q): array
    {
        $period = self::period($q);
        abort_if($q->completions()->where('period', $period)->exists(), 409, 'Already completed this cycle.');
        [$xp,$gold] = self::REWARDS[$q->difficulty];
        $boss = $q->bosses()->where('user_id', $p->user_id)->lockForUpdate()->first();
        [$damage,$victory] = BattleService::hit($boss, $xp);
        if ($victory) {
            $xp += 200;
            $gold += 100;
        }
        $q->completions()->create(compact('period', 'xp', 'gold', 'damage') + ['category_id' => $q->category_id, 'user_id' => $p->user_id, 'boss_id' => $damage ? $boss->id : null]);
        StreakService::tick($p);
        RewardService::credit($p, $q->name.($victory ? ' · Boss defeated' : ''), $gold, $xp);
        AchievementService::evaluate($p);

        return compact('xp', 'gold', 'damage', 'victory') + ['boss' => $boss?->name, 'level' => $p->level];
    }
}
