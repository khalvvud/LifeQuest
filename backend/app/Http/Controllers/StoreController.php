<?php

namespace App\Http\Controllers;

use App\Models\Inventory;
use App\Models\Notification;
use App\Models\QuestCompletion;
use App\Models\ShopItem;
use App\Models\Transaction;
use App\Models\UserAchievement;
use App\Models\UserSkill;
use App\Services\RewardService;
use Illuminate\Http\Request;

class StoreController extends Controller
{
    public function custom(Request $r)
    {
        $d = $r->validate(['name' => 'required|string|max:70', 'price' => 'required|integer|min:1|max:100000']);

        return response()->json(['data' => ShopItem::create($d + ['user_id' => $r->user()->id, 'type' => 'Reward'])], 201);
    }

    public function buy(Request $r, int $id)
    {
        $p = $r->user()->profile;
        $item = ShopItem::whereNull('user_id')->orWhere('user_id', $p->user_id)->get()->find($id);
        abort_unless($item, 404);
        $keys = ['user_id' => $p->user_id, 'shop_item_id' => $id];
        $owned = Inventory::where($keys)->first();
        abort_if($owned && ! $owned->used, 409, 'Already owned.');
        RewardService::credit($p, 'Purchased '.$item->name, -$item->price);

        return ['data' => Inventory::updateOrCreate($keys, ['used' => 0])];
    }

    public function toggle(Request $r, int $id)
    {
        $uid = $r->user()->id;
        $all = Inventory::whereUserId($uid);
        $slot = (clone $all)->findOrFail($id);
        $type = $slot->shop_item->type;
        abort_if($slot->used, 409, 'Already redeemed.');
        if ($type === 'Reward') {
            $slot->update(['used' => 1]);
        } else {
            $all->whereHas('shop_item', fn ($q) => $q->whereType($type))->update(['equipped' => 0]);
            $slot->equipped = 1 - $slot->equipped;
            // Ensure unequipping persists even after a bulk update.
            $slot->save();
        }

        return ['data' => $slot];
    }

    public function reset(Request $r)
    {
        $r->validate(['confirmation' => 'required|in:RESET']);
        $u = $r->user();
        foreach ([QuestCompletion::class, UserAchievement::class, UserSkill::class, Inventory::class, Transaction::class, Notification::class, ShopItem::class] as $model) {
            $model::whereUserId($u->id)->delete();
        }
        $u->quests()->withTrashed()->forceDelete();
        $u->bosses()->delete();
        $u->profile->update(['level' => 1, 'points' => 0, 'streak' => 0, 'longest' => 0, 'xp' => 0, 'gold' => 0, 'last_day' => null]);

        return response()->noContent();
    }
}
