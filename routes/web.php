<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Pos\CheckoutController;
use App\Http\Controllers\Pos\PosController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
*/

// Home Page
Route::get('/', function () {
    return Inertia\Inertia::render('Home', [
        'user' => Auth::user(),
        'appName' => config('app.name', 'G-POS'),
    ]);
})->name('home');

// Guest Authentication Routes
Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'showLoginForm'])->name('login');
    Route::post('/login/credentials', [LoginController::class, 'loginWithCredentials'])->name('login.credentials');
    Route::post('/login/pin', [LoginController::class, 'loginWithPin'])->name('login.pin');
});

// Authenticated Routes
Route::middleware('auth')->group(function () {
    Route::post('/logout', [LoginController::class, 'logout'])->name('logout');

    // POS Cashier Terminal
    Route::get('/pos', [PosController::class, 'index'])->name('pos.terminal');
    Route::post('/pos/checkout', CheckoutController::class)->name('pos.checkout');

    // Admin & Manager Back-office
    Route::middleware('admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    });
});
