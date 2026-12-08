<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Admin & Store Management Dashboard.
     */
    public function index(Request $request): Response
    {
        $today = now()->startOfDay();
        $yesterdayStart = now()->subDay()->startOfDay();
        $yesterdayEnd = now()->subDay()->endOfDay();

        $todaySalesCents = (int) Order::query()
            ->where('status', 'completed')
            ->where('completed_at', '>=', $today)
            ->sum('total_cents');

        $yesterdaySalesCents = (int) Order::query()
            ->where('status', 'completed')
            ->whereBetween('completed_at', [$yesterdayStart, $yesterdayEnd])
            ->sum('total_cents');

        $ordersCount = (int) Order::query()
            ->where('status', 'completed')
            ->where('completed_at', '>=', $today)
            ->count();

        $averageTicketCents = $ordersCount > 0 ? (int) round($todaySalesCents / $ordersCount) : 0;
        $salesGrowthPercent = $yesterdaySalesCents > 0
            ? round((($todaySalesCents - $yesterdaySalesCents) / $yesterdaySalesCents) * 100, 1)
            : ($todaySalesCents > 0 ? 100.0 : 0.0);

        $lowStockThreshold = 10;

        $metrics = [
            'today_sales' => $todaySalesCents / 100,
            'yesterday_sales' => $yesterdaySalesCents / 100,
            'sales_growth_percent' => $salesGrowthPercent,
            'orders_count' => $ordersCount,
            'average_ticket' => $averageTicketCents / 100,
            'active_registers' => 1,
            'total_registers' => 1,
            'low_stock_count' => (int) Product::query()->where('is_active', true)->where('stock', '<=', $lowStockThreshold)->count(),
        ];

        $recentOrders = Order::query()
            ->with(['user:id,name', 'payment:id,order_id,method', 'items:id,order_id,quantity'])
            ->where('status', 'completed')
            ->latest('completed_at')
            ->limit(5)
            ->get()
            ->map(fn (Order $order) => [
                'receipt_no' => $order->receipt_number,
                'time' => $order->completed_at?->format('h:i A') ?? $order->created_at->format('h:i A'),
                'cashier' => $order->user?->name ?? 'Unknown',
                'customer' => 'Walk-in Customer',
                'items_count' => (int) $order->items->sum('quantity'),
                'total' => $order->total_cents / 100,
                'payment_method' => ucfirst($order->payment?->method ?? 'cash'),
                'status' => ucfirst($order->status),
            ])
            ->values();

        $topSellingProducts = OrderItem::query()
            ->select([
                'order_items.product_id',
                'order_items.product_name as name',
                'order_items.sku',
                'products.stock as stock',
                'categories.name as category',
                DB::raw('SUM(order_items.quantity) as sold_units'),
                DB::raw('SUM(order_items.line_total_cents) as revenue_cents'),
            ])
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('products', 'products.id', '=', 'order_items.product_id')
            ->leftJoin('categories', 'categories.id', '=', 'products.category_id')
            ->where('orders.status', 'completed')
            ->where('orders.completed_at', '>=', $today)
            ->groupBy(
                'order_items.product_id',
                'order_items.product_name',
                'order_items.sku',
                'products.stock',
                'categories.name',
            )
            ->orderByDesc('sold_units')
            ->limit(5)
            ->get()
            ->map(fn ($row) => [
                'name' => $row->name,
                'sku' => $row->sku,
                'category' => $row->category ?? 'Uncategorized',
                'sold_units' => (int) $row->sold_units,
                'stock' => (int) $row->stock,
                'revenue' => ((int) $row->revenue_cents) / 100,
            ])
            ->values();

        $activeCashiers = Order::query()
            ->select([
                'user_id',
                DB::raw('COUNT(*) as orders_count'),
                DB::raw('SUM(total_cents) as total_collected_cents'),
                DB::raw('MIN(completed_at) as shift_started_at'),
            ])
            ->where('status', 'completed')
            ->where('completed_at', '>=', $today)
            ->groupBy('user_id')
            ->with('user:id,name')
            ->orderByDesc('total_collected_cents')
            ->get()
            ->map(fn (Order $order) => [
                'name' => $order->user?->name ?? 'Unknown',
                'terminal' => 'Terminal 01 - Front Counter',
                'shift_started' => $order->shift_started_at ? Carbon::parse($order->shift_started_at)->format('h:i A') : '-',
                'orders_count' => (int) $order->orders_count,
                'total_collected' => ((int) $order->total_collected_cents) / 100,
                'status' => 'Active',
            ])
            ->values();

        return Inertia::render('Admin/Dashboard', [
            'title' => 'Store Management Dashboard',
            'metrics' => $metrics,
            'recentOrders' => $recentOrders,
            'topSellingProducts' => $topSellingProducts,
            'activeCashiers' => $activeCashiers,
        ]);
    }
}
