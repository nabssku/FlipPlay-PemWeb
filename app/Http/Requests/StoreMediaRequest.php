<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        // Validasi file thumbnail: hanya gambar, tipe tertentu, maksimal 10 MB
        $thumbnail = 'nullable|image|mimes:jpg,jpeg,png,webp|max:10240';

        if ($this->isMethod('POST')) {
            return [
                'title' => 'required|string|max:255|unique:media,title',
                'type' => ['required', Rule::in(['movie', 'song'])],
                'release_year' => 'required|integer|min:1888|max:' . (date('Y') + 1),
                'creator' => 'required|string|max:255',
                'genre' => 'nullable|string|max:100',
                'thumbnail' => $thumbnail,
            ];
        }

        // PUT/PATCH: semua field opsional, tapi title tetap unik (kecuali dirinya sendiri)
        $id = $this->route('media')?->id ?? $this->route('media');

        return [
            'title' => ['sometimes', 'required', 'string', 'max:255', Rule::unique('media', 'title')->ignore($id)],
            'type' => ['sometimes', 'required', Rule::in(['movie', 'song'])],
            'release_year' => 'sometimes|required|integer|min:1888|max:' . (date('Y') + 1),
            'creator' => 'sometimes|required|string|max:255',
            'genre' => 'sometimes|nullable|string|max:100',
            'thumbnail' => $thumbnail,
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul konten wajib diisi',
            'title.unique' => 'Judul konten sudah dipakai',
            'type.required' => 'Tipe konten wajib diisi (movie/song)',
            'type.in' => 'Tipe konten harus movie atau song',
            'release_year.required' => 'Tahun rilis wajib diisi',
            'creator.required' => 'Nama creator/sutradara/artis wajib diisi',
            'thumbnail.image' => 'Thumbnail harus berupa gambar',
            'thumbnail.mimes' => 'Thumbnail harus berformat jpg, jpeg, png, atau webp',
            'thumbnail.max' => 'Ukuran thumbnail maksimal 10 MB',
        ];
    }
}
