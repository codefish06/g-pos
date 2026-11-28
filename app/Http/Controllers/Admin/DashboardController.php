<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the Admin & Store Management Dashboard.
     */
    public function index(Request $request): Response
    {
        // Simulated real-time metrics for store management
        $metrics = [
            'today_sales' => 2485.50,
            'yesterday_sales' => 2210.00,
            'sales_growth_percent' => 12.4,
            'orders_count' => 142,
            'average_ticket' => 17.50,
            'active_registers' => 2,
            'total_registers' => 3,
            'low_stock_count' => 4,
        ];

        $recentOrders = [
            [
                'receipt_no' => 'REC-2026-1042',
                'time' => '10:32 AM',
                'cashier' => 'Sarah Jenkins',
                'customer' => 'Walk-in Customer',
                'items_count' => 3,
                'total' => 28.50,
                'payment_method' => 'Credit Card',
                'status' => 'Completed',
            ],
            [
                'receipt_no' => 'REC-2026-1041',
                'time' => '10:28 AM',
                'cashier' => 'Alex Rivera',
                'customer' => 'Member #1092 (David K.)',
                'items_count' => 5,
                'total' => 45.00,
                'payment_method' => 'Cash',
                'status' => 'Completed',
            ],
            [
                'receipt_no' => 'REC-2026-1040',
                'time' => '10:15 AM',
                'cashier' => 'Sarah Jenkins',
                'customer' => 'Walk-in Customer',
                'items_count' => 1,
                'total' => 6.25,
                'payment_method' => 'Digital QR',
                'status' => 'Completed',
            ],
            [
                'receipt_no' => 'REC-2026-1039',
                'time' => '09:58 AM',
                'cashier' => 'Sarah Jenkins',
                'customer' => 'Walk-in Customer',
                'items_count' => 4,
                'total' => 32.75,
                'payment_method' => 'Credit Card',
                'status' => 'Completed',
            ],
            [
                'receipt_no' => 'REC-2026-1038',
                'time' => '09:42 AM',
                'cashier' => 'Alex Rivera',
                'customer' => 'Member #2041 (Elena R.)',
                'items_count' => 2,
                'total' => 14.50,
                'payment_method' => 'Cash',
                'status' => 'Completed',
            ],
        ];

        $topSellingProducts = [
            [
                'name' => 'Caramel Macchiato (Large)',
                'sku' => 'BEV-CM-LG',
                'category' => 'Coffee & Tea',
                'sold_units' => 64,
                'stock' => 180,
                'revenue' => 384.00,
            ],
            [
                'name' => 'Artisan Butter Croissant',
                'sku' => 'BAK-CR-01',
                'category' => 'Bakery & Pastries',
                'sold_units' => 48,
                'stock' => 14,
                'revenue' => 216.00,
            ],
            [
                'name' => 'Smoked Turkey Avocado Panini',
                'sku' => 'MEL-TK-PN',
                'category' => 'Main Meals',
                'sold_units' => 32,
                'stock' => 8,
                'revenue' => 352.00,
            ],
            [
                'name' => 'Cold Brew Nitro 16oz',
                'sku' => 'BEV-CB-NT',
                'category' => 'Coffee & Tea',
                'sold_units' => 29,
                'stock' => 42,
                'revenue' => 174.00,
            ],
            [
                'name' => 'Sparkling Lemonade 500ml',
                'sku' => 'DRK-LM-SP',
                'category' => 'Beverages',
                'sold_units' => 25,
                'stock' => 3, // Low stock
                'revenue' => 112.50,
            ],
        ];

        $activeCashiers = [
            [
                'name' => 'Sarah Jenkins',
                'terminal' => 'Terminal 01 - Front Counter',
                'shift_started' => '08:00 AM',
                'orders_count' => 86,
                'total_collected' => 1520.25,
                'status' => 'Active',
            ],
            [
                'name' => 'Alex Rivera',
                'terminal' => 'Terminal 02 - Drive-thru / Express',
                'shift_started' => '09:00 AM',
                'orders_count' => 56,
                'total_collected' => 965.25,
                'status' => 'Active',
            ],
        ];

        return Inertia::render('Admin/Dashboard', [
            'title' => 'Store Management Dashboard',
            'metrics' => $metrics,
            'recentOrders' => $recentOrders,
            'topSellingProducts' => $topSellingProducts,
            'activeCashiers' => $activeCashiers,
        ]);
    }
}
