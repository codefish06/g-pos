import React, { useState } from 'react';
import { Head, useForm, usePage, Link } from '@inertiajs/react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Command, Delete, KeyRound, Lock, UserCheck, AlertCircle, CheckCircle } from 'lucide-react';

export default function Login({ cashiers = [] }) {
    const { flash } = usePage().props;
    const [selectedCashier, setSelectedCashier] = useState(null);

    // PIN Pad Form
    const pinForm = useForm({
        pin: '',
        user_id: '',
    });

    // Credentials Form
    const credForm = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handlePinDigit = (digit) => {
        if (pinForm.data.pin.length < 8) {
            pinForm.setData('pin', pinForm.data.pin + digit);
        }
    };

    const handlePinBackspace = () => {
        pinForm.setData('pin', pinForm.data.pin.slice(0, -1));
    };

    const handlePinClear = () => {
        pinForm.setData('pin', '');
    };

    const handlePinSubmit = (e) => {
        e?.preventDefault();
        pinForm.post('/login/pin', {
            onError: () => pinForm.setData('pin', ''),
        });
    };

    const handleCredSubmit = (e) => {
        e.preventDefault();
        credForm.post('/login/credentials');
    };

    const selectCashier = (cashier) => {
        if (selectedCashier?.id === cashier.id) {
            setSelectedCashier(null);
            pinForm.setData('user_id', '');
        } else {
            setSelectedCashier(cashier);
            pinForm.setData('user_id', cashier.id);
        }
    };

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center px-4 py-12">
            <Head title="Sign In — G-POS" />

            {/* Brand Header */}
            <div className="mb-6 flex flex-col items-center text-center space-y-2">
                <Link href="/" className="inline-flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                        <Command className="h-4 w-4" />
                    </div>
                    <span className="font-semibold text-lg tracking-tight">G-POS</span>
                </Link>
            </div>

            {/* Flash Alerts using base shadcn Alert */}
            {flash?.status && (
                <div className="mb-4 max-w-sm sm:max-w-md w-full">
                    <Alert>
                        <CheckCircle className="h-4 w-4 text-primary" />
                        <AlertDescription>{flash.status}</AlertDescription>
                    </Alert>
                </div>
            )}
            {flash?.warning && (
                <div className="mb-4 max-w-sm sm:max-w-md w-full">
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{flash.warning}</AlertDescription>
                    </Alert>
                </div>
            )}

            {/* Authentication Card */}
            <Card className="w-full max-w-sm sm:max-w-md shadow-sm border-border bg-card">
                <CardHeader className="text-center space-y-1.5 pb-4">
                    <CardTitle className="text-2xl font-semibold tracking-tight">
                        Sign in to terminal
                    </CardTitle>
                    <CardDescription className="text-xs text-muted-foreground">
                        Choose your authentication method to begin shift
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                    <Tabs defaultValue="pin" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 mb-4">
                            <TabsTrigger value="pin" className="text-xs gap-1.5">
                                <KeyRound className="h-3.5 w-3.5" />
                                Cashier PIN Pad
                            </TabsTrigger>
                            <TabsTrigger value="credentials" className="text-xs gap-1.5">
                                <Lock className="h-3.5 w-3.5" />
                                Admin / Back-office
                            </TabsTrigger>
                        </TabsList>

                        {/* PIN Pad Form */}
                        <TabsContent value="pin" className="space-y-4 pt-1">
                            {/* Active Cashiers Selector */}
                            {cashiers.length > 0 && (
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                        Select Staff Member
                                    </Label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {cashiers.map((cashier) => (
                                            <Button
                                                key={cashier.id}
                                                type="button"
                                                size="sm"
                                                variant={selectedCashier?.id === cashier.id ? 'default' : 'outline'}
                                                onClick={() => selectCashier(cashier)}
                                                className="text-xs h-7 px-2.5 gap-1 font-normal"
                                            >
                                                <UserCheck className="h-3 w-3" />
                                                {cashier.name}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handlePinSubmit} className="space-y-4">
                                <div className="space-y-1">
                                    <Input
                                        type="password"
                                        readOnly
                                        value={pinForm.data.pin}
                                        placeholder="••••"
                                        className="h-12 text-center text-2xl font-mono tracking-widest bg-background border-input"
                                    />
                                    {pinForm.errors.pin && (
                                        <p className="text-xs text-destructive text-center font-medium mt-1">
                                            {pinForm.errors.pin}
                                        </p>
                                    )}
                                </div>

                                {/* Numeric Keypad Grid */}
                                <div className="grid grid-cols-3 gap-2">
                                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                                        <Button
                                            key={num}
                                            type="button"
                                            variant="outline"
                                            onClick={() => handlePinDigit(num.toString())}
                                            className="h-12 text-lg font-medium"
                                        >
                                            {num}
                                        </Button>
                                    ))}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handlePinClear}
                                        className="h-12 text-xs font-normal text-muted-foreground hover:text-foreground"
                                    >
                                        Clear
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => handlePinDigit('0')}
                                        className="h-12 text-lg font-medium"
                                    >
                                        0
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={handlePinBackspace}
                                        className="h-12 text-muted-foreground hover:text-foreground flex items-center justify-center"
                                    >
                                        <Delete className="h-4 w-4" />
                                    </Button>
                                </div>

                                <Button
                                    type="submit"
                                    variant="default"
                                    disabled={pinForm.processing || pinForm.data.pin.length < 4}
                                    className="w-full h-10 font-medium"
                                >
                                    {pinForm.processing ? 'Verifying PIN...' : 'Unlock Terminal'}
                                </Button>
                            </form>
                        </TabsContent>

                        {/* Email / Password Form */}
                        <TabsContent value="credentials" className="space-y-4 pt-1">
                            <form onSubmit={handleCredSubmit} className="space-y-3.5">
                                <div className="space-y-1.5">
                                    <Label htmlFor="email" className="text-xs">Email</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="name@example.com"
                                        value={credForm.data.email}
                                        onChange={(e) => credForm.setData('email', e.target.value)}
                                        className="h-9"
                                        required
                                    />
                                    {credForm.errors.email && (
                                        <p className="text-xs text-destructive font-medium">{credForm.errors.email}</p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="password" className="text-xs">Password</Label>
                                    <Input
                                        id="password"
                                        type="password"
                                        placeholder="••••••••"
                                        value={credForm.data.password}
                                        onChange={(e) => credForm.setData('password', e.target.value)}
                                        className="h-9"
                                        required
                                    />
                                    {credForm.errors.password && (
                                        <p className="text-xs text-destructive font-medium">{credForm.errors.password}</p>
                                    )}
                                </div>

                                <div className="flex items-center space-x-2 pt-1">
                                    <Checkbox
                                        id="remember"
                                        checked={credForm.data.remember}
                                        onCheckedChange={(checked) => credForm.setData('remember', checked)}
                                    />
                                    <Label htmlFor="remember" className="text-xs font-normal text-muted-foreground cursor-pointer">
                                        Remember this terminal
                                    </Label>
                                </div>

                                <Button
                                    type="submit"
                                    variant="default"
                                    disabled={credForm.processing}
                                    className="w-full h-10 font-medium mt-1"
                                >
                                    {credForm.processing ? 'Signing in...' : 'Sign in with Credentials'}
                                </Button>
                            </form>
                        </TabsContent>
                    </Tabs>
                </CardContent>

                <CardFooter className="flex flex-col space-y-2 text-center text-xs text-muted-foreground pt-0 pb-6">
                    <Separator className="my-2" />
                    <span>Protected by hardware token rate-limiting & session rotation.</span>
                </CardFooter>
            </Card>
        </div>
    );
}
