<?php

namespace App\Http\Controllers\Pos;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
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
        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->pluck('name')
            ->prepend('All')
            ->values();

        $products = Product::query()
            ->with('category:id,name')
            ->where('is_active', true)
            ->whereHas('category', fn ($query) => $query->where('is_active', true))
            ->orderBy('name')
            ->get()
            ->map(fn (Product $product) => [
                'id' => $product->id,
                'name' => $product->name,
                'sku' => $product->sku,
                'category' => $product->category?->name,
                'price' => $product->price_cents / 100,
                'price_cents' => $product->price_cents,
                'stock' => $product->stock,
                'badge' => $product->badge,
                'color' => $product->color,
                'icon' => $product->icon,
            ])
            ->values();

        return Inertia::render('Pos/Terminal', [
            'cashier' => $request->user(),
            'terminal' => [
                'name' => 'Terminal 01',
                'register_no' => 'REG-01',
                'location' => 'Main Counter',
                'shift_id' => 'SHF-'.now()->format('Ymd'),
                'shift_started_at' => now()->startOfDay()->addHours(8)->format('h:i A'),
            ],
            'categories' => $categories,
            'products' => $products,
            'taxRate' => 8.25,
        ]);
    }
}
