<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckRole
{
    /**
     * Contoh pemakaian di route: ->middleware('role:creator')
     * Bisa menerima lebih dari satu role: ->middleware('role:creator,admin')
     */
    public function handle(Request $request, Closure $next, string ...$roles)
    {
        if (!in_array($request->user()?->role, $roles, true)) {
            return response()->json(['message' => 'Forbidden: role tidak punya akses'], 403);
        }

        return $next($request);
    }
}
