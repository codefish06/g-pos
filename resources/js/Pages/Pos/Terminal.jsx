import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
    Search,
    ShoppingBag,
    Plus,
    Minus,
    Trash2,
    CreditCard,
    Banknote,
    QrCode,
    LogOut,
    LayoutDashboard,
    CheckCircle2,
    Receipt,
    Command,
    PauseCircle,
    Printer,
    Sparkles,
} from 'lucide-react';

export default function Terminal({ cashier, terminal, categories = [], products = [] }) {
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

    const searchInputRef = useRef(null);

    // Filter products
    const filteredProducts = useMemo(() => {
        return products.filter((prod) => {
            const matchesCat = selectedCategory === 'All' || prod.category === selectedCategory;
            const matchesQuery =
                searchQuery === '' ||
                prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                prod.sku.includes(searchQuery);
            return matchesCat && matchesQuery;
        });
    }, [products, selectedCategory, searchQuery]);

    // Cart calculations
    const subtotal = useMemo(() => {
        return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    }, [cart]);

    const discountAmount = useMemo(() => {
        return subtotal * (discountPercent / 100);
    }, [subtotal, discountPercent]);

    const taxAmount = useMemo(() => {
        return (subtotal - discountAmount) * 0.0825; // standard 8.25% tax
    }, [subtotal, discountAmount]);

    const total = useMemo(() => {
        return Math.max(0, subtotal - discountAmount + taxAmount);
    }, [subtotal, discountAmount, taxAmount]);

    const changeDue = useMemo(() => {
        const tendered = parseFloat(cashTendered) || 0;
        return Math.max(0, tendered - total);
    }, [cashTendered, total]);

    // Cart operations
    const addToCart = (product) => {
        if (product.stock <= 0) return;

        setCart((prev) => {
            const existing = prev.find((item) => item.id === product.id);
            if (existing) {
                if (existing.quantity >= product.stock) return prev;
                return prev.map((item) =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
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
                        if (newQty > item.stock) return item;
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
    };

    // Hold / Park Order operations
    const holdCurrentOrder = () => {
        if (cart.length === 0) return;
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
                (p) => p.sku.toLowerCase() === query || p.name.toLowerCase() === query
            );
            if (matched) {
                e.preventDefault();
                addToCart(matched);
                setSearchQuery('');
            }
        }
    };

    // Global keyboard shortcuts (F1/slash for search, F12/Space to charge)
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
                setCashTendered(total.toFixed(2));
                setPaymentOpen(true);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [cart, total, paymentOpen]);

    const handleLogout = () => {
        router.post('/logout');
    };

    const handleCheckoutComplete = () => {
        setCompletedSale({
            receiptNo: `REC-${Date.now().toString().slice(-4)}`,
            total,
            changeDue,
            method: paymentMethod,
            itemsCount: cart.reduce((n, i) => n + i.quantity, 0),
        });
        setSaleSuccess(true);
    };

    const handleNewSale = () => {
        setSaleSuccess(false);
        setPaymentOpen(false);
        setCompletedSale(null);
        clearCart();
        searchInputRef.current?.focus();
    };

    return (
        <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden font-sans">
            <Head title="Terminal 01 — POS" />

            {/* Top Navigation Bar */}
            <header className="h-14 border-b border-border bg-card px-6 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground font-semibold text-xs">
                            <Command className="h-3.5 w-3.5" />
                        </div>
                        <span className="font-semibold text-sm tracking-tight">G-POS Terminal</span>
                        <Badge variant="outline" className="text-[10px] font-mono py-0 px-1.5 text-muted-foreground">
                            {terminal.register_no}
                        </Badge>
                    </div>

                    <Separator orientation="vertical" className="h-4" />

                    <div className="hidden sm:flex items-center gap-3 text-xs text-muted-foreground">
                        <span>Shift: <strong className="font-medium text-foreground">{terminal.shift_id}</strong></span>
                        <span>•</span>
                        <span>Cashier: <strong className="font-medium text-foreground">{cashier?.name}</strong></span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {cashier?.role === 'admin' && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.get('/admin/dashboard')}
                            className="text-xs h-8 gap-1.5"
                        >
                            <LayoutDashboard className="h-3.5 w-3.5" />
                            Back-office
                        </Button>
                    )}

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleLogout}
                        className="text-xs h-8 text-muted-foreground hover:text-foreground gap-1.5"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        Lock
                    </Button>
                </div>
            </header>

            {/* Main POS Layout */}
            <div className="flex flex-1 overflow-hidden">
                {/* Catalog (Left) */}
                <div className="flex-1 flex flex-col overflow-hidden p-6 space-y-4">
                    {/* Search & Category Filter */}
                    <div className="space-y-3 shrink-0">
                        <div className="relative">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                ref={searchInputRef}
                                type="text"
                                placeholder="Scan barcode or type SKU / item name (Press Enter to add)... [Hotkey: /]"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={handleSearchKeyDown}
                                className="pl-9 h-10 text-sm"
                            />
                        </div>

                        {/* Category Buttons with comfortable touch target */}
                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {categories.map((cat) => (
                                <Button
                                    key={cat}
                                    size="sm"
                                    variant={selectedCategory === cat ? 'default' : 'outline'}
                                    onClick={() => setSelectedCategory(cat)}
                                    className="text-xs h-8 px-3.5 font-normal whitespace-nowrap"
                                >
                                    {cat}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="flex-1 overflow-y-auto pr-1">
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                            {filteredProducts.map((prod) => {
                                const isOutOfStock = prod.stock <= 0;
                                return (
                                    <Card
                                        key={prod.id}
                                        onClick={() => !isOutOfStock && addToCart(prod)}
                                        className={`transition-all shadow-none border-border bg-card flex flex-col justify-between ${
                                            isOutOfStock
                                                ? 'opacity-50 cursor-not-allowed'
                                                : 'cursor-pointer hover:border-foreground/30 active:scale-[0.99]'
                                        }`}
                                    >
                                        <CardHeader className="p-3.5 pb-2">
                                            <div className="flex items-start justify-between gap-1 mb-1">
                                                <Badge variant="outline" className="text-[10px] py-0 px-1 font-mono text-muted-foreground">
                                                    #{prod.sku}
                                                </Badge>
                                                {isOutOfStock ? (
                                                    <Badge variant="destructive" className="text-[10px] py-0 px-1 font-normal">
                                                        Out of Stock
                                                    </Badge>
                                                ) : prod.badge ? (
                                                    <Badge variant="secondary" className="text-[10px] py-0 px-1 font-normal">
                                                        {prod.badge}
                                                    </Badge>
                                                ) : null}
                                            </div>
                                            <CardTitle className="text-xs font-medium leading-tight">
                                                {prod.name}
                                            </CardTitle>
                                        </CardHeader>

                                        <CardContent className="p-3.5 pt-0 flex items-center justify-between border-t border-border/50 mt-3 pt-2">
                                            <span className="text-sm font-semibold font-mono">
                                                ${parseFloat(prod.price).toFixed(2)}
                                            </span>
                                            <span className="text-[11px] text-muted-foreground">
                                                {prod.stock} in stock
                                            </span>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Right Side: Order Ticket */}
                <div className="w-80 lg:w-96 border-l border-border bg-card flex flex-col shrink-0">
                    {/* Cart Header with Held Orders counter */}
                    <div className="p-4 border-b border-border flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                            <h2 className="font-semibold text-sm">Current Ticket</h2>
                        </div>

                        <div className="flex items-center gap-2">
                            {heldOrders.length > 0 && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setHeldOrdersOpen(true)}
                                    className="text-xs h-7 px-2 text-primary font-medium gap-1"
                                >
                                    <PauseCircle className="h-3.5 w-3.5" />
                                    Held ({heldOrders.length})
                                </Button>
                            )}

                            <Badge variant="secondary" className="text-xs">
                                {cart.reduce((n, i) => n + i.quantity, 0)} items
                            </Badge>
                        </div>
                    </div>

                    {/* Cart Items List */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
                                <Receipt className="h-10 w-10 mb-2 stroke-1 text-muted-foreground/60" />
                                <p className="text-xs font-medium">Ticket is empty</p>
                                <p className="text-[11px] text-muted-foreground mt-0.5">
                                    Click any item or scan a barcode to add
                                </p>
                            </div>
                        ) : (
                            cart.map((item) => (
                                <div
                                    key={item.id}
                                    className="border border-border rounded-lg p-3 flex flex-col gap-2 bg-background"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-xs font-medium truncate">{item.name}</h4>
                                            <span className="text-[11px] text-muted-foreground font-mono">
                                                ${parseFloat(item.price).toFixed(2)} each
                                            </span>
                                        </div>
                                        <span className="text-xs font-semibold font-mono">
                                            ${(item.price * item.quantity).toFixed(2)}
                                        </span>
                                    </div>

                                    {/* Touch Ergonomic Stepper (32px targets) */}
                                    <div className="flex items-center justify-between pt-1">
                                        <div className="flex items-center gap-1 border border-border rounded-md p-0.5">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => updateQuantity(item.id, -1)}
                                                className="h-8 w-8 rounded"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </Button>
                                            <span className="w-8 text-center text-xs font-mono font-semibold">
                                                {item.quantity}
                                            </span>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                disabled={item.quantity >= item.stock}
                                                onClick={() => updateQuantity(item.id, 1)}
                                                className="h-8 w-8 rounded"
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

                    {/* Cart Summary & Actions */}
                    <div className="p-4 border-t border-border bg-card space-y-3">
                        <div className="space-y-1.5 text-xs text-muted-foreground">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="text-foreground font-mono">${subtotal.toFixed(2)}</span>
                            </div>
                            {discountAmount > 0 && (
                                <div className="flex justify-between text-primary">
                                    <span>Discount ({discountPercent}%)</span>
                                    <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span>Sales Tax (8.25%)</span>
                                <span className="text-foreground font-mono">${taxAmount.toFixed(2)}</span>
                            </div>
                            <Separator className="my-1" />
                            <div className="flex justify-between text-sm font-semibold text-foreground pt-0.5">
                                <span>Total</span>
                                <span className="font-mono text-base">${total.toFixed(2)}</span>
                            </div>
                        </div>

                        {/* Action buttons (Hold Order, Discount, Protected Void) */}
                        <div className="grid grid-cols-3 gap-1.5">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={cart.length === 0}
                                onClick={holdCurrentOrder}
                                className="text-xs h-8 px-2"
                            >
                                Hold
                            </Button>

                            <Button
                                variant="outline"
                                size="sm"
                                disabled={cart.length === 0}
                                onClick={() => setDiscountPercent((prev) => (prev === 10 ? 0 : 10))}
                                className={`text-xs h-8 px-2 ${discountPercent > 0 ? 'border-primary text-primary' : ''}`}
                            >
                                {discountPercent > 0 ? 'No Disc.' : '10% Disc.'}
                            </Button>

                            {/* Safe Void Confirmation Dialog */}
                            <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={cart.length === 0}
                                        className="text-xs h-8 px-2 text-muted-foreground hover:text-destructive"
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
                                        <AlertDialogAction onClick={clearCart} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                            Void Order
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </div>

                        {/* Pay Button */}
                        <Button
                            size="default"
                            variant="default"
                            disabled={cart.length === 0}
                            onClick={() => {
                                setCashTendered(total.toFixed(2));
                                setPaymentOpen(true);
                            }}
                            className="w-full h-11 font-semibold text-sm"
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

                    <div className="space-y-2 py-2 max-h-72 overflow-y-auto">
                        {heldOrders.length === 0 ? (
                            <p className="text-xs text-muted-foreground text-center py-4">No held tickets currently.</p>
                        ) : (
                            heldOrders.map((order) => (
                                <div key={order.id} className="border border-border rounded-lg p-3 flex items-center justify-between bg-background">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold">Held at {order.heldAt}</span>
                                            <Badge variant="secondary" className="text-[10px] py-0 px-1">
                                                {order.cart.reduce((n, i) => n + i.quantity, 0)} items
                                            </Badge>
                                        </div>
                                        <span className="text-xs font-mono font-medium text-muted-foreground">
                                            Total: ${order.total.toFixed(2)}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <Button size="sm" variant="outline" onClick={() => recallHeldOrder(order)} className="text-xs h-7">
                                            Recall
                                        </Button>
                                        <Button size="sm" variant="ghost" onClick={() => discardHeldOrder(order.id)} className="text-xs h-7 text-muted-foreground hover:text-destructive">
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
            <Dialog open={paymentOpen} onOpenChange={(open) => !saleSuccess && setPaymentOpen(open)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{saleSuccess ? 'Receipt & Confirmation' : 'Payment & Tender'}</DialogTitle>
                        <DialogDescription>
                            {saleSuccess ? 'Transaction processed successfully' : 'Select tender method and confirm amount'}
                        </DialogDescription>
                    </DialogHeader>

                    {saleSuccess && completedSale ? (
                        <div className="py-4 space-y-4 text-center">
                            <div className="flex flex-col items-center justify-center space-y-2">
                                <CheckCircle2 className="h-12 w-12 text-primary" />
                                <h3 className="text-lg font-semibold">Payment Completed</h3>
                                <p className="text-xs text-muted-foreground font-mono">{completedSale.receiptNo}</p>
                            </div>

                            <div className="p-3 border border-border rounded-lg bg-muted/40 space-y-2 text-left text-xs">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Total Paid:</span>
                                    <span className="font-semibold font-mono">${completedSale.total.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-base font-bold text-foreground pt-1 border-t border-border/50">
                                    <span>Change Due:</span>
                                    <span className="font-mono text-primary">${completedSale.changeDue.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <Button variant="outline" className="flex-1 h-9 text-xs gap-1.5">
                                    <Printer className="h-3.5 w-3.5" />
                                    Print Receipt
                                </Button>
                                <Button variant="default" onClick={handleNewSale} className="flex-1 h-9 text-xs">
                                    Start Next Sale
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4 py-2">
                            {/* Amount Due Banner */}
                            <div className="p-3 rounded-lg border border-border bg-muted/40 text-center">
                                <span className="text-xs text-muted-foreground uppercase tracking-wider block">Total Amount</span>
                                <span className="text-2xl font-bold font-mono">${total.toFixed(2)}</span>
                            </div>

                            {/* Tender Method Selector */}
                            <div className="grid grid-cols-3 gap-2">
                                <Button
                                    type="button"
                                    variant={paymentMethod === 'cash' ? 'default' : 'outline'}
                                    onClick={() => setPaymentMethod('cash')}
                                    className="flex flex-col h-14 gap-1"
                                >
                                    <Banknote className="h-4 w-4" />
                                    <span className="text-xs">Cash</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant={paymentMethod === 'card' ? 'default' : 'outline'}
                                    onClick={() => setPaymentMethod('card')}
                                    className="flex flex-col h-14 gap-1"
                                >
                                    <CreditCard className="h-4 w-4" />
                                    <span className="text-xs">Card</span>
                                </Button>

                                <Button
                                    type="button"
                                    variant={paymentMethod === 'qr' ? 'default' : 'outline'}
                                    onClick={() => setPaymentMethod('qr')}
                                    className="flex flex-col h-14 gap-1"
                                >
                                    <QrCode className="h-4 w-4" />
                                    <span className="text-xs">QR Code</span>
                                </Button>
                            </div>

                            {/* Cash Input */}
                            {paymentMethod === 'cash' && (
                                <div className="space-y-3 pt-1">
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-xs font-medium">Tendered:</span>
                                        <div className="relative w-36">
                                            <span className="absolute left-2.5 top-2 text-xs text-muted-foreground">$</span>
                                            <Input
                                                type="number"
                                                step="0.01"
                                                value={cashTendered}
                                                onChange={(e) => setCashTendered(e.target.value)}
                                                className="pl-6 h-8 text-right font-mono text-xs"
                                            />
                                        </div>
                                    </div>

                                    {/* Quick bills with Exact Cash option */}
                                    <div className="flex gap-1.5">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCashTendered(total.toFixed(2))}
                                            className="flex-1 h-7 text-xs font-normal"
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
                                                className="flex-1 h-7 text-xs font-normal"
                                            >
                                                ${bill}
                                            </Button>
                                        ))}
                                    </div>

                                    <div className="p-2.5 rounded-md border border-border bg-muted/30 flex justify-between items-center text-xs">
                                        <span className="text-muted-foreground">Change Due:</span>
                                        <span className="font-semibold font-mono text-sm">${changeDue.toFixed(2)}</span>
                                    </div>
                                </div>
                            )}

                            {paymentMethod === 'card' && (
                                <div className="p-4 border border-border rounded-lg text-center text-muted-foreground text-xs">
                                    <CreditCard className="h-6 w-6 mx-auto mb-2 text-muted-foreground/60" />
                                    Insert or tap payment card on register PIN pad.
                                </div>
                            )}

                            {paymentMethod === 'qr' && (
                                <div className="p-4 border border-border rounded-lg text-center text-muted-foreground text-xs">
                                    <QrCode className="h-6 w-6 mx-auto mb-2 text-muted-foreground/60" />
                                    Customer QR code active on counter display.
                                </div>
                            )}
                        </div>
                    )}

                    {!saleSuccess && (
                        <DialogFooter className="gap-2 sm:gap-0">
                            <Button variant="outline" size="sm" onClick={() => setPaymentOpen(false)}>
                                Cancel
                            </Button>
                            <Button size="sm" variant="default" onClick={handleCheckoutComplete}>
                                Complete Sale
                            </Button>
                        </DialogFooter>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
