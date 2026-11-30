import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    Command,
    ArrowRight,
    Monitor,
    KeyRound,
    Search,
    ShoppingBag,
    CreditCard,
    PauseCircle,
    Receipt,
    BarChart3,
} from 'lucide-react';

export default function Home({ user, appName = 'G-POS' }) {
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
            <Head title="G-POS — Point of Sale" />

            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
                <div className="container flex h-14 max-w-screen-2xl items-center justify-between px-6 mx-auto">
                    <div className="flex items-center gap-2">
                        <Link href="/" className="flex items-center space-x-2 font-bold tracking-tight">
                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                                <Command className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-sm font-semibold">{appName}</span>
                        </Link>
                        <Badge variant="outline" className="hidden sm:inline-flex text-[10px] font-mono ml-1 py-0 px-1.5 text-muted-foreground">
                            Retail POS
                        </Badge>
                    </div>

                    <nav className="flex items-center gap-2">
                        {user ? (
                            <div className="flex items-center gap-2">
                                <Button render={<Link href="/pos" />} size="sm" variant="default" className="text-xs h-8">
                                    <Monitor className="h-3.5 w-3.5 mr-1" />
                                    Terminal
                                </Button>
                                {user.role === 'admin' && (
                                    <Button render={<Link href="/admin/dashboard" />} size="sm" variant="outline" className="text-xs h-8">
                                        Back-office
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Button render={<a href="#features" />} variant="ghost" size="sm" className="text-xs h-8 text-muted-foreground hover:text-foreground">
                                    Features
                                </Button>
                                <Button render={<Link href="/login" />} size="sm" variant="default" className="text-xs h-8">
                                    Sign In
                                    <ArrowRight className="h-3 w-3 ml-1" />
                                </Button>
                            </div>
                        )}
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <main className="flex-1">
                <section className="container max-w-7xl mx-auto px-6 py-16 md:py-24 lg:py-32 flex flex-col items-center text-center">
                    <div className="inline-flex items-center rounded-full border border-border bg-muted/60 px-3 py-1 text-xs text-muted-foreground mb-6">
                        <span className="font-medium text-foreground">Point of sale for retail</span>
                        <Separator orientation="vertical" className="mx-2 h-3" />
                        <span>Built for in-store checkout</span>
                    </div>

                    <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl text-balance">
                        Make every checkout feel simple.
                    </h1>

                    <p className="mt-6 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed text-balance">
                        G-POS helps cashiers find products, build orders, and take payment in one straightforward point-of-sale workflow—so your team can keep the line moving and customers on their way.
                    </p>

                    <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-xs sm:max-w-none">
                        <Button render={<Link href="/login" />} size="lg" className="h-10 px-6 font-medium text-xs w-full sm:w-auto">
                            <Monitor className="h-3.5 w-3.5" />
                            Terminal login
                        </Button>

                        <Button render={<Link href="/login" />} variant="outline" size="lg" className="h-10 px-6 font-medium text-xs w-full sm:w-auto">
                            <KeyRound className="h-3.5 w-3.5" />
                            Back-office login
                        </Button>
                    </div>

                    <div id="features" className="mt-20 w-full scroll-mt-24 text-left">
                        <div className="mb-6 text-center">
                            <h2 className="text-2xl font-semibold tracking-tight">From product lookup to completed sale</h2>
                            <p className="mt-2 text-sm text-muted-foreground">Practical tools for the cashier counter and the people managing your store.</p>
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            <Card className="shadow-none border-border bg-card">
                                <CardHeader className="space-y-1 pb-2">
                                    <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center mb-2 text-foreground">
                                        <Search className="h-4 w-4" />
                                    </div>
                                    <CardTitle className="text-sm font-semibold">Find products fast</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-xs text-muted-foreground leading-normal">
                                        Search by product name or SKU, or browse by category to add items to a sale.
                                    </CardDescription>
                                </CardContent>
                            </Card>

                            <Card className="shadow-none border-border bg-card">
                                <CardHeader className="space-y-1 pb-2">
                                    <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center mb-2 text-foreground">
                                        <ShoppingBag className="h-4 w-4" />
                                    </div>
                                    <CardTitle className="text-sm font-semibold">A clear checkout</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-xs text-muted-foreground leading-normal">
                                        Build a cart, review the total and tax, and apply discounts before charging.
                                    </CardDescription>
                                </CardContent>
                            </Card>

                            <Card className="shadow-none border-border bg-card">
                                <CardHeader className="space-y-1 pb-2">
                                    <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center mb-2 text-foreground">
                                        <CreditCard className="h-4 w-4" />
                                    </div>
                                    <CardTitle className="text-sm font-semibold">Flexible payment options</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-xs text-muted-foreground leading-normal">
                                        Select cash, card, or QR tender from the payment screen.
                                    </CardDescription>
                                </CardContent>
                            </Card>

                            <Card className="shadow-none border-border bg-card">
                                <CardHeader className="space-y-1 pb-2">
                                    <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center mb-2 text-foreground">
                                        <PauseCircle className="h-4 w-4" />
                                    </div>
                                    <CardTitle className="text-sm font-semibold">Park and resume orders</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-xs text-muted-foreground leading-normal">
                                        Hold an open ticket when a customer needs a moment, then recall it when they return.
                                    </CardDescription>
                                </CardContent>
                            </Card>

                            <Card className="shadow-none border-border bg-card">
                                <CardHeader className="space-y-1 pb-2">
                                    <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center mb-2 text-foreground">
                                        <Receipt className="h-4 w-4" />
                                    </div>
                                    <CardTitle className="text-sm font-semibold">A confident closeout</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-xs text-muted-foreground leading-normal">
                                        Confirm completed sales, review receipt details, and see change due at a glance.
                                    </CardDescription>
                                </CardContent>
                            </Card>

                            <Card className="shadow-none border-border bg-card">
                                <CardHeader className="space-y-1 pb-2">
                                    <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center mb-2 text-foreground">
                                        <BarChart3 className="h-4 w-4" />
                                    </div>
                                    <CardTitle className="text-sm font-semibold">Store performance at a glance</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <CardDescription className="text-xs text-muted-foreground leading-normal">
                                        Managers can review sales metrics, recent orders, and top-selling products in the back office.
                                    </CardDescription>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-border/40 py-6 md:py-0">
                <div className="container max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 md:h-16 text-xs text-muted-foreground">
                    <p className="text-center md:text-left leading-loose">
                        Straightforward checkout for your retail team.
                    </p>
                    <p className="text-center md:text-right font-mono text-[11px]">
                        G-POS &bull; Point of sale &bull; {new Date().getFullYear()}
                    </p>
                </div>
            </footer>
        </div>
    );
}
