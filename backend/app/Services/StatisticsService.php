<?php

namespace App\Services;

use App\Models\Category;
use App\Models\User;

class StatisticsService
{
    public static function summary(User $u)
    {
        $categories = Category::withCount(['completions' => fn ($q) => $q->whereUserId($u->id)])->get();
        $daily = $u->completions()->where('created_at', '>=', today()->subDays(29))->selectRaw('DATE(created_at) as day, sum(xp) as xp,count(*) as quests')->groupByRaw('DATE(created_at)')->get()->keyBy('day');
        $days = collect(range(29, 0))->map(function ($i) use ($daily) {
            $day = today()->subDays($i)->toDateString();

            return ['day' => $day, 'xp' => (int) ($daily[$day]->xp ?? 0), 'quests' => $daily[$day]->quests ?? 0];
        });

        return compact('days', 'categories') + ['xp' => (int) $u->completions()->sum('xp'), 'completed' => $categories->sum('completions_count'), 'wins' => $u->bosses()->whereHp(0)->count()];
    }
}
