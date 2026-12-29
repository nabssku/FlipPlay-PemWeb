<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    /**
     * Akun role creator HANYA dibuat lewat seeder ini.
     * Register API selalu menghasilkan role 'user'.
     */
    public function run(): void
    {
        $creator = User::firstOrNew(['email' => 'creator@flipplay.test']);
        $creator->name = 'Creator Studio';
        $creator->password = 'creator123';
        $creator->role = 'creator'; // di-set langsung, bukan lewat $fillable
        $creator->save();
    }
}
