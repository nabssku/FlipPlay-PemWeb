<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    use HasFactory;

    protected $table = 'media';

    protected $fillable = ['title', 'type', 'release_year', 'creator', 'genre', 'thumbnail_path'];

    protected $casts = ['release_year' => 'integer'];

    public function penggunas(): BelongsToMany
    {
        return $this->belongsToMany(Pengguna::class, 'koleksi')->withTimestamps();
    }

    public function scopeSearch(Builder $query, ?string $keyword): Builder
    {
        return $keyword ? $query->where('title', 'like', "%{$keyword}%") : $query;
    }
}
