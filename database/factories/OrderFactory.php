<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $subtotal = fake()->numberBetween(500, 10000);
        $discountPercent = fake()->randomElement([0, 0, 0, 10]);
        $discount = (int) round($subtotal * ($discountPercent / 100));
        $tax = (int) round(($subtotal - $discount) * 0.0825);
        $total = $subtotal - $discount + $tax;

        return [
            'receipt_number' => 'REC-'.fake()->unique()->numberBetween(100000, 999999),
            'user_id' => User::factory(),
            'terminal_name' => 'Terminal 01',
            'status' => 'completed',
            'subtotal_cents' => $subtotal,
            'discount_percent' => $discountPercent,
            'discount_cents' => $discount,
            'tax_rate' => 8.25,
            'tax_cents' => $tax,
            'total_cents' => $total,
            'notes' => null,
            'completed_at' => now(),
        ];
    }
}
