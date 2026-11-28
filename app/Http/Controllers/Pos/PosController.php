<?php

namespace App\Http\Controllers\Pos;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PosController extends Controller
{
    /**
     * Display the POS Cashier Terminal homepage.
     */
    public function index(Request $request): Response
    {
        $categories = [
            'All',
            'Coffee & Tea',
            'Bakery & Pastries',
            'Main Meals',
            'Beverages',
            'Snacks',
        ];

        $products = [
            [
                'id' => 1,
                'name' => 'Caramel Macchiato',
                'sku' => '1001',
                'category' => 'Coffee & Tea',
                'price' => 5.50,
                'stock' => 180,
                'badge' => 'Hot / Iced',
                'color' => 'amber',
                'icon' => 'coffee',
            ],
            [
                'id' => 2,
                'name' => 'Cold Brew Nitro 16oz',
                'sku' => '1002',
                'category' => 'Coffee & Tea',
                'price' => 6.00,
                'stock' => 42,
                'badge' => 'Best Seller',
                'color' => 'stone',
                'icon' => 'coffee',
            ],
            [
                'id' => 3,
                'name' => 'Matcha Green Tea Latte',
                'sku' => '1003',
                'category' => 'Coffee & Tea',
                'price' => 5.75,
                'stock' => 55,
                'badge' => 'Popular',
                'color' => 'emerald',
                'icon' => 'coffee',
            ],
            [
                'id' => 4,
                'name' => 'Vanilla Flat White',
                'sku' => '1004',
                'category' => 'Coffee & Tea',
                'price' => 4.95,
                'stock' => 90,
                'badge' => null,
                'color' => 'amber',
                'icon' => 'coffee',
            ],
            [
                'id' => 5,
                'name' => 'Artisan Butter Croissant',
                'sku' => '2001',
                'category' => 'Bakery & Pastries',
                'price' => 4.50,
                'stock' => 14,
                'badge' => 'Fresh Daily',
                'color' => 'orange',
                'icon' => 'cake',
            ],
            [
                'id' => 6,
                'name' => 'Chocolate Almond Danish',
                'sku' => '2002',
                'category' => 'Bakery & Pastries',
                'price' => 4.85,
                'stock' => 19,
                'badge' => null,
                'color' => 'orange',
                'icon' => 'cake',
            ],
            [
                'id' => 7,
                'name' => 'Wild Blueberry Muffin',
                'sku' => '2003',
                'category' => 'Bakery & Pastries',
                'price' => 3.95,
                'stock' => 24,
                'badge' => null,
                'color' => 'indigo',
                'icon' => 'cake',
            ],
            [
                'id' => 8,
                'name' => 'Turkey Avocado Panini',
                'sku' => '3001',
                'category' => 'Main Meals',
                'price' => 11.00,
                'stock' => 8,
                'badge' => 'Warm Deli',
                'color' => 'rose',
                'icon' => 'utensils',
            ],
            [
                'id' => 9,
                'name' => 'Caprese Grilled Sandwich',
                'sku' => '3002',
                'category' => 'Main Meals',
                'price' => 9.75,
                'stock' => 12,
                'badge' => 'Vegetarian',
                'color' => 'emerald',
                'icon' => 'utensils',
            ],
            [
                'id' => 10,
                'name' => 'Caesar Chicken Wrap',
                'sku' => '3003',
                'category' => 'Main Meals',
                'price' => 10.50,
                'stock' => 15,
                'badge' => null,
                'color' => 'yellow',
                'icon' => 'utensils',
            ],
            [
                'id' => 11,
                'name' => 'Sparkling Lemonade 500ml',
                'sku' => '4001',
                'category' => 'Beverages',
                'price' => 4.50,
                'stock' => 3,
                'badge' => 'Low Stock',
                'color' => 'yellow',
                'icon' => 'glass',
            ],
            [
                'id' => 12,
                'name' => 'Peach Iced Tea',
                'sku' => '4002',
                'category' => 'Beverages',
                'price' => 4.25,
                'stock' => 36,
                'badge' => null,
                'color' => 'orange',
                'icon' => 'glass',
            ],
            [
                'id' => 13,
                'name' => 'Organic Sea Salt Chips',
                'sku' => '5001',
                'category' => 'Snacks',
                'price' => 2.50,
                'stock' => 64,
                'badge' => null,
                'color' => 'cyan',
                'icon' => 'tag',
            ],
            [
                'id' => 14,
                'name' => 'Dark Chocolate Cookie',
                'sku' => '5002',
                'category' => 'Snacks',
                'price' => 3.25,
                'stock' => 28,
                'badge' => null,
                'color' => 'stone',
                'icon' => 'tag',
            ],
        ];

        return Inertia::render('Pos/Terminal', [
            'cashier' => $request->user(),
            'terminal' => [
                'name' => 'Terminal 01',
                'register_no' => 'REG-01',
                'location' => 'Main Counter',
                'shift_id' => 'SHF-9024',
                'shift_started_at' => now()->startOfDay()->addHours(8)->format('h:i A'),
            ],
            'categories' => $categories,
            'products' => $products,
        ]);
    }
}
