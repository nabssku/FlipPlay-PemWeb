<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;

class AuthController extends Controller
{
    // POST /api/auth/register
    public function register(RegisterRequest $request)
    {
        // role TIDAK diambil dari request: selalu memakai nilai default kolom ('user')
        $user = User::create($request->only('name', 'email', 'password'));
        $user->refresh(); // baca nilai default 'role' dari DB sebelum membuat token
        $token = auth('api')->login($user);

        return $this->respond($token, 201);
    }

    // POST /api/auth/login
    public function login(LoginRequest $request)
    {
        if (!$token = auth('api')->attempt($request->only('email', 'password'))) {
            return response()->json(['message' => 'Email atau password salah'], 401);
        }

        return $this->respond($token);
    }

    // GET /api/auth/me
    public function me()
    {
        return response()->json(auth('api')->user());
    }

    // POST /api/auth/logout
    public function logout()
    {
        auth('api')->logout();

        return response()->json(['message' => 'Berhasil logout']);
    }

    private function respond(string $token, int $status = 200)
    {
        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
            'user' => auth('api')->user(),
        ], $status);
    }
}
