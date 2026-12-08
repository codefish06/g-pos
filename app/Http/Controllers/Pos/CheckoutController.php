<?php

namespace App\Http\Controllers\Pos;

use App\Http\Controllers\Controller;
use App\Http\Requests\Pos\StoreCheckoutRequest;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(StoreCheckoutRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $discountPercent = (int) ($validated['discount_percent'] ?? 0);
        $paymentMethod = $validated['payment_method'];
        $cashTenderedCents = (int) ($validated['cash_tendered_cents'] ?? 0);
        $terminalName = $validated['terminal_name'] ?? 'Terminal 01';

        $order = DB::transaction(function () use ($validated, $discountPercent, $paymentMethod, $cashTenderedCents, $terminalName, $request): Order {
            $productIds = collect($validated['items'])->pluck('product_id')->all();

            $products = Product::query()
                ->whereIn('id', $productIds)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($products->count() !== count($productIds)) {
                throw ValidationException::withMessages([
                    'items' => 'One or more products are no longer available. Please refresh the catalog.',
                ]);
            }

            $subtotalCents = 0;
            $lineItems = [];

            foreach ($validated['items'] as $item) {
                /** @var Product $product */
                $product = $products->get($item['product_id']);
                $quantity = (int) $item['quantity'];

                if (! $product->is_active) {
                    throw ValidationException::withMessages([
                        'items' => "{$product->name} is no longer available.",
                    ]);
                }

                if ($product->stock < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => "Not enough stock for {$product->name}. Only {$product->stock} left.",
                    ]);
                }

                $lineTotalCents = $product->price_cents * $quantity;
                $subtotalCents += $lineTotalCents;

                $lineItems[] = [
                    'product' => $product,
                    'quantity' => $quantity,
                    'unit_price_cents' => $product->price_cents,
                    'line_total_cents' => $lineTotalCents,
                ];
            }

            $discountCents = (int) round($subtotalCents * ($discountPercent / 100));
            $taxableCents = $subtotalCents - $discountCents;
            $taxRate = 8.25;
            $taxCents = (int) round($taxableCents * ($taxRate / 100));
            $totalCents = $taxableCents + $taxCents;

            if ($paymentMethod === 'cash' && $cashTenderedCents < $totalCents) {
                throw ValidationException::withMessages([
                    'cash_tendered_cents' => 'Cash tendered is less than the total due.',
                ]);
            }

            $tenderedCents = $paymentMethod === 'cash' ? $cashTenderedCents : $totalCents;
            $changeCents = $paymentMethod === 'cash' ? max(0, $cashTenderedCents - $totalCents) : 0;

            $receiptNumber = $this->generateReceiptNumber();

            $order = Order::query()->create([
                'receipt_number' => $receiptNumber,
                'user_id' => $request->user()->id,
                'terminal_name' => $terminalName,
                'status' => 'completed',
                'subtotal_cents' => $subtotalCents,
                'discount_percent' => $discountPercent,
                'discount_cents' => $discountCents,
                'tax_rate' => $taxRate,
                'tax_cents' => $taxCents,
                'total_cents' => $totalCents,
                'completed_at' => now(),
            ]);

            foreach ($lineItems as $lineItem) {
                /** @var Product $product */
                $product = $lineItem['product'];

                $order->items()->create([
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'sku' => $product->sku,
                    'unit_price_cents' => $lineItem['unit_price_cents'],
                    'quantity' => $lineItem['quantity'],
                    'line_total_cents' => $lineItem['line_total_cents'],
                ]);

                $product->decrement('stock', $lineItem['quantity']);
            }

            $order->payment()->create([
                'method' => $paymentMethod,
                'amount_cents' => $totalCents,
                'tendered_cents' => $tenderedCents,
                'change_cents' => $changeCents,
                'status' => 'completed',
            ]);

            return $order->load('payment');
        });

        return redirect()
            ->route('pos.terminal')
            ->with('sale', [
                'receipt_number' => $order->receipt_number,
                'total_cents' => $order->total_cents,
                'change_cents' => $order->payment?->change_cents ?? 0,
                'payment_method' => $order->payment?->method,
                'items_count' => $order->items()->sum('quantity'),
                'completed_at' => $order->completed_at?->toIso8601String(),
            ]);
    }

    private function generateReceiptNumber(): string
    {
        $date = now()->format('Ymd');
        $prefix = "REC-{$date}-";

        $last = Order::query()
            ->where('receipt_number', 'like', $prefix.'%')
            ->orderByDesc('id')
            ->value('receipt_number');

        $sequence = 1;
        if (is_string($last) && preg_match('/(\d+)$/', $last, $matches)) {
            $sequence = ((int) $matches[1]) + 1;
        }

        return $prefix.str_pad((string) $sequence, 4, '0', STR_PAD_LEFT);
    }
}
