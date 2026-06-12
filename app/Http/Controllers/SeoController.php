<?php

namespace App\Http\Controllers;

use App\Services\YouTubeService;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Str;

class SeoController extends Controller
{
    public function video(string $videoId, YouTubeService $youTube): View
    {
        $data = $youTube->watchData($videoId);

        abort_if(! $data, 404);

        $video = $data['currentVideo'];
        $title = $video['title'].' | Fun with AI';
        $description = $this->description($video['summary'] ?? null, 'Watch this Fun with AI video with Chintu aur Mastipur stories, funny AI shorts, and animated entertainment.');

        return view('seo.video', [
            'channel' => $data['channel'],
            'video' => $video,
            'relatedVideos' => collect($data['videos'])
                ->reject(fn ($item) => ($item['videoId'] ?? null) === $videoId)
                ->take(8)
                ->values()
                ->all(),
            'title' => $title,
            'description' => $description,
            'canonicalUrl' => route('seo.videos.show', $videoId),
            'watchUrl' => route('watch.show', $videoId),
        ]);
    }

    public function playlist(string $playlistId, YouTubeService $youTube): View
    {
        $data = $youTube->playlistData($playlistId);

        abort_if(! $data, 404);

        $playlist = $data['playlist'];
        $title = $playlist['title'].' playlist | Fun with AI';
        $description = $this->description($playlist['description'] ?? null, 'Explore this Fun with AI playlist with AI animated stories, funny shorts, and family-friendly entertainment.');

        return view('seo.playlist', [
            'channel' => $data['channel'],
            'playlist' => $playlist,
            'videos' => $data['videos'],
            'title' => $title,
            'description' => $description,
            'canonicalUrl' => route('seo.playlists.show', $playlistId),
            'playlistUrl' => route('playlists.show', $playlistId),
        ]);
    }

    private function description(?string $text, string $fallback): string
    {
        return Str::limit(trim((string) $text) ?: $fallback, 155);
    }
}
