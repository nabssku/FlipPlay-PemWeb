<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust these settings as needed.
    |
    | To learn more: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
    |
    */

    'paths' => ['api/*', 'storage/*'],

    'allowed_methods' => ['*'],

    // CORS: daftar origin frontend yang boleh memanggil API.
    // Tambahkan origin frontend produksi (mis. domain *.vercel.app) di sini
    // sebelum deploy. Error "blocked by CORS policy" = origin belum masuk daftar ini.
    'allowed_origins' => [
        env('FRONTEND_URL', 'http://127.0.0.1:5500'),
        'http://localhost:5500',
        'http://127.0.0.1:3000',
        'http://localhost:3000',
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];
