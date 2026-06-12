<?php

use App\Http\Controllers\ChintuAurMastipurController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PlaylistController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\WatchController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', HomeController::class)->name('home');
Route::get('/refresh-youtube', [HomeController::class, 'refresh'])->middleware('throttle:6,1')->name('youtube.refresh');
Route::get('/chintu-aur-mastipur', ChintuAurMastipurController::class)->name('chintu-aur-mastipur');
Route::get('/playlists/{playlistId}', [PlaylistController::class, 'show'])
    ->where('playlistId', '[A-Za-z0-9_-]+')
    ->name('playlists.show');
Route::get('/watch/{videoId}', [WatchController::class, 'show'])
    ->where('videoId', '[A-Za-z0-9_-]+')
    ->name('watch.show');
Route::get('/about', fn () => Inertia::render('About'))->name('about');
Route::get('/privacy', fn () => Inertia::render('LegalPage', [
    'kind' => 'Privacy Policy',
    'updatedAt' => 'June 12, 2026',
]))->name('privacy');
Route::get('/terms', fn () => Inertia::render('LegalPage', [
    'kind' => 'Terms of Use',
    'updatedAt' => 'June 12, 2026',
]))->name('terms');
Route::get('/sitemap.xml', function () {
    $urls = [
        ['loc' => url('/'), 'priority' => '1.0'],
        ['loc' => url('/chintu-aur-mastipur'), 'priority' => '0.8'],
        ['loc' => url('/about'), 'priority' => '0.4'],
        ['loc' => url('/privacy'), 'priority' => '0.3'],
        ['loc' => url('/terms'), 'priority' => '0.3'],
    ];

    return response()
        ->view('sitemap', ['urls' => $urls])
        ->header('Content-Type', 'application/xml');
})->name('sitemap');

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
