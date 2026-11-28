import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    Command,
    ArrowRight,
    KeyRound,
    CreditCard,
    BarChart3,
    Shield,
    Layers,
    Monitor,
    ChevronRight,
} from 'lucide-react';

export default function Home({ user, appName = 'G-POS' }) {
    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
            <Head title="Point of Sale — Minimalist Retail System" />

            {/* Header */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-14 max-w-screen-2xl items-center justify-between px-6 mx-auto">
                    <div className="flex items-center gap-2">
                        <Link href="/" className="flex items-center space-x-2 font-bold tracking-tight">
                            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                                <Command className="h-3.5 w-3.5" />
                            </div>
                            <span className="text-sm font-semibold">{appName}</span>
                        </Link>
                        <Badge variant="outline" className="hidden sm:inline-flex text-[10px] font-mono ml-1 py-0 px-1.5 text-muted-foreground">
                            v1.0.0
                        </Badge>
                    </div>

                    <nav className="flex items-center gap-2">
                        {user ? (
                            <div className="flex items-center gap-2">
                                <Button asChild size="sm" variant="default" className="text-xs h-8">
                                    <Link href="/pos">
                                        <Monitor className="h-3.5 w-3.5 mr-1" />
                                        Terminal
                                    </Link>
                                </Button>
                                {user.role === 'admin' && (
                                    <Button asChild size="sm" variant="outline" className="text-xs h-8">
                                        <Link href="/admin/dashboard">
                                            Back-office
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Button asChild variant="ghost" size="sm" className="text-xs h-8 text-muted-foreground hover:text-foreground">
                                    <Link href="/login">Documentation</Link>
                                </Button>
                                <Button asChild size="sm" variant="default" className="text-xs h-8">
                                    <Link href="/login">
                                        Sign In
                                        <ArrowRight className="h-3 w-3 ml-1" />
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <main className="flex-1">
                <section className="container max-w-screen-xl mx-auto px-6 py-16 md:py-24 lg:py-32 flex flex-col items-center text-center">
                    <div className="inline-flex items-center rounded-full border border-border bg-muted/60 px-3 py-1 text-xs text-muted-foreground mb-6">
                        <span className="font-medium text-foreground">Inertia.js + React</span>
                        <Separator orientation="vertical" className="mx-2 h-3" />
                        <span>Styled with shadcn/ui</span>
                        <ChevronRight className="h-3 w-3 ml-1" />
                    </div>

                    <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl max-w-4xl text-balance">
                        The modern, open foundation for retail point-of-sale.
                    </h1>

                    <p className="mt-6 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed text-balance">
                        Designed with shadcn/ui components, Tailwind CSS v4, and Laravel 12. Built for split-second cashier logins, real-time ticket checkout, and back-office store metrics.
                    </p>

                    <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-xs sm:max-w-none">
                        <Button asChild size="lg" className="h-10 px-6 font-medium text-xs w-full sm:w-auto">
                            <Link href="/login">
                                Open Cashier PIN Pad
                                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                            </Link>
                        </Button>

                        <Button asChild variant="outline" size="lg" className="h-10 px-6 font-medium text-xs w-full sm:w-auto">
                            <Link href="/login">
                                <KeyRound className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                                Back-office Portal
                            </Link>
                        </Button>
                    </div>

                    {/* Feature Cards Grid (Official shadcn minimalist style) */}
                    <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full text-left">
                        <Card className="shadow-none border-border bg-card">
                            <CardHeader className="space-y-1 pb-2">
                                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center mb-2 text-foreground">
                                    <KeyRound className="h-4 w-4" />
                                </div>
                                <CardTitle className="text-sm font-semibold">Touch PIN Pad</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="text-xs text-muted-foreground leading-normal">
                                    Numeric keypad designed for high-throughput retail registers with 4-digit rapid unlocking.
                                </CardDescription>
                            </CardContent>
                        </Card>

                        <Card className="shadow-none border-border bg-card">
                            <CardHeader className="space-y-1 pb-2">
                                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center mb-2 text-foreground">
                                    <CreditCard className="h-4 w-4" />
                                </div>
                                <CardTitle className="text-sm font-semibold">Multi-tender</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="text-xs text-muted-foreground leading-normal">
                                    Integrated support for quick cash bill denominations, change calculations, and EMV terminals.
                                </CardDescription>
                            </CardContent>
                        </Card>

                        <Card className="shadow-none border-border bg-card">
                            <CardHeader className="space-y-1 pb-2">
                                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center mb-2 text-foreground">
                                    <BarChart3 className="h-4 w-4" />
                                </div>
                                <CardTitle className="text-sm font-semibold">Store Telemetry</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="text-xs text-muted-foreground leading-normal">
                                    Continuous synchronization of ticket revenues, top inventory sellers, and register audit trails.
                                </CardDescription>
                            </CardContent>
                        </Card>

                        <Card className="shadow-none border-border bg-card">
                            <CardHeader className="space-y-1 pb-2">
                                <div className="h-8 w-8 rounded-md bg-muted flex items-center justify-center mb-2 text-foreground">
                                    <Shield className="h-4 w-4" />
                                </div>
                                <CardTitle className="text-sm font-semibold">Role Security</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="text-xs text-muted-foreground leading-normal">
                                    Granular authorization policies separating front-counter cashiers from manager back-office panels.
                                </CardDescription>
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-border/40 py-6 md:py-0">
                <div className="container max-w-screen-xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 md:h-16 text-xs text-muted-foreground">
                    <p className="text-center md:text-left leading-loose">
                        Built with{' '}
                        <span className="font-medium underline underline-offset-4 text-foreground">Laravel</span>,{' '}
                        <span className="font-medium underline underline-offset-4 text-foreground">Inertia.js</span>, and{' '}
                        <span className="font-medium underline underline-offset-4 text-foreground">shadcn/ui</span>.
                    </p>
                    <p className="text-center md:text-right font-mono text-[11px]">
                        G-POS Terminal Platform &bull; {new Date().getFullYear()}
                    </p>
                </div>
            </footer>
        </div>
    );
}
