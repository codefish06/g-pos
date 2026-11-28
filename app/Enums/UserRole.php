<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Manager = 'manager';
    case Cashier = 'cashier';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::Manager => 'Manager',
            self::Cashier => 'Cashier',
        };
    }

    public function isAdmin(): bool
    {
        return $this === self::Admin;
    }

    public function isCashier(): bool
    {
        return $this === self::Cashier;
    }

    public function isManager(): bool
    {
        return $this === self::Manager;
    }
}
