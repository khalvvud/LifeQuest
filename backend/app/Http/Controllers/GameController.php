<?php

namespace App\Http\Controllers;

use App\Http\Requests\QuestRequest;
use App\Http\Resources\DashboardResource;
use App\Models\Quest;
use App\Models\UserProfile;
use App\Services\QuestService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class GameController extends Controller
{
    public function show(Request $r)
    {
        $data = (new DashboardResource($r->user()))->resolve();
        $key = $r->segment(2);

        return ['data' => $key === 'dashboard' ? $data : ($data[$key] ?? [])];
    }

    private function owned(UserProfile $p, int $id): Quest
    {
        $q = Quest::lockForUpdate()->findOrFail($id);
        Gate::authorize('manage', $q);

        return $q;
    }

    public function save(QuestRequest $r, ?int $id = null)
    {
        $data = $r->validated();
        $p = $r->user()->profile;
        $boss = empty($data['boss_id']) ? null : $r->user()->bosses()->findOrFail($data['boss_id']);
        unset($data['boss_id']);
        $q = $id ? $this->owned($p, $id) : new Quest(['user_id' => $p->user_id]);
        if ($id && $q->frequency !== $data['frequency']) {
            abort_if($q->completions()->exists(), 422, 'A started quest keeps its original schedule.');
        }
        $q->fill($data)->save();
        $q->bosses()->sync($boss ? [$boss->id] : []);

        return response()->json(['data' => $q], $id ? 200 : 201);
    }

    public function remove(Request $r, int $id)
    {
        $this->owned($r->user()->profile, $id)->delete();

        return response()->noContent();
    }

    public function complete(Request $r, int $id)
    {
        $p = $r->user()->profile;

        return ['data' => QuestService::complete($p, $this->owned($p, $id))];
    }

    public function boss(Request $r)
    {
        $data = $r->validate(['name' => 'required|string|max:70', 'description' => 'required|string|max:500', 'difficulty' => 'required|in:Easy,Medium,Hard,Legendary', 'max_hp' => 'required|integer|between:25,100000', 'deadline' => 'required|date_format:Y-m-d', 'art' => 'required|in:Ember,Frost,Void']);

        return response()->json(['data' => $r->user()->bosses()->create($data + ['hp' => $data['max_hp']])], 201);
    }
}
