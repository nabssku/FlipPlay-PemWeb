<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'release_year' => $this->release_year,
            'creator' => $this->creator,
            'genre' => $this->genre,
            'thumbnail_path' => $this->thumbnail_path,
            // URL publik yang bisa langsung dibuka di browser
            'thumbnail_url' => $this->thumbnail_path ? asset('storage/' . $this->thumbnail_path) : null,
            'details' => ($this->type === 'movie' ? '[Movie] ' : '[Song] ')
                . "{$this->title} ({$this->release_year}) - "
                . ($this->type === 'movie' ? 'Sutradara' : 'Artis') . ": {$this->creator}",
            'penggunas' => PenggunaResource::collection($this->whenLoaded('penggunas')),
            'created_at' => $this->created_at,
        ];
    }
}
