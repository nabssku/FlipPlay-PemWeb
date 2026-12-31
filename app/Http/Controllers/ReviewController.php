<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\Review;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Review media FlipPlay.
 * - GET    /api/media/{media}/reviews  publik, siapa saja boleh melihat
 * - POST   /api/media/{media}/reviews  wajib login, satu review per media per pengguna
 * - PUT    /api/reviews/{review}       wajib login, hanya pemilik
 * - DELETE /api/reviews/{review}       wajib login, hanya pemilik
 * Identitas pengguna selalu dari token JWT, bukan dari body.
 */
class ReviewController extends Controller
{
    // GET /api/media/{media}/reviews
    public function index(Media $media)
    {
        $reviews = $media->reviews()
            ->with('user:id,name')
            ->latest()
            ->get()
            ->map(fn (Review $review) => $this->present($review));

        return response()->json(['data' => $reviews]);
    }

    // POST /api/media/{media}/reviews  body: {"content": "..."}
    public function store(Request $request, Media $media): JsonResponse
    {
        $content = $this->clean($request);
        if ($invalid = $this->invalidContent($content)) {
            return $invalid;
        }

        $userId = $request->user()->id;

        if ($media->reviews()->where('user_id', $userId)->exists()) {
            return response()->json(['message' => 'Kamu sudah punya review untuk media ini.'], 409);
        }

        try {
            $review = Review::create([
                'user_id' => $userId,
                'media_id' => $media->id,
                'content' => $content,
            ]);
        } catch (QueryException $e) {
            // Unique constraint (user_id, media_id) menjaga saat ada permintaan bersamaan.
            if ($media->reviews()->where('user_id', $userId)->exists()) {
                return response()->json(['message' => 'Kamu sudah punya review untuk media ini.'], 409);
            }
            throw $e;
        }

        $review->load('user:id,name');

        return response()->json([
            'message' => 'Review berhasil ditambahkan.',
            'data' => $this->present($review),
        ], 201);
    }

    // PUT /api/reviews/{review}  body: {"content": "..."}
    public function update(Request $request, Review $review): JsonResponse
    {
        if ($review->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Kamu hanya bisa mengubah review milikmu sendiri.'], 403);
        }

        $content = $this->clean($request);
        if ($invalid = $this->invalidContent($content)) {
            return $invalid;
        }

        $review->update(['content' => $content]);
        $review->load('user:id,name');

        return response()->json([
            'message' => 'Review berhasil diperbarui.',
            'data' => $this->present($review),
        ]);
    }

    // DELETE /api/reviews/{review}
    public function destroy(Request $request, Review $review): JsonResponse
    {
        if ($review->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Kamu hanya bisa menghapus review milikmu sendiri.'], 403);
        }

        $review->delete();

        return response()->json(['message' => 'Review berhasil dihapus.']);
    }

    /** Spasi di awal dan akhir dipangkas sebelum panjangnya dihitung. */
    private function clean(Request $request): string
    {
        return trim((string) $request->input('content', ''));
    }

    /** 400 kalau isi kosong / kurang dari 10 / lebih dari 500 karakter. */
    private function invalidContent(string $content): ?JsonResponse
    {
        $errors = [];

        if ($content === '') {
            $errors[] = 'Isi review wajib diisi.';
        } else {
            $length = mb_strlen($content);
            if ($length < 10) {
                $errors[] = 'Isi review minimal 10 karakter.';
            }
            if ($length > 500) {
                $errors[] = 'Isi review maksimal 500 karakter.';
            }
        }

        if ($errors === []) {
            return null;
        }

        return response()->json([
            'message' => $errors[0],
            'errors' => ['content' => $errors],
        ], 400);
    }

    private function present(Review $review): array
    {
        return [
            'id' => $review->id,
            'media_id' => $review->media_id,
            'user_id' => $review->user_id,
            'user_name' => $review->user?->name,
            'content' => $review->content,
            'created_at' => $review->created_at,
            'updated_at' => $review->updated_at,
        ];
    }
}
