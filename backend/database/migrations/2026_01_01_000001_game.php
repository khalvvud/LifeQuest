<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_profiles', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('username')->unique();
            $t->string('class');
            $t->unsignedInteger('avatar')->default(0);
            $t->json('goals');
            $t->unsignedInteger('level')->default('1');
            $t->unsignedInteger('xp')->default(0);
            $t->unsignedInteger('gold')->default(0);
            $t->unsignedInteger('points')->default(0);
            $t->unsignedInteger('streak')->default(0);
            $t->unsignedInteger('longest')->default(0);
            $t->date('last_day')->nullable();
            $t->string('theme')->default('Midnight');
            $t->string('language')->default('en');
            $t->unsignedInteger('alerts')->default('1');
            $t->unique(['user_id']);
            $t->index(['user_id', 'created_at']);
        });
        Schema::create('categories', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->string('name')->unique();
            $t->string('branch');
        });
        Schema::create('bosses', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->text('description');
            $t->unsignedInteger('hp')->default(0);
            $t->unsignedInteger('max_hp')->default(0);
            $t->string('difficulty');
            $t->date('deadline');
            $t->string('art');
            $t->index(['user_id', 'created_at']);
        });
        Schema::create('quests', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('category_id')->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->string('difficulty');
            $t->string('frequency');
            $t->date('deadline')->nullable();
            $t->string('priority');
            $t->softDeletes();
            $t->index(['user_id', 'created_at']);
        });
        Schema::create('boss_quest', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('boss_id')->constrained()->cascadeOnDelete();
            $t->foreignId('quest_id')->constrained()->cascadeOnDelete();
            $t->unique(['quest_id']);
        });
        Schema::create('quest_completions', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('quest_id')->constrained()->cascadeOnDelete();
            $t->foreignId('category_id')->constrained()->cascadeOnDelete();
            $t->foreignId('boss_id')->nullable()->constrained()->cascadeOnDelete();
            $t->string('period');
            $t->unsignedInteger('damage')->default(0);
            $t->unsignedInteger('xp')->default(0);
            $t->unsignedInteger('gold')->default(0);
            $t->unique(['quest_id', 'period']);
            $t->index(['user_id', 'created_at']);
        });
        Schema::create('skills', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->string('name')->unique();
            $t->string('branch');
            $t->unsignedInteger('tier')->default(0);
            $t->text('description');
        });
        Schema::create('user_skills', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('skill_id')->constrained()->cascadeOnDelete();
            $t->unique(['user_id', 'skill_id']);
            $t->index(['user_id', 'created_at']);
        });
        Schema::create('achievements', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->string('name')->unique();
            $t->text('description');
            $t->string('rarity');
        });
        Schema::create('user_achievements', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('achievement_id')->constrained()->cascadeOnDelete();
            $t->unique(['user_id', 'achievement_id']);
            $t->index(['user_id', 'created_at']);
        });
        Schema::create('shop_items', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('user_id')->nullable()->constrained()->cascadeOnDelete();
            $t->string('name');
            $t->string('type');
            $t->unsignedInteger('price')->default(0);
        });
        Schema::create('inventories', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->foreignId('shop_item_id')->constrained()->cascadeOnDelete();
            $t->unsignedInteger('equipped')->default(0);
            $t->unsignedInteger('used')->default(0);
            $t->unique(['user_id', 'shop_item_id']);
            $t->index(['user_id', 'created_at']);
        });
        Schema::create('transactions', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('label');
            $t->integer('amount');
            $t->index(['user_id', 'created_at']);
        });
        Schema::create('notifications', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('message');
            $t->unsignedInteger('seen')->default(0);
            $t->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('transactions');
        Schema::dropIfExists('inventories');
        Schema::dropIfExists('shop_items');
        Schema::dropIfExists('user_achievements');
        Schema::dropIfExists('achievements');
        Schema::dropIfExists('user_skills');
        Schema::dropIfExists('skills');
        Schema::dropIfExists('quest_completions');
        Schema::dropIfExists('boss_quest');
        Schema::dropIfExists('quests');
        Schema::dropIfExists('bosses');
        Schema::dropIfExists('categories');
        Schema::dropIfExists('user_profiles');
    }
};
