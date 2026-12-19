<?php

namespace Tests\Unit;

use App\Models\UserProfile;
use App\Services\ExperienceService;
use App\Services\StreakService;
use Tests\TestCase;

class ProgressionTest extends TestCase
{
    public function test_multiple_levels_keep_remainder()
    {
        $p = new UserProfile(['level' => 1, 'xp' => 100, 'points' => 0]);
        ExperienceService::earn($p, 450);
        $this->assertSame(3, $p->level);
        $this->assertSame(200, $p->xp);
        $this->assertSame(2, $p->points);
    }

    public function test_streak_expires_but_record_survives()
    {
        $p = new UserProfile(['streak' => 8, 'longest' => 8, 'last_day' => today()->subDays(2)->toDateString()]);
        $this->assertEquals(0, StreakService::current($p));
        StreakService::tick($p);
        StreakService::tick($p);
        $this->assertEquals(1, $p->streak);
        $this->assertEquals(8, $p->longest);
    }
}
