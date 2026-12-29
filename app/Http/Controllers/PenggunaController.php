<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePenggunaRequest;
use App\Http\Resources\MediaResource;
use App\Http\Resources\PenggunaResource;
use App\Models\Media;
use App\Models\Pengguna;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PenggunaController extends Controller
{
    // GET /api/penggunas
    public function index()
    {
        return PenggunaResource::collection(Pengguna::withCount('media')->get());
    }

    // POST /api/penggunas
    public function store(StorePenggunaRequest $request): JsonResponse
    {
        $pengguna = Pengguna::create($request->validated());

        return (new PenggunaResource($pengguna))->response()->setStatusCode(201);
    }

    // GET /api/penggunas/{pengguna}  (beserta koleksi media)
    public function show(Pengguna $pengguna): PenggunaResource
    {
        return new PenggunaResource($pengguna->load('media'));
    }

    // GET /api/penggunas/{pengguna}/koleksi
    public function koleksi(Pengguna $pengguna)
    {
        return MediaResource::collection($pengguna->media()->get());
    }

    // POST /api/penggunas/{pengguna}/koleksi  body: {"media_id": 1}
    public function addToKoleksi(Request $request, Pengguna $pengguna): JsonResponse
    {
        $data = $request->validate([
            'media_id' => 'required|integer|exists:media,id',
        ]);

        return DB::transaction(function () use ($pengguna, $data) {
            // lock row pengguna supaya request bersamaan tidak menambah duplikat
            Pengguna::whereKey($pengguna->id)->lockForUpdate()->first();

            if ($pengguna->media()->where('media.id', $data['media_id'])->exists()) {
                return response()->json([
                    'message' => 'Media sudah ada di koleksi pengguna ini.',
                ], 409);
            }

            $pengguna->media()->attach($data['media_id']);
            $media = Media::find($data['media_id']);

            return response()->json([
                'message' => "'{$media->title}' berhasil ditambahkan ke koleksi.",
                'data' => new PenggunaResource($pengguna->load('media')),
            ], 201);
        });
    }

    // DELETE /api/penggunas/{pengguna}/koleksi/{media}
    public function removeFromKoleksi(Pengguna $pengguna, Media $media): JsonResponse
    {
        if ($pengguna->media()->detach($media->id) === 0) {
            return response()->json([
                'message' => 'Media tidak ada di koleksi pengguna ini.',
            ], 404);
        }

        return response()->json(['message' => "'{$media->title}' dihapus dari koleksi."]);
    }
}
