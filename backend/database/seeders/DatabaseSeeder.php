<?php

namespace Database\Seeders;

use App\Models\Achievement;
use App\Models\Category;
use App\Models\ShopItem;
use App\Models\Skill;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['Study' => 'Intelligence', 'Fitness' => 'Strength', 'Health' => 'Vitality', 'Productivity' => 'Discipline', 'Creativity' => 'Creativity', 'Personal' => 'Discipline'] as $name => $branch) {
            Category::updateOrCreate(compact('name'), compact('branch'));
        }
        foreach (['Intelligence' => ['Focus', 'Deep Recall', 'Sage'], 'Strength' => ['Endurance', 'Momentum', 'Iron Will'], 'Discipline' => ['Routine', 'Consistency', 'Resolve'], 'Creativity' => ['Spark', 'Vision', 'Inventor'], 'Vitality' => ['Balance', 'Recovery', 'Renewal']] as $branch => $nodes) {
            $cats = Category::whereBranch($branch)->pluck('name')->join(' or ');
            foreach ($nodes as $i => $name) {
                Skill::updateOrCreate(compact('name'), ['tier' => $i + 1, 'branch' => $branch, 'description' => 'Complete '.([1, 3, 8][$i]).' '.$cats.' quests to master '.$name.'.']);
            }
        }
        foreach ([['First Quest', 'Complete a quest', 'Common'], ['Boss Slayer', 'Defeat a boss', 'Legendary'], ['Seven-Day Streak', 'Stay active for 7 days', 'Rare'], ['Level 10', 'Reach level 10', 'Epic'], ['Study Master', 'Finish 10 Study quests', 'Epic'], ['Fitness Champion', 'Finish 10 Fitness quests', 'Rare']] as [$name,$description,$rarity]) {
            Achievement::updateOrCreate(compact('name'), compact('description', 'rarity'));
        }
        foreach ([['Star Crown', 'Accessory', 150], ['Nightblade', 'Title', 200], ['Aurora', 'Theme', 300], ['Dragonheart', 'Title', 350], ['Royal Crest', 'Accessory', 500]] as [$name,$type,$price]) {
            ShopItem::updateOrCreate(['name' => $name, 'user_id' => null], compact('type', 'price'));
        }
        $this->call(DemoSeeder::class);
    }
}
