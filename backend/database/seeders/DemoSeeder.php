<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Skill;
use App\Models\Transaction;
use App\Models\User;
use App\Services\AchievementService;
use App\Services\SkillService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->isLocal() && ! config('game.demo')) {
            return;
        }
        $email = 'demo@lifequest.test';
        if (User::whereEmail($email)->exists()) {
            return;
        }
        DB::transaction(function () use ($email) {
            $u = User::create(['email' => $email, 'name' => 'ShadowKnight', 'password' => 'DemoQuest2026!']);
            $p = $u->profile()->create(['username' => 'ShadowKnight', 'class' => 'Assassin', 'goals' => ['Study', 'Fitness'], 'level' => 12, 'xp' => 650, 'points' => 11, 'gold' => 450, 'streak' => 7, 'longest' => 7, 'last_day' => today()->toDateString()]);
            $boss = $u->bosses()->create(['name' => 'Exam Dragon', 'description' => 'Master your revision plan before the final exam.', 'max_hp' => 1000, 'hp' => 150, 'difficulty' => 'Hard', 'art' => 'Ember', 'deadline' => today()->addDays(3)]);
            $cats = Category::pluck('id', 'name');
            foreach ([['Review algorithms', 'Study', 'Hard'], ['Solve 5 practice problems', 'Study', 'Medium'], ['Morning workout', 'Fitness', 'Medium'], ['Drink 2L of water', 'Health', 'Easy'], ['Plan tomorrow', 'Productivity', 'Easy'], ['Sketch a character', 'Creativity', 'Medium']] as $i => [$name,$cat,$difficulty]) {
                $q = $u->quests()->create(compact('name', 'difficulty') + ['category_id' => $cats[$cat], 'priority' => $i === 0 ? 'High' : 'Normal', 'frequency' => 'Daily']);
                if ($i < 2) {
                    $q->bosses()->attach($boss);
                }
                if ($i === 3 || $i === 4) {
                    $q->completions()->create(['user_id' => $u->id, 'period' => today()->toDateString(), 'category_id' => $q->category_id, 'xp' => 25, 'gold' => 10, 'damage' => 0]);
                }
            }
            foreach ([1, 1, 1, 2, 3, 3, 4, 4, 4, 5, 5, 6, 8, 8, 10, 12, 13, 14, 16, 18] as $i => $days) {
                $cat = $cats[['Study', 'Fitness', 'Productivity', 'Health', 'Creativity'][$i % 5]];
                $q = $u->quests()->create(['name' => 'Training session '.(20 - $i), 'difficulty' => 'Legendary', 'priority' => 'Normal', 'frequency' => 'Once', 'category_id' => $cat]);
                $damage = $i < 3 ? 250 : ($i === 3 ? 100 : 0);
                $q->completions()->create(['user_id' => $u->id, 'period' => 'once', 'category_id' => $cat, 'xp' => 250, 'gold' => 100, 'created_at' => today()->subDays($days), 'damage' => $damage, 'boss_id' => $damage ? $boss->id : null]);
                $q->delete();
            }
            $u->setRelation('profile', $p->fresh());
            foreach (Skill::whereTier(1)->take(3)->get() as $s) {
                SkillService::unlock($u, $s->id);
            }
            AchievementService::evaluate($p);
            Transaction::create(['user_id' => $u->id, 'label' => 'Opening balance', 'amount' => 450]);
        });
    }
}
