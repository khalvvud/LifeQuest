<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PersonalRewardTest extends TestCase
{
    use RefreshDatabase;

    public function test_private_reward()
    {
        $this->seed();
        $a = User::factory()->create();
        $b = User::factory()->create();
        foreach ([$a, $b] as $user) {
            $user->profile()->create(['username' => 'Hero'.$user->id, 'class' => 'Scholar', 'goals' => ['Study'], 'gold' => 50]);
        }
        $id = $this->actingAs($a)->postJson('/api/shop', ['name' => 'Coffee', 'price' => 10])->assertCreated()->json('data.id');
        $this->actingAs($b)->postJson("/api/shop/$id/buy")->assertNotFound();
        $slot = $this->actingAs($a)->postJson("/api/shop/$id/buy")->assertOk()->json('data.id');
        $this->postJson("/api/inventory/$slot/toggle")->assertOk()->assertJsonPath('data.used', 1);
        $this->postJson("/api/inventory/$slot/toggle")->assertStatus(409);
        $this->postJson("/api/shop/$id/buy")->assertOk();
        $this->assertEquals(30, $a->profile()->first()->gold);
    }
}
