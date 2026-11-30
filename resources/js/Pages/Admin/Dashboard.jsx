import React from 'react';
import { Head, router } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    DollarSign,
    ShoppingBag,
    Users,
    TrendingUp,
    LogOut,
    Monitor,
    Command,
} from 'lucide-react';

export default function Dashboard({
    title = 'Store Management Dashboard',
    metrics = {},
    recentOrders = [],
    topSellingProducts = [],
}) {
    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-background text-foreground font-sans">
            <Head title="Store Management Dashboard — G-POS" />

            {/* Navigation Bar */}
            <header className="h-14 border-b border-border bg-card px-6 flex items-center justify-between sticky top-0 z-40">
                <div className="flex items-center gap-3">
                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground font-semibold text-xs">
                        <Command className="h-3.5 w-3.5" />
                    </div>
                    <div>
                        <h1 className="font-semibold text-sm tracking-tight leading-none">
                            G-POS Back-office
                        </h1>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        size="sm"
                        variant="default"
                        onClick={() => router.get('/pos')}
                        className="text-xs h-8 gap-1.5"
                    >
                        <Monitor className="h-3.5 w-3.5" />
                        Cashier Terminal
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleLogout}
                        className="text-xs h-8 text-muted-foreground hover:text-foreground gap-1.5"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign Out
                    </Button>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="max-w-7xl mx-auto p-6 space-y-6">
                {/* Title */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Real-time transaction telemetry and store performance metrics
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs text-muted-foreground">
                            Live Telemetry Active
                        </Badge>
                    </div>
                </div>

                {/* Key Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card className="shadow-none border-border bg-card">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                Today's Sales
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold font-mono">
                                ${parseFloat(metrics.today_sales || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                +{metrics.sales_growth_percent}% compared to yesterday
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="shadow-none border-border bg-card">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                Orders Count
                            </CardTitle>
                            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold font-mono">
                                {metrics.orders_count || 0}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Processed across active registers
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="shadow-none border-border bg-card">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                Average Ticket
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold font-mono">
                                ${parseFloat(metrics.average_ticket || 0).toFixed(2)}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                Revenue per checkout transaction
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="shadow-none border-border bg-card">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                Active Registers
                            </CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold font-mono">
                                {metrics.active_registers || 0} / {metrics.total_registers || 0}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {metrics.low_stock_count} items low on inventory
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content Grid: Transactions Table + Top Sellers */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Recent Transactions Table */}
                    <Card className="lg:col-span-2 shadow-none border-border bg-card">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-semibold">Recent Transactions</CardTitle>
                            <CardDescription className="text-xs text-muted-foreground">
                                Detailed log of sales completed on cashier registers
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-border">
                                        <TableHead className="text-xs">Receipt #</TableHead>
                                        <TableHead className="text-xs">Cashier</TableHead>
                                        <TableHead className="text-xs">Payment</TableHead>
                                        <TableHead className="text-xs text-right">Amount</TableHead>
                                        <TableHead className="text-xs text-center">Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recentOrders.map((order, idx) => (
                                        <TableRow key={idx} className="border-border">
                                            <TableCell className="font-mono text-xs">
                                                {order.receipt_no}
                                                <span className="block text-[11px] text-muted-foreground">{order.time}</span>
                                            </TableCell>
                                            <TableCell className="text-xs">
                                                {order.cashier}
                                            </TableCell>
                                            <TableCell className="text-xs text-muted-foreground">
                                                {order.payment_method}
                                            </TableCell>
                                            <TableCell className="text-xs font-semibold font-mono text-right">
                                                ${parseFloat(order.total).toFixed(2)}
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Badge variant="outline" className="text-[10px] font-normal">
                                                    {order.status}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>

                    {/* Top Moving Products */}
                    <Card className="shadow-none border-border bg-card">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-sm font-semibold">Top Inventory Items</CardTitle>
                            <CardDescription className="text-xs text-muted-foreground">
                                Highest moving products today
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {topSellingProducts.map((prod, idx) => (
                                <div key={idx} className="flex items-center justify-between pb-2 border-b border-border/50 last:border-0 last:pb-0">
                                    <div className="min-w-0 pr-2">
                                        <h4 className="text-xs font-medium truncate">{prod.name}</h4>
                                        <span className="text-[11px] text-muted-foreground">
                                            {prod.sold_units} sold • {prod.stock} left
                                        </span>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <span className="text-xs font-semibold font-mono">
                                            ${parseFloat(prod.revenue).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
