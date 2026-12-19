<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProfileRequest;
use App\Models\Category;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function session(Request $r)
    {
        if ($r->user()?->email === 'demo@lifequest.test' && ! app()->isLocal() && ! config('game.demo')) {
            Auth::guard('web')->logout();
            $r->session()->invalidate();
            $r->session()->regenerateToken();
        }

        return ['data' => ['user' => $r->user()?->load('profile'), 'demo' => app()->isLocal() || config('game.demo'), 'categories' => Category::all()]];
    }

    public function login(Request $r)
    {
        $signup = $r->is('api/register');
        $credentials = $r->validate(['email' => 'required|string|email|max:190'.($signup ? '|unique:users' : ''), 'password' => 'required|string|min:8|max:128']);
        if (strtolower($credentials['email']) === 'demo@lifequest.test') {
            abort_unless(! $signup && (app()->isLocal() || config('game.demo')), 403, 'Demo unavailable.');
        }
        if ($signup) {
            Auth::guard('web')->login(User::create($credentials + ['name' => 'Adventurer']));
        } else {
            abort_unless(Auth::guard('web')->attempt($credentials), 422, 'Incorrect email or password.');
        }
        $r->session()->regenerate();

        return response()->json($this->session($r), $signup ? 201 : 200);
    }

    public function logout(Request $r)
    {
        Auth::guard('web')->logout();
        $r->session()->invalidate();
        $r->session()->regenerateToken();

        return response()->noContent();
    }

    public function profile(ProfileRequest $r)
    {
        $r->user()->profile()->updateOrCreate([], $r->validated());

        return ['data' => $r->user()->fresh()->profile];
    }
}
