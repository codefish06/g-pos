<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminUser
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login')->withErrors(['email' => 'Please log in to continue.']);
        }

        if (! $user->canAccessAdminPanel()) {
            return redirect()->route('pos.terminal')->with('warning', 'Access restricted to administrators and managers.');
        }

        return $next($request);
    }
}
