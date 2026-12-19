<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_account()
    {
        $this->seed();
        $this->getJson('/api/profile')->assertUnauthorized();
        $c = ['email' => 'new@test.org', 'password' => 'abcdefgh'];
        $this->postJson('/api/register', $c)->assertCreated();
        $this->putJson('/api/profile', ['username' => 'Aster', 'avatar' => 0, 'class' => 'Mage', 'goals' => ['Study']])->assertOk()->assertJsonPath('data.level', 1);
        $this->postJson('/api/logout')->assertNoContent();
        $this->postJson('/api/login', $c)->assertOk()->assertJsonPath('data.user.profile.username', 'Aster');
    }
}
