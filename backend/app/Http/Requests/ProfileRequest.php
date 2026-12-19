<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'username' => ['required', 'alpha_dash', 'min:3', 'max:22', Rule::unique('user_profiles')->ignore($this->user()->profile)],
            'class' => 'required|in:Warrior,Mage,Assassin,Scholar', 'avatar' => 'required|integer|between:0,3', 'goals' => 'required|array|max:6', 'goals.*' => 'distinct|exists:categories,name',
            'language' => 'sometimes|in:en,fr', 'theme' => 'sometimes|in:Midnight,Ocean', 'alerts' => 'sometimes|boolean'];
    }
}
