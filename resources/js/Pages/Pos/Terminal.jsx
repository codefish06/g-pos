import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Search,
    Plus,
    Minus,
    Trash2,
    LogOut,
    LayoutDashboard,
    Banknote,
    CreditCard,
    QrCode,
    CheckCircle2,
    Clock3,
    Printer,
} from 'lucide-react';

export default function Terminal({ cashier, terminal, categories = [], products = [], taxRate = 8.25 }) {
    const { flash } = usePage().props;
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [cart, setCart] = useState([]);
    const [discountPercent, setDiscountPercent] = useState(0);

    // Held / Parked Tickets queue
    const [heldOrders, setHeldOrders] = useState([]);
    const [heldOrdersOpen, setHeldOrdersOpen] = useState(false);

    // Payment Dialog state
    const [paymentOpen, setPaymentOpen] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [cashTendered, setCashTendered] = useState('');
    const [saleSuccess, setSaleSuccess] = useState(false);
    const [completedSale, setCompletedSale] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [checkoutError, setCheckoutError] = useState('');

    const searchInputRef = useRef(null);

    // Filter products
    const filteredProducts = useMemo(() => {
        return products.filter((prod) => {
            const matchesCat = selectedCategory === 'All' || prod.category === selectedCategory;
            const matchesQuery =
                searchQuery === '' ||
                prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                String(prod.sku).includes(searchQuery);
            return matchesCat && matchesQuery;
        });
    }, [products, selectedCategory, searchQuery]);

    // Cart calculations (cents to avoid float drift)
    const subtotalCents = useMemo(() => {
        return cart.reduce((sum, item) => sum + Math.round(Number(item.price) * 100) * item.quantity, 0);
    }, [cart]);

    const discountCents = useMemo(() => {
        return Math.round(subtotalCents * (discountPercent / 100));
    }, [subtotalCents, discountPercent]);

    const taxCents = useMemo(() => {
        return Math.round((subtotalCents - discountCents) * (Number(taxRate) / 100));
    }, [subtotalCents, discountCents, taxRate]);

    const totalCents = useMemo(() => {
        return Math.max(0, subtotalCents - discountCents + taxCents);
    }, [subtotalCents, discountCents, taxCents]);

    const subtotal = subtotalCents / 100;
    const discountAmount = discountCents / 100;
    const taxAmount = taxCents / 100;
    const total = totalCents / 100;

    const tenderedCents = useMemo(() => {
        const value = Number.parseFloat(cashTendered || '0');
        if (Number.isNaN(value)) {
            return 0;
        }
        return Math.round(value * 100);
    }, [cashTendered]);

    const changeDueCents = useMemo(() => {
        return Math.max(0, tenderedCents - totalCents);
    }, [tenderedCents, totalCents]);

    const changeDue = changeDueCents / 100;
    const canCompleteSale = paymentMethod !== 'cash' || tenderedCents >= totalCents;

    // Cart operations
    const addToCart = (product) => {
        if (product.stock <= 0) {
            return;
        }

        setCart((prev) => {
            const existing = prev.find((item) => item.id === product.id);
            if (existing) {
                if (existing.quantity >= product.stock) {
                    return prev;
                }
                return prev.map((item) =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
    };

    const updateQuantity = (productId, delta) => {
        setCart((prev) => {
            return prev
                .map((item) => {
                    if (item.id === productId) {
                        const newQty = item.quantity + delta;
                        if (newQty > item.stock) {
                            return item;
                        }
                        return newQty > 0 ? { ...item, quantity: newQty } : null;
                    }
                    return item;
                })
                .filter(Boolean);
        });
    };

    const removeFromCart = (productId) => {
        setCart((prev) => prev.filter((item) => item.id !== productId));
    };

    const clearCart = () => {
        setCart([]);
        setDiscountPercent(0);
        setCashTendered('');
        setCheckoutError('');
    };

    // Hold / Park Order operations
    const holdCurrentOrder = () => {
        if (cart.length === 0) {
            return;
        }
        const newHeldOrder = {
            id: Date.now(),
            heldAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            cart: [...cart],
            discountPercent,
            subtotal,
            total,
        };
        setHeldOrders((prev) => [newHeldOrder, ...prev]);
        clearCart();
    };

    const recallHeldOrder = (heldOrder) => {
        setCart(heldOrder.cart);
        setDiscountPercent(heldOrder.discountPercent);
        setHeldOrders((prev) => prev.filter((o) => o.id !== heldOrder.id));
        setHeldOrdersOpen(false);
    };

    const discardHeldOrder = (orderId) => {
        setHeldOrders((prev) => prev.filter((o) => o.id !== orderId));
    };

    // Barcode scanner: Enter key in search box auto-adds exact match
    const handleSearchKeyDown = (e) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            const query = searchQuery.trim().toLowerCase();
            const matched = products.find(
                (p) => String(p.sku).toLowerCase() === query || p.name.toLowerCase() === query,
            );
            if (matched) {
                e.preventDefault();
                addToCart(matched);
                setSearchQuery('');
            }
        }
    };

    // Global keyboard shortcuts (F1/slash for search, F12 to charge)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === '/' && document.activeElement !== searchInputRef.current && !paymentOpen) {
                e.preventDefault();
                searchInputRef.current?.focus();
            } else if (e.key === 'F1') {
                e.preventDefault();
                searchInputRef.current?.focus();
            } else if (e.key === 'F12' && cart.length > 0 && !paymentOpen) {
                e.preventDefault();
                setCashTendered((totalCents / 100).toFixed(2));
                setCheckoutError('');
                setPaymentOpen(true);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [cart, totalCents, paymentOpen]);

    useEffect(() => {
        if (flash?.sale) {
            setCompletedSale({
                receiptNo: flash.sale.receipt_number,
                total: (flash.sale.total_cents ?? 0) / 100,
                changeDue: (flash.sale.change_cents ?? 0) / 100,
                method: flash.sale.payment_method ?? 'cash',
                itemsCount: flash.sale.items_count ?? 0,
            });
            setSaleSuccess(true);
            setPaymentOpen(true);
            setCart([]);
            setDiscountPercent(0);
            setCashTendered('');
            setCheckoutError('');
            setIsSubmitting(false);
        }
    }, [flash?.sale]);

    const handleLogout = () => {
        router.post('/logout');
    };

    const handleCheckoutComplete = () => {
        if (cart.length === 0 || isSubmitting || !canCompleteSale) {
            return;
        }

        setCheckoutError('');
        setIsSubmitting(true);

        router.post(
            '/pos/checkout',
            {
                items: cart.map((item) => ({
                    product_id: item.id,
                    quantity: item.quantity,
                })),
                discount_percent: discountPercent,
                payment_method: paymentMethod,
                cash_tendered_cents: paymentMethod === 'cash' ? tenderedCents : totalCents,
                terminal_name: terminal?.name ?? 'Terminal 01',
            },
            {
                preserveScroll: true,
                onError: (errors) => {
                    const message =
                        errors.items ||
                        errors.cash_tendered_cents ||
                        errors.payment_method ||
                        'Unable to complete sale. Please try again.';
                    setCheckoutError(message);
                    setIsSubmitting(false);
                },
                onFinish: () => {
                    setIsSubmitting(false);
                },
            },
        );
    };

    const handleNewSale = () => {
        setSaleSuccess(false);
        setPaymentOpen(false);
        setCompletedSale(null);
        clearCart();
        router.reload({ only: ['products', 'categories', 'flash'] });
        searchInputRef.current?.focus();
    };

    return (
        <div className="flex h-screen flex-col overflow-hidden bg-background font-sans text-foreground">
            <Head title="Terminal 01 — POS" />

            {/* Top Navigation Bar */}
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-6">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <img src="/g-pos-logo.svg" alt="" className="h-7 w-7 rounded-md" />
                        <span className="text-sm font-semibold tracking-tight">G-POS Terminal</span>
                        <Badge variant="outline" className="px-1.5 py-0 font-mono text-[10px] text-muted-foreground">
                            {terminal.register_no}
                        </Badge>
                    </div>

                    <Separator orientation="vertical" className="h-4" />

                    <div className="hidden items-center gap-3 text-xs text-muted-foreground sm:flex">
                        <span>
                            Shift: <strong className="font-medium text-foreground">{terminal.shift_id}</strong>
                        </span>
                        <span>•</span>
                        <span>
                            Cashier: <strong className="font-medium text-foreground">{cashier?.name}</strong>
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {cashier?.role === 'admin' && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.get('/admin/dashboard')}
                            className="h-8 gap-1.5 text-xs"
                        >
                            <LayoutDashboard className="h-3.5 w-3.5" />
                            Back-office
                        </Button>
                    )}

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleLogout}
                        className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        Lock
                    </Button>
                </div>
            </header>

            {/* Main POS Layout */}
            <div className="flex flex-1 overflow-hidden">
                {/* Catalog (Left) */}
                <div className="flex flex-1 flex-col space-y-4 overflow-hidden p-6">
                    {/* Search & Category Filter */}
                    <div className="shrink-0 space-y-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Scan barcode or type SKU / item name (Press Enter to add)... [Hotkey: /]"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={handleSearchKeyDown}
                                className="h-10 pl-9 text-sm"
                            />
                        </div>

                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {categories.map((cat) => (
                                <Button
                                    key={cat}
                                    size="sm"
                                    variant={selectedCategory === cat ? 'default' : 'outline'}
                                    onClick={() => setSelectedCategory(cat)}
                                    className="h-8 whitespace-nowrap px-3.5 text-xs font-normal"
                                >
                                    {cat}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="flex-1 overflow-y-auto pr-1">
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                            {filteredProducts.map((prod) => {
                                const isOutOfStock = prod.stock <= 0;
                                return (
                                    <Card
                                        key={prod.id}
                                        onClick={() => !isOutOfStock && addToCart(prod)}
                                        className={`flex flex-col justify-between border-border bg-card shadow-none transition-all ${
                                            isOutOfStock
                                                ? 'cursor-not-allowed opacity-50'
                                                : 'cursor-pointer hover:border-foreground/30 active:scale-[0.99]'
                                        }`}
                                    >
                                        <CardHeader className="p-3.5 pb-2">
                                            <div className="mb-1 flex items-start justify-between gap-1">
                                                <Badge
                                                    variant="outline"
                                                    className="px-1 py-0 font-mono text-[10px] text-muted-foreground"
                                                >
                                                    #{prod.sku}
                                                </Badge>
                                                {isOutOfStock ? (
                                                    <Badge variant="destructive" className="px-1 py-0 text-[10px] font-normal">
                                                        Out of Stock
                                                    </Badge>
                                                ) : prod.badge ? (
                                                    <Badge variant="secondary" className="px-1 py-0 text-[10px] font-normal">
                                                        {prod.badge}
                                                    </Badge>
                                                ) : null}
                                            </div>
                                            <CardTitle className="text-xs font-medium leading-tight">{prod.name}</CardTitle>
                                        </CardHeader>

                                        <CardContent className="mt-3 flex items-center justify-between border-t border-border/50 p-3.5 pt-2">
                                            <span className="font-mono text-sm font-semibold">
                                                ${Number(prod.price).toFixed(2)}
                                            </span>
                                            <span className="text-[11px] text-muted-foreground">{prod.stock} in stock</span>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right Side: Order Ticket */}
                <div className="flex w-80 shrink-0 flex-col border-l border-border bg-card lg:w-96">
                    <div className="flex items-center justify-between border-b border-border p-4">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold">Current Sale</span>
                            <Badge variant="secondary" className="px-1.5 py-0 font-mono text-[10px]">
                                {cart.reduce((n, i) => n + i.quantity, 0)} items
                            </Badge>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setHeldOrdersOpen(true)}
                            className="h-8 gap-1.5 px-2 text-xs text-muted-foreground"
                        >
                            <Clock3 className="h-3.5 w-3.5" />
                            Held ({heldOrders.length})
                        </Button>
                    </div>

                    <ScrollArea className="flex-1">
                        <div className="space-y-3 p-4">
                            {cart.length === 0 ? (
                                <div className="py-10 text-center text-xs text-muted-foreground">No items in cart.</div>
                            ) : (
                                cart.map((item) => (
                                    <div key={item.id} className="flex items-start justify-between gap-3">
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-medium">{item.name}</p>
                                            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                                                ${Number(item.price).toFixed(2)} each
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <div className="flex items-center rounded-md border border-border">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => updateQuantity(item.id, -1)}
                                                    className="h-8 w-8 rounded-none"
                                                >
                                                    <Minus className="h-3.5 w-3.5" />
                                                </Button>
                                                <span className="w-8 text-center font-mono text-xs">{item.quantity}</span>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    disabled={item.quantity >= item.stock}
                                                    onClick={() => updateQuantity(item.id, 1)}
                                                    className="h-8 w-8 rounded-none"
                                                >
                                                    <Plus className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => removeFromCart(item.id)}
                                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </ScrollArea>

                    <div className="space-y-3 border-t border-border bg-card p-4">
                        <div className="space-y-1.5 text-xs text-muted-foreground">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="font-mono text-foreground">${subtotal.toFixed(2)}</span>
                            </div>
                            {discountAmount > 0 && (
                                <div className="flex justify-between text-primary">
                                    <span>Discount ({discountPercent}%)</span>
                                    <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span>Sales Tax ({Number(taxRate).toFixed(2)}%)</span>
                                <span className="font-mono text-foreground">${taxAmount.toFixed(2)}</span>
                            </div>
                            <Separator className="my-1" />
                            <div className="flex justify-between pt-0.5 text-sm font-semibold text-foreground">
                                <span>Total</span>
                                <span className="font-mono text-base">${total.toFixed(2)}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={cart.length === 0}
                                onClick={holdCurrentOrder}
                                className="h-8 px-2 text-xs"
                            >
                                Hold
                            </Button>

                            <Button
                                variant="outline"
                                size="sm"
                                disabled={cart.length === 0}
                                onClick={() => setDiscountPercent((prev) => (prev === 10 ? 0 : 10))}
                                className={`h-8 px-2 text-xs ${discountPercent > 0 ? 'border-primary text-primary' : ''}`}
                            >
                                {discountPercent > 0 ? 'No Disc.' : '10% Disc.'}
                            </Button>

                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={cart.length === 0}
                                        className="h-8 px-2 text-xs text-muted-foreground hover:text-destructive"
                                    >
                                        Void
                                    </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Void current ticket?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This will remove all items and reset discounts. This action cannot be undone.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>Keep Order</AlertDialogCancel>
                                        <AlertDialogAction
                                            onClick={clearCart}
                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                            Void Order
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>

                        <Button
                            size="default"
                            variant="default"
                            disabled={cart.length === 0}
                            onClick={() => {
                                setCashTendered((totalCents / 100).toFixed(2));
                                setCheckoutError('');
                                setPaymentOpen(true);
                            }}
                            className="h-11 w-full text-sm font-semibold"
                        >
                            Charge ${total.toFixed(2)} [F12]
                        </Button>
                    </div>
                </div>
            </div>

            {/* Held Orders Queue Dialog */}
            <Dialog open={heldOrdersOpen} onOpenChange={setHeldOrdersOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Held Orders</DialogTitle>
                        <DialogDescription>Parked tickets awaiting customer return</DialogDescription>
                    </DialogHeader>

                    <div className="max-h-72 space-y-2 overflow-y-auto py-2">
                        {heldOrders.length === 0 ? (
                            <p className="py-4 text-center text-xs text-muted-foreground">No held tickets currently.</p>
                        ) : (
                            heldOrders.map((order) => (
                                <div
                                    key={order.id}
                                    className="flex items-center justify-between rounded-lg border border-border bg-background p-3"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold">Held at {order.heldAt}</span>
                                            <Badge variant="secondary" className="px-1 py-0 text-[10px]">
                                                {order.cart.reduce((n, i) => n + i.quantity, 0)} items
                                            </Badge>
                                        </div>
                                        <span className="font-mono text-xs font-medium text-muted-foreground">
                                            Total: ${Number(order.total).toFixed(2)}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <Button size="sm" variant="outline" onClick={() => recallHeldOrder(order)} className="h-7 text-xs">
                                            Recall
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => discardHeldOrder(order.id)}
                                            className="h-7 text-xs text-muted-foreground hover:text-destructive"
                                        >
                                            Discard
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Payment & Tender Dialog */}
            <Dialog open={paymentOpen} onOpenChange={(open) => !saleSuccess && !isSubmitting && setPaymentOpen(open)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{saleSuccess ? 'Receipt & Confirmation' : 'Payment & Tender'}</DialogTitle>
                        <DialogDescription>
                            {saleSuccess ? 'Transaction processed successfully' : 'Select tender method and confirm amount'}
                        </DialogDescription>
                    </DialogHeader>

                    {saleSuccess && completedSale ? (
                        <div className="space-y-4 py-4 text-center">
                            <div className="flex flex-col items-center justify-center space-y-2">
                                <CheckCircle2 className="h-12 w-12 text-primary" />
                                <h3 className="text-lg font-semibold">Payment Completed</h3>
                                <p className="font-mono text-xs text-muted-foreground">{completedSale.receiptNo}</p>
                            </div>

                            <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-left text-xs">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Items:</span>
                                    <span className="font-mono">{completedSale.itemsCount}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Method:</span>
                                    <span className="font-mono capitalize">{completedSale.method}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Total Paid:</span>
                                    <span className="font-mono font-semibold">${completedSale.total.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between border-t border-border/50 pt-1 text-base font-bold text-foreground">
                                    <span>Change Due:</span>
                                    <span className="font-mono text-primary">${completedSale.changeDue.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <Button variant="outline" className="h-9 flex-1 gap-1.5 text-xs" onClick={() => window.print()}>
                                    <Printer className="h-3.5 w-3.5" />
                                    Print Receipt
                                </Button>
                                <Button variant="default" onClick={handleNewSale} className="h-9 flex-1 text-xs">
                                    Start Next Sale
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 py-2">
                            <div className="rounded-lg border border-border bg-muted/40 p-3 text-center">
                                <span className="block text-xs uppercase tracking-wider text-muted-foreground">Total Amount</span>
                                <span className="font-mono text-2xl font-bold">${total.toFixed(2)}</span>
                            </div>

                            <div className="grid grid-cols-3 gap-2">
                                <Button
                                    type="button"
                                    variant={paymentMethod === 'cash' ? 'default' : 'outline'}
                                    onClick={() => setPaymentMethod('cash')}
                                    className="flex h-14 flex-col gap-1"
                                >
                                    <Banknote className="h-4 w-4" />
                                    <span className="text-xs">Cash</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant={paymentMethod === 'card' ? 'default' : 'outline'}
                                    onClick={() => setPaymentMethod('card')}
                                    className="flex h-14 flex-col gap-1"
                                >
                                    <CreditCard className="h-4 w-4" />
                                    <span className="text-xs">Card</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant={paymentMethod === 'qr' ? 'default' : 'outline'}
                                    onClick={() => setPaymentMethod('qr')}
                                    className="flex h-14 flex-col gap-1"
                                >
                                    <QrCode className="h-4 w-4" />
                                    <span className="text-xs">QR Code</span>
                                </Button>
                            </div>

                            {paymentMethod === 'cash' && (
                                <div className="space-y-3 pt-1">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-xs font-medium">Tendered:</span>
                                        <div className="relative w-36">
                                            <span className="absolute left-2.5 top-2 text-xs text-muted-foreground">$</span>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={cashTendered}
                                                onChange={(e) => setCashTendered(e.target.value)}
                                                className="h-8 pl-6 text-right font-mono text-xs"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex gap-1.5">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCashTendered((totalCents / 100).toFixed(2))}
                                            className="h-7 flex-1 text-xs font-normal"
                                        >
                                            Exact
                                        </Button>
                                        {[10, 20, 50, 100].map((bill) => (
                                            <Button
                                                key={bill}
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCashTendered(bill.toString())}
                                                className="h-7 flex-1 text-xs font-normal"
                                            >
                                                ${bill}
                                            </Button>
                                        ))}
                                    </div>

                                    <div className="flex items-center justify-between rounded-md border border-border bg-muted/30 p-2.5 text-xs">
                                        <span className="text-muted-foreground">Change Due:</span>
                                        <span className="font-mono text-sm font-semibold">${changeDue.toFixed(2)}</span>
                                    </div>
                                </div>
                            )}

                            {paymentMethod === 'card' && (
                                <div className="rounded-lg border border-border p-4 text-center text-xs text-muted-foreground">
                                    <CreditCard className="mx-auto mb-2 h-6 w-6 text-muted-foreground/60" />
                                    Confirm card payment on the terminal.
                                </div>
                            )}

                            {paymentMethod === 'qr' && (
                                <div className="rounded-lg border border-border p-4 text-center text-xs text-muted-foreground">
                                    <QrCode className="mx-auto mb-2 h-6 w-6 text-muted-foreground/60" />
                                    Confirm QR payment was received.
                                </div>
                            )}

                            {checkoutError && <p className="text-xs font-medium text-destructive">{checkoutError}</p>}
                            {!canCompleteSale && paymentMethod === 'cash' && (
                                <p className="text-xs text-muted-foreground">Cash tendered must cover the total amount.</p>
                            )}
                        </div>
                    )}

                    {!saleSuccess && (
                        <DialogFooter className="gap-2 sm:gap-0">
                            <Button variant="outline" size="sm" onClick={() => setPaymentOpen(false)} disabled={isSubmitting}>
                                Cancel
                            </Button>
                            <Button
                                size="sm"
                                variant="default"
                                onClick={handleCheckoutComplete}
                                disabled={isSubmitting || cart.length === 0 || !canCompleteSale}
                            >
                                {isSubmitting ? 'Processing...' : 'Complete Sale'}
                            </Button>
                        </DialogFooter>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
