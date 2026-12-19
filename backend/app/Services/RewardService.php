<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\Transaction;
use App\Models\UserProfile;

class RewardService
{
    public static function credit(UserProfile $p, string $label, int $amount, int $xp = 0): void
    {
        abort_if($p->gold + $amount < 0, 422, 'Not enough gold.');
        $p->gold += $amount;
        ExperienceService::earn($p, $xp);
        $p->save();
        Transaction::create(['user_id' => $p->user_id, 'label' => $label, 'amount' => $amount]);
        self::notify($p, $label.' · '.($xp ? "+$xp XP · " : '').($amount > 0 ? '+' : '').$amount.' gold');
    }

    public static function notify(UserProfile $p, string $message)
    {
        if ($p->alerts) {
            Notification::create(['user_id' => $p->user_id, 'message' => $message]);
        }
    }
}
