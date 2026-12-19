<?php

namespace App\Services;

use App\Models\Achievement;
use App\Models\User;
use App\Models\UserAchievement;
use App\Models\UserProfile;

class AchievementService
{
    public static function evaluate(UserProfile $p)
    {
        $u = $p->user;
        $counts = $u->completions()->join('categories', 'category_id', '=', 'categories.id')->groupBy('name')->selectRaw('name,count(*) as n')->pluck('n', 'name');
        $conditions = ['First Quest' => $counts->sum() > 0, 'Boss Slayer' => $u->bosses()->whereHp(0)->exists(), 'Seven-Day Streak' => $p->longest >= 7, 'Level 10' => $p->level >= 10, 'Study Master' => ($counts['Study'] ?? 0) >= 10, 'Fitness Champion' => ($counts['Fitness'] ?? 0) >= 10];
        foreach (Achievement::all() as $a) {
            if ($conditions[$a->name] ?? false) {
                $award = UserAchievement::firstOrCreate(['user_id' => $p->user_id, 'achievement_id' => $a->id]);
                if ($award->wasRecentlyCreated) {
                    RewardService::notify($p, 'Achievement unlocked · '.$a->name);
                }
            }
        }
    }

    public static function collection(User $u)
    {
        $earned = UserAchievement::whereUserId($u->id)->pluck('created_at', 'achievement_id');

        return Achievement::all()->map(fn ($a) => $a->toArray() + ['earned' => $earned[$a->id] ?? null])->sortByDesc('earned')->values();
    }
}
