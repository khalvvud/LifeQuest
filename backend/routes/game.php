<?php

use App\Http\Controllers\GameController;
use App\Http\Controllers\StoreController;
use App\Http\Middleware\Player;
use App\Services\SkillService;
use Illuminate\Support\Facades\Route;

Route::middleware(Player::class)->group(function () {
    Route::post('shop', [StoreController::class, 'custom']);
    Route::post('shop/{id}/buy', [StoreController::class, 'buy'])->whereNumber('id');
    Route::post('inventory/{id}/toggle', [StoreController::class, 'toggle'])->whereNumber('id');
    Route::post('reset', [StoreController::class, 'reset']);
    foreach (['shop', 'inventory', 'transactions', 'skills', 'statistics', 'achievements', 'dashboard', 'quests', 'bosses', 'notifications'] as $path) {
        Route::get($path, [GameController::class, 'show']);
    }
    Route::post('quests', [GameController::class, 'save']);
    Route::put('quests/{id}', [GameController::class, 'save'])->whereNumber('id');
    Route::delete('quests/{id}', [GameController::class, 'remove'])->whereNumber('id');
    Route::post('quests/{id}/complete', [GameController::class, 'complete'])->whereNumber('id');
    Route::post('skills/{id}/unlock', function (int $id) {
        SkillService::unlock(request()->user(), $id);

        return response()->noContent();
    })->whereNumber('id');
    Route::post('bosses', [GameController::class, 'boss']);
});
