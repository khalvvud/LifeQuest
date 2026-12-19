<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class Player
{
    public function handle(Request $r, \Closure $next)
    {
        abort_if($r->user()->email === 'demo@lifequest.test' && ! app()->isLocal() && ! config('game.demo'), 403);
        if ($r->isMethod('get')) {
            abort_unless($r->user()->profile, 403, 'Create a character first.');

            return $next($r);
        }

        return DB::transaction(function () use ($r, $next) {
            $p = $r->user()->profile()->lockForUpdate()->firstOrFail();
            $r->user()->setRelation('profile', $p);
            $response = $next($r);
            if (isset($response->exception)) {
                throw $response->exception;
            }

            return $response;
        }, 3);
    }
}
