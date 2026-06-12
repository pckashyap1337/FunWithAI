<?php

namespace App\Providers;

use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        config([
            'session.driver' => env('SESSION_DRIVER', 'file'),
            'cache.default' => env('CACHE_STORE', 'file'),
            'queue.default' => env('QUEUE_CONNECTION', 'sync'),
            'queue.failed.driver' => env('QUEUE_FAILED_DRIVER', 'file'),
        ]);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);
    }
}
