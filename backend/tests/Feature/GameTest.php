<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GameTest extends TestCase
{
    use RefreshDatabase;

    protected User $u;

    protected function setUp(): void
    {
        parent::setUp();
        config(['game.demo' => true]);
        $this->seed();
        $this->u = User::firstOrFail();
        $this->actingAs($this->u);
    }

    public function test_victory()
    {
        $this->getJson('/api/dashboard')->assertOk()->assertJsonCount(6, 'data.quests');
        $this->postJson('/api/quests/1/complete')->assertOk()->assertJsonPath('data.level', 13)->assertJsonPath('data.damage', 100);
        $this->postJson('/api/quests/1/complete')->assertStatus(409);
        $this->postJson('/api/quests/2/complete')->assertOk()->assertJsonPath('data.victory', true);
        $this->assertEquals(625, $this->u->profile()->first()->gold);
        $this->travel(1)->days();
        $this->postJson('/api/quests/2/complete')->assertJsonPath('data.xp', 50);
    }

    public function test_skills()
    {
        $this->postJson('/api/skills/3/unlock')->assertStatus(422);
        $this->postJson('/api/skills/2/unlock')->assertNoContent();
        $this->postJson('/api/skills/2/unlock')->assertStatus(409);
        $this->getJson('/api/statistics')->assertJsonPath('data.xp', 5050);
        $this->getJson('/api/achievements')->assertJsonCount(6, 'data');
    }

    public function test_store()
    {
        $this->postJson('/api/shop/5/buy')->assertStatus(422);
        $this->postJson('/api/shop/1/buy')->assertOk();
        $this->postJson('/api/shop/1/buy')->assertStatus(409);
        $this->postJson('/api/inventory/1/toggle')->assertJsonPath('data.equipped', 1);
        $this->postJson('/api/inventory/1/toggle')->assertJsonPath('data.equipped', 0);
        $this->getJson('/api/dashboard')->assertJsonPath('data.profile.gold', 300);
        $this->postJson('/api/reset')->assertStatus(422);
        $this->postJson('/api/reset', ['confirmation' => 'RESET'])->assertNoContent();
        $this->getJson('/api/dashboard')->assertJsonCount(0, 'data.quests')->assertJsonPath('data.profile.level', 1);
    }

    public function test_crud()
    {
        $d = ['name' => 'Stretch', 'category_id' => 2, 'frequency' => 'Weekly', 'priority' => 'High', 'difficulty' => 'Medium'];
        $id = $this->postJson('/api/quests', $d)->assertCreated()->json('data.id');
        $d['name'] = 'Rest';
        $this->putJson("/api/quests/$id", $d)->assertOk();
        $this->postJson("/api/quests/$id/complete")->assertOk();
        $d['frequency'] = 'Once';
        $this->putJson("/api/quests/$id", $d)->assertStatus(422);
        $this->deleteJson("/api/quests/$id")->assertNoContent();
        $this->getJson('/api/dashboard')->assertJsonPath('data.statistics.completed', 23);
    }

    public function test_ownership()
    {
        $other = User::factory()->create();
        $other->profile()->create(['username' => 'Other', 'goals' => [], 'class' => 'Warrior']);
        $this->actingAs($other)->postJson('/api/quests/1/complete')->assertForbidden();
        $this->deleteJson('/api/quests/1')->assertForbidden();
    }

    public function test_demo_disabled()
    {
        config(['game.demo' => false]);
        $this->u->delete();
        $this->seed();
        $this->assertDatabaseCount('users', 0);
    }
}
