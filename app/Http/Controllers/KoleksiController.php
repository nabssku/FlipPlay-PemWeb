<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Koleksi media milik akun yang sedang login (dari token JWT).
 * Tidak ada parameter user_id di URL: pengguna hanya bisa melihat/mengubah
 * koleksinya sendiri. Role user dan creator sama-sama boleh.
 */
class KoleksiController extends Controller
{
    // GET /api/koleksi
    public function index(Request $request)
    {
        return MediaResource::collection($request->user()->koleksi()->get());
    }

    // POST /api/koleksi  body: {"media_id": 1}
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'media_id' => 'required|integer|exists:media,id',
        ]);

        $user = $request->user();

        return DB::transaction(function () use ($user, $data) {
            if ($user->koleksi()->where('media.id', $data['media_id'])->exists()) {
                return response()->json([
                    'message' => 'Media sudah ada di koleksi kamu.',
                ], 409);
            }

            $user->koleksi()->attach($data['media_id']);
            $media = Media::find($data['media_id']);

            return response()->json([
                'message' => "'{$media->title}' berhasil ditambahkan ke koleksi.",
                'data' => new MediaResource($media),
            ], 201);
        });
    }

    // DELETE /api/koleksi/{media}
    public function destroy(Request $request, Media $media): JsonResponse
    {
        if ($request->user()->koleksi()->detach($media->id) === 0) {
            return response()->json([
                'message' => 'Media tidak ada di koleksi kamu.',
            ], 404);
        }

        return response()->json(['message' => "'{$media->title}' dihapus dari koleksi."]);
    }
}
