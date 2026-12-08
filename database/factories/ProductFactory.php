<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'category_id' => Category::factory(),
            'name' => fake()->words(3, true),
            'sku' => (string) fake()->unique()->numberBetween(1000, 9999),
            'price_cents' => fake()->numberBetween(150, 1500),
            'stock' => fake()->numberBetween(0, 100),
            'badge' => null,
            'color' => fake()->randomElement(['amber', 'stone', 'emerald', 'orange', 'rose', 'yellow', 'cyan', 'indigo']),
            'icon' => fake()->randomElement(['coffee', 'cake', 'utensils', 'glass', 'tag']),
            'is_active' => true,
        ];
    }
}
