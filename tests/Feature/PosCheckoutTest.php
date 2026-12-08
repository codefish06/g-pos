<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class PosCheckoutTest extends TestCase
{
    use RefreshDatabase;

    public function test_pos_terminal_displays_products_from_database(): void
    {
        $cashier = User::factory()->cashier()->create();
        $category = Category::factory()->create(['name' => 'Coffee & Tea', 'slug' => 'coffee-tea']);
        Product::factory()->create([
            'category_id' => $category->id,
            'name' => 'Latte',
            'sku' => '1001',
            'price_cents' => 450,
            'stock' => 10,
            'is_active' => true,
        ]);

        $response = $this->actingAs($cashier)->get('/pos');

        $response->assertOk();
        $response->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Pos/Terminal')
            ->has('products', 1)
            ->where('products.0.name', 'Latte')
            ->where('products.0.price', 4.5)
            ->where('categories.0', 'All')
        );
    }

    public function test_cashier_can_complete_a_cash_sale_and_stock_is_decremented(): void
    {
        $cashier = User::factory()->cashier()->create();
        $category = Category::factory()->create();
        $product = Product::factory()->create([
            'category_id' => $category->id,
            'price_cents' => 500,
            'stock' => 10,
            'is_active' => true,
        ]);

        $response = $this->actingAs($cashier)->post('/pos/checkout', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
            ],
            'discount_percent' => 10,
            'payment_method' => 'cash',
            'cash_tendered_cents' => 2000,
            'terminal_name' => 'Terminal 01',
        ]);

        $response->assertRedirect(route('pos.terminal'));
        $response->assertSessionHas('sale.receipt_number');

        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('order_items', 1);
        $this->assertDatabaseCount('payments', 1);

        $order = Order::query()->firstOrFail();
        $this->assertSame($cashier->id, $order->user_id);
        $this->assertSame(1000, $order->subtotal_cents);
        $this->assertSame(10, $order->discount_percent);
        $this->assertSame(100, $order->discount_cents);
        $this->assertSame(74, $order->tax_cents); // (1000-100)*8.25%
        $this->assertSame(974, $order->total_cents);
        $this->assertSame('completed', $order->status);

        $this->assertDatabaseHas('order_items', [
            'order_id' => $order->id,
            'product_id' => $product->id,
            'quantity' => 2,
            'unit_price_cents' => 500,
            'line_total_cents' => 1000,
        ]);

        $this->assertDatabaseHas('payments', [
            'order_id' => $order->id,
            'method' => 'cash',
            'amount_cents' => 974,
            'tendered_cents' => 2000,
            'change_cents' => 1026,
            'status' => 'completed',
        ]);

        $this->assertSame(8, $product->fresh()->stock);
    }

    public function test_checkout_rejects_insufficient_stock_and_does_not_create_order(): void
    {
        $cashier = User::factory()->cashier()->create();
        $category = Category::factory()->create();
        $product = Product::factory()->create([
            'category_id' => $category->id,
            'price_cents' => 500,
            'stock' => 1,
            'is_active' => true,
        ]);

        $response = $this->from('/pos')->actingAs($cashier)->post('/pos/checkout', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 2],
            ],
            'payment_method' => 'cash',
            'cash_tendered_cents' => 2000,
        ]);

        $response->assertRedirect('/pos');
        $response->assertSessionHasErrors('items');
        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('payments', 0);
        $this->assertSame(1, $product->fresh()->stock);
    }

    public function test_checkout_rejects_cash_tendered_below_total(): void
    {
        $cashier = User::factory()->cashier()->create();
        $category = Category::factory()->create();
        $product = Product::factory()->create([
            'category_id' => $category->id,
            'price_cents' => 1000,
            'stock' => 10,
            'is_active' => true,
        ]);

        $response = $this->from('/pos')->actingAs($cashier)->post('/pos/checkout', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'payment_method' => 'cash',
            'cash_tendered_cents' => 500,
        ]);

        $response->assertRedirect('/pos');
        $response->assertSessionHasErrors('cash_tendered_cents');
        $this->assertDatabaseCount('orders', 0);
        $this->assertSame(10, $product->fresh()->stock);
    }

    public function test_dashboard_uses_real_order_metrics(): void
    {
        $admin = User::factory()->admin()->create();
        $cashier = User::factory()->cashier()->create(['name' => 'Sarah Jenkins']);
        $category = Category::factory()->create(['name' => 'Coffee & Tea', 'slug' => 'coffee-tea']);
        $product = Product::factory()->create([
            'category_id' => $category->id,
            'name' => 'Latte',
            'sku' => '1001',
            'price_cents' => 500,
            'stock' => 5,
            'is_active' => true,
        ]);

        $order = Order::factory()->create([
            'user_id' => $cashier->id,
            'receipt_number' => 'REC-20261208-0001',
            'status' => 'completed',
            'subtotal_cents' => 1000,
            'discount_percent' => 0,
            'discount_cents' => 0,
            'tax_cents' => 83,
            'total_cents' => 1083,
            'completed_at' => now(),
        ]);

        $order->items()->create([
            'product_id' => $product->id,
            'product_name' => $product->name,
            'sku' => $product->sku,
            'unit_price_cents' => 500,
            'quantity' => 2,
            'line_total_cents' => 1000,
        ]);

        $order->payment()->create([
            'method' => 'cash',
            'amount_cents' => 1083,
            'tendered_cents' => 1100,
            'change_cents' => 17,
            'status' => 'completed',
        ]);

        $response = $this->actingAs($admin)->get('/admin/dashboard');

        $response->assertOk();
        $response->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Admin/Dashboard')
            ->where('metrics.today_sales', 10.83)
            ->where('metrics.orders_count', 1)
            ->where('recentOrders.0.receipt_no', 'REC-20261208-0001')
            ->where('recentOrders.0.payment_method', 'Cash')
            ->where('topSellingProducts.0.name', 'Latte')
            ->where('topSellingProducts.0.sold_units', 2)
        );
    }
}
