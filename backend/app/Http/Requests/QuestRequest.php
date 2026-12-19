<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class QuestRequest extends FormRequest
{
    public function rules(): array
    {
        return ['name' => 'required|string|max:100', 'category_id' => 'required|integer|exists:categories,id', 'difficulty' => 'required|in:Easy,Medium,Hard,Legendary', 'frequency' => 'required|in:Daily,Weekly,Once', 'priority' => 'required|in:Normal,High', 'deadline' => 'nullable|date_format:Y-m-d', 'boss_id' => 'nullable|integer'];
    }
}
