<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Koleksi milik AKUN yang sedang login (tabel users).
     * Tabel lama `koleksi` (penggunas x media) tetap ada untuk endpoint /api/penggunas/{id}/koleksi.
     */
    public function up(): void
    {
        Schema::create('koleksi_user', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('media_id')->constrained('media')->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['user_id', 'media_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('koleksi_user');
    }
};
