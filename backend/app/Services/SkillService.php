<?php

namespace App\Services;

use App\Models\Skill;
use App\Models\User;
use App\Models\UserSkill;

class SkillService
{
    public static function tree(User $u)
    {
        $owned = UserSkill::whereUserId($u->id)->pluck('skill_id');
        $counts = $u->completions()->join('categories', 'category_id', '=', 'categories.id')->groupBy('branch')->selectRaw('branch,count(*) as n')->pluck('n', 'branch');
        $skills = Skill::orderBy('tier')->get();

        return $skills->map(function ($s) use ($counts, $owned, $skills) {
            $needed = [1, 3, 8][$s->tier - 1];
            $count = $counts[$s->branch] ?? 0;
            $prev = $skills->where('branch', $s->branch)->firstWhere('tier', $s->tier - 1);

            return $s->toArray() + compact('count', 'needed') + ['requires' => $prev?->name, 'unlocked' => $owned->contains($s->id), 'ready' => $count >= $needed && (! $prev || $owned->contains($prev->id))];
        });
    }

    public static function unlock(User $u, int $id)
    {
        $s = self::tree($u)->firstWhere('id', $id);
        abort_unless($s, 404);
        $p = $u->profile;
        abort_if($s['unlocked'], 409, 'Already unlocked.');
        abort_unless($s['ready'] && $p->points > 0, 422, 'Check prerequisites and skill points.');
        $p->decrement('points');
        UserSkill::create(['user_id' => $u->id, 'skill_id' => $id]);
        RewardService::notify($p,'Unlocked '.$s['name']);
    }
}
