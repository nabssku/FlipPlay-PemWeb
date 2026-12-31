<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    private function makeMedia(string $title = 'Film Uji'): Media
    {
        return Media::create([
            'title' => $title,
            'type' => 'movie',
            'release_year' => 2024,
            'creator' => 'Sutradara Uji',
        ]);
    }

    private function makeUser(string $email = 'a@flipplay.test'): User
    {
        return User::create([
            'name' => 'Pengguna ' . $email,
            'email' => $email,
            'password' => 'rahasia123',
        ]);
    }

    private function token(User $user): array
    {
        $token = auth('api')->login($user);

        return ['Authorization' => 'Bearer ' . $token, 'Accept' => 'application/json'];
    }

    public function test_isi_10_dan_500_diterima_9_dan_501_ditolak(): void
    {
        $media = $this->makeMedia();
        $user = $this->makeUser();

        $this->withHeaders($this->token($user))
            ->postJson("/api/media/{$media->id}/reviews", ['content' => str_repeat('a', 9)])
            ->assertStatus(400);

        $this->withHeaders($this->token($user))
            ->postJson("/api/media/{$media->id}/reviews", ['content' => str_repeat('a', 501)])
            ->assertStatus(400);

        $this->withHeaders($this->token($user))
            ->postJson("/api/media/{$media->id}/reviews", ['content' => str_repeat('a', 10)])
            ->assertStatus(201);

        // 500 karakter dipangkas spasinya dulu, jadi pas 500 setelah trim
        $media2 = $this->makeMedia('Film Kedua');
        $this->withHeaders($this->token($user))
            ->postJson("/api/media/{$media2->id}/reviews", ['content' => '  ' . str_repeat('b', 500) . '  '])
            ->assertStatus(201);

        $this->assertDatabaseHas('reviews', ['media_id' => $media2->id, 'content' => str_repeat('b', 500)]);
    }

    public function test_kosong_dan_hanya_spasi_ditolak_backend(): void
    {
        $media = $this->makeMedia();
        $headers = $this->token($this->makeUser());

        $this->withHeaders($headers)
            ->postJson("/api/media/{$media->id}/reviews", ['content' => ''])
            ->assertStatus(400);

        $this->withHeaders($headers)
            ->postJson("/api/media/{$media->id}/reviews", ['content' => '          '])
            ->assertStatus(400);

        $this->withHeaders($headers)
            ->postJson("/api/media/{$media->id}/reviews", [])
            ->assertStatus(400);

        // "   abcdefghij   " -> setelah trim 10 karakter -> diterima, tersimpan tanpa spasi
        $this->withHeaders($headers)
            ->postJson("/api/media/{$media->id}/reviews", ['content' => '   abcdefghij   '])
            ->assertStatus(201);

        $this->assertDatabaseHas('reviews', ['media_id' => $media->id, 'content' => 'abcdefghij']);
    }

    public function test_review_kedua_pengguna_sama_ditolak_409(): void
    {
        $media = $this->makeMedia();
        $headers = $this->token($this->makeUser());

        $this->withHeaders($headers)
            ->postJson("/api/media/{$media->id}/reviews", ['content' => 'Review pertama saya.'])
            ->assertStatus(201);

        $this->withHeaders($headers)
            ->postJson("/api/media/{$media->id}/reviews", ['content' => 'Review kedua saya.'])
            ->assertStatus(409);

        $this->assertSame(1, Review::where('media_id', $media->id)->count());
    }

    public function test_semua_pengguna_bisa_melihat_review_beserta_nama(): void
    {
        $media = $this->makeMedia();
        $user = $this->makeUser();
        $user->update(['name' => 'Sinta']);

        $this->withHeaders($this->token($user))
            ->postJson("/api/media/{$media->id}/reviews", ['content' => 'Filmnya seru sekali!'])
            ->assertStatus(201);

        // tanpa token tetap boleh
        $this->getJson("/api/media/{$media->id}/reviews")
            ->assertOk()
            ->assertJsonPath('data.0.content', 'Filmnya seru sekali!')
            ->assertJsonPath('data.0.user_name', 'Sinta');
    }

    public function test_tanpa_login_ditolak_401(): void
    {
        $media = $this->makeMedia();
        $review = Review::create(['user_id' => $this->makeUser()->id, 'media_id' => $media->id, 'content' => 'Review milik orang lain.']);

        $this->postJson("/api/media/{$media->id}/reviews", ['content' => 'Coba tanpa login.'])->assertStatus(401);
        $this->putJson("/api/reviews/{$review->id}", ['content' => 'Coba ubah tanpa login.'])->assertStatus(401);
        $this->deleteJson("/api/reviews/{$review->id}")->assertStatus(401);
    }

    public function test_pengguna_lain_tidak_bisa_ubah_atau_hapus_403(): void
    {
        $media = $this->makeMedia();
        $owner = $this->makeUser('owner@flipplay.test');
        $other = $this->makeUser('other@flipplay.test');

        $review = Review::create(['user_id' => $owner->id, 'media_id' => $media->id, 'content' => 'Review asli pemilik.']);

        $this->withHeaders($this->token($other))
            ->putJson("/api/reviews/{$review->id}", ['content' => 'Mau kuambil alih.'])
            ->assertStatus(403);

        $this->withHeaders($this->token($other))
            ->deleteJson("/api/reviews/{$review->id}")
            ->assertStatus(403);

        $this->assertDatabaseHas('reviews', ['id' => $review->id, 'content' => 'Review asli pemilik.']);
    }

    public function test_pemilik_bisa_ubah_updated_at_berubah_created_at_tetap(): void
    {
        $media = $this->makeMedia();
        $headers = $this->token($this->makeUser());

        $id = $this->withHeaders($headers)
            ->postJson("/api/media/{$media->id}/reviews", ['content' => 'Isi review awal.'])
            ->assertStatus(201)
            ->json('data.id');

        $before = Review::findOrFail($id);
        $createdAt = $before->created_at->toDateTimeString();

        $this->travel(5)->minutes();

        $this->withHeaders($headers)
            ->putJson("/api/reviews/{$id}", ['content' => 'Isi review setelah diubah.'])
            ->assertOk()
            ->assertJsonPath('data.content', 'Isi review setelah diubah.');

        $after = Review::findOrFail($id);
        $this->assertSame('Isi review setelah diubah.', $after->content);
        $this->assertSame($createdAt, $after->created_at->toDateTimeString());
        $this->assertTrue($after->updated_at->gt($before->created_at));

        // validasi juga berlaku saat ubah
        $this->withHeaders($headers)->putJson("/api/reviews/{$id}", ['content' => 'pendek'])->assertStatus(400);
        $this->withHeaders($headers)->putJson("/api/reviews/{$id}", ['content' => '     '])->assertStatus(400);
    }

    public function test_pemilik_bisa_hapus(): void
    {
        $media = $this->makeMedia();
        $headers = $this->token($this->makeUser());

        $id = $this->withHeaders($headers)
            ->postJson("/api/media/{$media->id}/reviews", ['content' => 'Review untuk dihapus.'])
            ->json('data.id');

        $this->withHeaders($headers)->deleteJson("/api/reviews/{$id}")->assertOk();
        $this->assertDatabaseMissing('reviews', ['id' => $id]);

        // setelah dihapus, pengguna yang sama boleh menulis review lagi
        $this->withHeaders($headers)
            ->postJson("/api/media/{$media->id}/reviews", ['content' => 'Review baru setelah hapus.'])
            ->assertStatus(201);
    }

    public function test_media_atau_review_tidak_ada_404(): void
    {
        $headers = $this->token($this->makeUser());

        $this->getJson('/api/media/999999/reviews')->assertStatus(404);
        $this->withHeaders($headers)->postJson('/api/media/999999/reviews', ['content' => 'Review di media hilang.'])->assertStatus(404);
        $this->withHeaders($headers)->putJson('/api/reviews/999999', ['content' => 'Review di review hilang.'])->assertStatus(404);
        $this->withHeaders($headers)->deleteJson('/api/reviews/999999')->assertStatus(404);
    }
}
