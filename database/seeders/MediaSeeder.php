<?php

namespace Database\Seeders;

use App\Models\Media;
use Illuminate\Database\Seeder;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        // Data awal sama seperti Modul 3
        Media::create([
            'title' => 'Spider-Man: Across the Spider-Verse',
            'type' => 'movie', 'release_year' => 2023,
            'creator' => 'Joaquim Dos Santos', 'genre' => 'Animation',
        ]);
        Media::create([
            'title' => 'Mengejar Matahari',
            'type' => 'song', 'release_year' => 2004,
            'creator' => 'Ari Lasso', 'genre' => 'Pop',
        ]);
    }
}
