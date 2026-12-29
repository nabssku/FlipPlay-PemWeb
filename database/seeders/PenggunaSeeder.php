<?php

namespace Database\Seeders;

use App\Models\Pengguna;
use Illuminate\Database\Seeder;

class PenggunaSeeder extends Seeder
{
    public function run(): void
    {
        Pengguna::create(['name' => 'Nabil', 'email' => 'nabil@example.com']);
        Pengguna::create(['name' => 'Yola', 'email' => 'yola@example.com']);
    }
}
