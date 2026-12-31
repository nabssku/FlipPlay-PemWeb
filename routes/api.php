<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\KoleksiController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\PenggunaController;
use App\Http\Controllers\ReviewController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| PUBLIC ROUTES (tidak butuh token)
|--------------------------------------------------------------------------
*/
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Katalog FlipPlay boleh dibaca tanpa login
Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/{media}', [MediaController::class, 'show']);

// Review media boleh dibaca tanpa login
Route::get('/media/{media}/reviews', [ReviewController::class, 'index']);

/*
|--------------------------------------------------------------------------
| PROTECTED ROUTES (wajib token JWT -> auth:api)
|--------------------------------------------------------------------------
| Request tanpa token / token tidak valid / token sudah logout => 401
*/
Route::middleware('auth:api')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Review: tulis, ubah, hapus wajib login (pemilik dicek di controller)
    Route::post('/media/{media}/reviews', [ReviewController::class, 'store']);
    Route::put('/reviews/{review}', [ReviewController::class, 'update']);
    Route::delete('/reviews/{review}', [ReviewController::class, 'destroy']);

    // user & creator: koleksi media milik AKUN yang sedang login (dari token)
    Route::get('koleksi', [KoleksiController::class, 'index']);
    Route::post('koleksi', [KoleksiController::class, 'store']);
    Route::delete('koleksi/{media}', [KoleksiController::class, 'destroy']);

    // user & creator: kelola pengguna dan koleksi media (data lama Modul 4/5)
    Route::get('penggunas', [PenggunaController::class, 'index']);
    Route::post('penggunas', [PenggunaController::class, 'store']);
    Route::get('penggunas/{pengguna}', [PenggunaController::class, 'show']);
    Route::get('penggunas/{pengguna}/koleksi', [PenggunaController::class, 'koleksi']);
    Route::post('penggunas/{pengguna}/koleksi', [PenggunaController::class, 'addToKoleksi']);
    Route::delete('penggunas/{pengguna}/koleksi/{media}', [PenggunaController::class, 'removeFromKoleksi']);

    /*
    |----------------------------------------------------------------------
    | CREATOR STUDIO (hanya role creator -> role:creator)
    |----------------------------------------------------------------------
    | Area pengelolaan konten. SELURUH endpoint di group ini (termasuk
    | index & show) hanya bisa diakses role creator.
    | Role user yang mencoba endpoint ini => 403.
    */
    Route::middleware('role:creator')->prefix('creator')->group(function () {
        Route::apiResource('media', MediaController::class)->parameters(['media' => 'media']);
    });

    // Endpoint CRUD Modul 4 tetap ada di /api/media, kini diproteksi creator.
    Route::middleware('role:creator')->group(function () {
        Route::post('/media', [MediaController::class, 'store']);
        Route::put('/media/{media}', [MediaController::class, 'update']);
        Route::patch('/media/{media}', [MediaController::class, 'update']);
        Route::delete('/media/{media}', [MediaController::class, 'destroy']);
    });
});
