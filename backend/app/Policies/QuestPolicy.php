<?php

namespace App\Policies;

use App\Models\Quest;
use App\Models\User;

class QuestPolicy
{
    public function manage(User $user, Quest $quest): bool
    {
        return $user->id === $quest->user_id;
    }
}
