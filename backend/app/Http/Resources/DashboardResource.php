<?php

namespace App\Http\Resources;

use App\Models\Inventory;
use App\Models\Notification;
use App\Models\ShopItem;
use App\Models\Transaction;
use App\Services\AchievementService;
use App\Services\ExperienceService;
use App\Services\QuestService;
use App\Services\SkillService;
use App\Services\StatisticsService;
use App\Services\StreakService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DashboardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $u = $this->resource;
        $p = $u->profile;
        $p->streak = StreakService::current($p);
        $quests = $u->quests()->with(['bosses', 'completions' => fn ($q) => $q->whereIn('period', ['once', today()->toDateString(), today()->startOfWeek(1)->toDateString()])])->orderBy('id')->get()->map(function ($q) {
            [$xp,$gold] = QuestService::REWARDS[$q->difficulty];

            return $q->attributesToArray() + compact('xp', 'gold') + ['done' => $q->completions->contains('period', QuestService::period($q)), 'boss_id' => $q->bosses->first()?->id];
        });
        $history = $u->completions()->where('damage', '>', 0)->with(['quest' => fn ($q) => $q->withTrashed()])->latest('id')->get()->map(fn ($c) => ['name' => $c->quest->name, 'boss_id' => $c->boss_id, 'damage' => $c->damage, 'date' => $c->created_at->toDateString()]);

        return ['shop' => ShopItem::whereNull('user_id')->orWhere('user_id', $u->id)->get(), 'inventory' => Inventory::whereUserId($u->id)->with('shop_item')->get(), 'transactions' => Transaction::whereUserId($u->id)->latest('id')->get(), 'statistics' => StatisticsService::summary($u), 'skills' => SkillService::tree($u), 'achievements' => AchievementService::collection($u), 'profile' => $p, 'target' => ExperienceService::target($p->level), 'quests' => $quests, 'bosses' => $u->bosses()->latest('id')->get(), 'history' => $history, 'notifications' => Notification::whereUserId($u->id)->latest('id')->limit(20)->get()];
    }
}
