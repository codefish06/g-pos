<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $products = [
            ['name' => 'Caramel Macchiato', 'sku' => '1001', 'category' => 'Coffee & Tea', 'price_cents' => 550, 'stock' => 180, 'badge' => 'Hot / Iced', 'color' => 'amber', 'icon' => 'coffee'],
            ['name' => 'Cold Brew Nitro 16oz', 'sku' => '1002', 'category' => 'Coffee & Tea', 'price_cents' => 600, 'stock' => 42, 'badge' => 'Best Seller', 'color' => 'stone', 'icon' => 'coffee'],
            ['name' => 'Matcha Green Tea Latte', 'sku' => '1003', 'category' => 'Coffee & Tea', 'price_cents' => 575, 'stock' => 55, 'badge' => 'Popular', 'color' => 'emerald', 'icon' => 'coffee'],
            ['name' => 'Vanilla Flat White', 'sku' => '1004', 'category' => 'Coffee & Tea', 'price_cents' => 495, 'stock' => 90, 'badge' => null, 'color' => 'amber', 'icon' => 'coffee'],
            ['name' => 'Artisan Butter Croissant', 'sku' => '2001', 'category' => 'Bakery & Pastries', 'price_cents' => 450, 'stock' => 14, 'badge' => 'Fresh Daily', 'color' => 'orange', 'icon' => 'cake'],
            ['name' => 'Chocolate Almond Danish', 'sku' => '2002', 'category' => 'Bakery & Pastries', 'price_cents' => 485, 'stock' => 19, 'badge' => null, 'color' => 'orange', 'icon' => 'cake'],
            ['name' => 'Wild Blueberry Muffin', 'sku' => '2003', 'category' => 'Bakery & Pastries', 'price_cents' => 395, 'stock' => 24, 'badge' => null, 'color' => 'indigo', 'icon' => 'cake'],
            ['name' => 'Turkey Avocado Panini', 'sku' => '3001', 'category' => 'Main Meals', 'price_cents' => 1100, 'stock' => 8, 'badge' => 'Warm Deli', 'color' => 'rose', 'icon' => 'utensils'],
            ['name' => 'Caprese Grilled Sandwich', 'sku' => '3002', 'category' => 'Main Meals', 'price_cents' => 975, 'stock' => 12, 'badge' => 'Vegetarian', 'color' => 'emerald', 'icon' => 'utensils'],
            ['name' => 'Caesar Chicken Wrap', 'sku' => '3003', 'category' => 'Main Meals', 'price_cents' => 1050, 'stock' => 15, 'badge' => null, 'color' => 'yellow', 'icon' => 'utensils'],
            ['name' => 'Sparkling Lemonade 500ml', 'sku' => '4001', 'category' => 'Beverages', 'price_cents' => 450, 'stock' => 3, 'badge' => 'Low Stock', 'color' => 'yellow', 'icon' => 'glass'],
            ['name' => 'Peach Iced Tea', 'sku' => '4002', 'category' => 'Beverages', 'price_cents' => 425, 'stock' => 36, 'badge' => null, 'color' => 'orange', 'icon' => 'glass'],
            ['name' => 'Organic Sea Salt Chips', 'sku' => '5001', 'category' => 'Snacks', 'price_cents' => 250, 'stock' => 64, 'badge' => null, 'color' => 'cyan', 'icon' => 'tag'],
            ['name' => 'Dark Chocolate Cookie', 'sku' => '5002', 'category' => 'Snacks', 'price_cents' => 325, 'stock' => 28, 'badge' => null, 'color' => 'stone', 'icon' => 'tag'],
        ];

        foreach ($products as $product) {
            $category = Category::query()->where('slug', Str::slug($product['category']))->first();

            if (! $category) {
                continue;
            }

            Product::query()->updateOrCreate(
                ['sku' => $product['sku']],
                [
                    'category_id' => $category->id,
                    'name' => $product['name'],
                    'price_cents' => $product['price_cents'],
                    'stock' => $product['stock'],
                    'badge' => $product['badge'],
                    'color' => $product['color'],
                    'icon' => $product['icon'],
                    'is_active' => true,
                ],
            );
        }
    }
}
