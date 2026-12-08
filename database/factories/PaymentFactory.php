<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $amount = fake()->numberBetween(500, 10000);

        return [
            'order_id' => Order::factory(),
            'method' => 'cash',
            'amount_cents' => $amount,
            'tendered_cents' => $amount,
            'change_cents' => 0,
            'reference' => null,
            'status' => 'completed',
        ];
    }
}
