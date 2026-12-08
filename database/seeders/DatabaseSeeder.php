<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Default Administrator
        User::firstOrCreate(
            ['email' => 'admin@gpos.test'],
            [
                'name' => 'Store Admin',
                'password' => Hash::make('password'),
                'role' => UserRole::Admin,
                'pin_code' => Hash::make('9999'),
                'is_active' => true,
            ]
        );

        // Default Store Manager
        User::firstOrCreate(
            ['email' => 'manager@gpos.test'],
            [
                'name' => 'Marcus Vance (Manager)',
                'password' => Hash::make('password'),
                'role' => UserRole::Manager,
                'pin_code' => Hash::make('5555'),
                'is_active' => true,
            ]
        );

        // Cashiers
        User::firstOrCreate(
            ['email' => 'sarah@gpos.test'],
            [
                'name' => 'Sarah Jenkins',
                'password' => Hash::make('password'),
                'role' => UserRole::Cashier,
                'pin_code' => Hash::make('1234'),
                'is_active' => true,
            ]
        );

        User::firstOrCreate(
            ['email' => 'alex@gpos.test'],
            [
                'name' => 'Alex Rivera',
                'password' => Hash::make('password'),
                'role' => UserRole::Cashier,
                'pin_code' => Hash::make('5678'),
                'is_active' => true,
            ]
        );

        $this->call([
            CategorySeeder::class,
            ProductSeeder::class,
        ]);
    }
}
