<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => ['service' => 'LifeQuest']);
Route::prefix('api')->group(function () {
    Route::get('session', [AuthController::class, 'session']);
    foreach (['register', 'login'] as $path) {
        Route::post($path, [AuthController::class, 'login'])->middleware('throttle:10,1');
    }
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::put('profile', [AuthController::class, 'profile']);
        Route::get('profile', fn () => ['data' => request()->user()->profile]);
        require __DIR__.'/game.php';
    });
});
