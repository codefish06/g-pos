<?php

namespace App\Http\Controllers\Auth;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class LoginController extends Controller
{
    /**
     * Display the hybrid POS login interface.
     */
    public function showLoginForm(): Response|RedirectResponse
    {
        if (Auth::check()) {
            /** @var User $user */
            $user = Auth::user();

            return $user->canAccessAdminPanel()
                ? redirect()->route('admin.dashboard')
                : redirect()->route('pos.terminal');
        }

        $cashiers = User::query()
            ->where('is_active', true)
            ->where('role', UserRole::Cashier)
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return Inertia::render('Auth/Login', [
            'cashiers' => $cashiers,
            'heading' => 'Cashier PIN Pad',
            'subheading' => 'Admin / Back-office',
        ]);
    }

    /**
     * Authenticate via email & password (standard / back-office).
     */
    public function loginWithCredentials(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['nullable', 'boolean'],
        ]);

        $throttleKey = Str::transliterate(Str::lower($validated['email']).'|'.$request->ip());

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return back()->withInput($request->only('email', 'remember'))->withErrors([
                'email' => trans('auth.throttle', [
                    'seconds' => $seconds,
                    'minutes' => ceil($seconds / 60),
                ]),
            ]);
        }

        $remember = (bool) ($validated['remember'] ?? false);

        if (! Auth::attempt(['email' => $validated['email'], 'password' => $validated['password'], 'is_active' => true], $remember)) {
            RateLimiter::hit($throttleKey);

            return back()->withInput($request->only('email', 'remember'))->withErrors([
                'email' => trans('auth.failed'),
            ]);
        }

        RateLimiter::clear($throttleKey);
        $request->session()->regenerate();

        /** @var User $user */
        $user = Auth::user();

        return $user->canAccessAdminPanel()
            ? redirect()->intended(route('admin.dashboard'))
            : redirect()->intended(route('pos.terminal'));
    }

    /**
     * Authenticate cashier quickly via PIN code.
     */
    public function loginWithPin(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'pin' => ['required', 'string', 'min:4', 'max:8'],
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
        ]);

        $throttleKey = 'pin_login|'.$request->ip();

        if (RateLimiter::tooManyAttempts($throttleKey, 5)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return back()->withInput()->withErrors([
                'pin' => trans('auth.throttle', [
                    'seconds' => $seconds,
                    'minutes' => ceil($seconds / 60),
                ]),
            ]);
        }

        $matchedUser = null;

        if (! empty($validated['user_id'])) {
            $candidate = User::query()
                ->where('id', $validated['user_id'])
                ->where('is_active', true)
                ->first();

            if ($candidate && $candidate->pin_code && Hash::check($validated['pin'], $candidate->pin_code)) {
                $matchedUser = $candidate;
            }
        } else {
            // Find active user with matching PIN code
            $matchedUser = User::query()
                ->where('is_active', true)
                ->whereNotNull('pin_code')
                ->get()
                ->first(function (User $user) use ($validated) {
                    return Hash::check($validated['pin'], $user->pin_code);
                });
        }

        if (! $matchedUser) {
            RateLimiter::hit($throttleKey);

            return back()->withInput()->withErrors([
                'pin' => 'Incorrect PIN code. Please verify and try again.',
            ]);
        }

        RateLimiter::clear($throttleKey);
        Auth::login($matchedUser);
        $request->session()->regenerate();

        return $matchedUser->canAccessAdminPanel()
            ? redirect()->intended(route('admin.dashboard'))
            : redirect()->intended(route('pos.terminal'));
    }

    /**
     * Log out current user and terminate session.
     */
    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login')->with('status', 'You have been logged out successfully.');
    }
}
