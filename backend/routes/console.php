<?php

use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

Artisan::command('lifequest:demo-reset', function () {
    if (! app()->isLocal() && ! config('game.demo')) {
        $this->error('Demo disabled.');

        return 1;
    }
    if (! $this->confirm('Replace the demo account and all its progress?')) {
        return 1;
    }
    DB::transaction(function () {
        User::whereEmail('demo@lifequest.test')->delete();
        app(DemoSeeder::class)->run();
    });
    $this->info('ShadowKnight restored. Sign in again.');
})->purpose('Restore only the LifeQuest demo account');
