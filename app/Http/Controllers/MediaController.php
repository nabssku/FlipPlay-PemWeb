<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/**
 * Controller konten FlipPlay.
 * - Lebih dari satu route memakai controller ini:
 *   * /api/media        -> publik untuk index & show (katalog), tulis = creator
 *   * /api/creator/media -> Creator Studio, SELURUH operasi hanya role creator
 */
class MediaController extends Controller
{
    // GET /api/media?search=judul&type=movie
    public function index(Request $request)
    {
        $media = Media::search($request->query('search'))
            ->when($request->query('type'), fn ($q, $type) => $q->where('type', $type))
            ->latest()
            ->get();

        return MediaResource::collection($media);
    }

    // POST /api/media  (creator only, multipart untuk upload thumbnail)
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $data = $request->safe()->except('thumbnail');

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail_path'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    // GET /api/media/{media}
    public function show(Media $media): MediaResource
    {
        return new MediaResource($media->load('penggunas'));
    }

    // PUT/PATCH /api/media/{media}  (creator only)
    public function update(StoreMediaRequest $request, Media $media): MediaResource
    {
        $data = $request->safe()->except('thumbnail');

        if ($request->hasFile('thumbnail')) {
            // hapus file lama supaya tidak menumpuk
            if ($media->thumbnail_path) {
                Storage::disk('public')->delete($media->thumbnail_path);
            }
            $data['thumbnail_path'] = $request->file('thumbnail')->store('thumbnails', 'public');
        }

        $media->update($data);

        return new MediaResource($media);
    }

    // DELETE /api/media/{media}  (creator only)
    public function destroy(Media $media): JsonResponse
    {
        if ($media->thumbnail_path) {
            Storage::disk('public')->delete($media->thumbnail_path);
        }

        $media->delete();

        return response()->json(['message' => 'Konten berhasil dihapus.']);
    }
}
