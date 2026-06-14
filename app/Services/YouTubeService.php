<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class YouTubeService
{
    private const BASE_URL = 'https://www.googleapis.com/youtube/v3';
    private const HOMEPAGE_CACHE_KEY = 'youtube.homepage.v2';

    public function homepageData(): array
    {
        return Cache::remember(self::HOMEPAGE_CACHE_KEY, now()->addMinutes(45), function () {
            $channel = $this->channel();
            $videos = $channel ? $this->uploads($channel['uploadsPlaylistId']) : [];
            $playlists = $channel ? $this->playlists($channel['id']) : [];
            $chintuPlaylist = collect($playlists)->first(
                fn ($playlist) => Str::lower($playlist['title']) === 'chintu aur mastipur'
            );
            $chintuPlaylistVideos = $chintuPlaylist ? $this->playlistVideos($chintuPlaylist['id']) : [];
            $muniyaPlaylist = collect($playlists)->first(
                fn ($playlist) => Str::lower($playlist['title']) === 'muniya aur kalu'
            );
            $muniyaPlaylistVideos = $muniyaPlaylist ? $this->playlistVideos($muniyaPlaylist['id']) : [];

            return [
                'channel' => $channel,
                'episodes' => array_values(array_filter($videos, fn ($video) => $video['kind'] === 'episode')),
                'videos' => array_values(array_filter($videos, fn ($video) => $video['kind'] === 'video')),
                'chintuEpisodes' => $chintuPlaylistVideos ?: array_values(array_filter($videos, fn ($video) => $this->isChintuMastipurEpisode($video))),
                'muniyaEpisodes' => $muniyaPlaylistVideos ?: array_values(array_filter($videos, fn ($video) => $this->isMuniyaKaluEpisode($video))),
                'featuredChintuVideo' => $chintuPlaylistVideos[0] ?? null,
                'shorts' => array_values(array_filter($videos, fn ($video) => $video['kind'] === 'short')),
                'playlists' => $playlists,
            ];
        });
    }

    public function refreshHomepageData(): void
    {
        Cache::forget(self::HOMEPAGE_CACHE_KEY);
    }

    public function chintuAurMastipurData(): array
    {
        $data = $this->homepageData();

        return [
            'channel' => $data['channel'],
            'episodes' => $data['chintuEpisodes'],
        ];
    }

    public function muniyaAurKaluData(): array
    {
        $data = $this->homepageData();

        return [
            'channel' => $data['channel'],
            'episodes' => $data['muniyaEpisodes'],
        ];
    }

    public function playlistData(string $playlistId, ?string $pageToken = null): ?array
    {
        $pageToken = $pageToken ?: null;
        $cacheKey = 'youtube.playlist.'.md5($playlistId.'|'.($pageToken ?? 'first')).'.v2';

        return Cache::remember($cacheKey, now()->addMinutes(45), function () use ($playlistId, $pageToken) {
            $playlist = $this->playlist($playlistId);

            if (! $playlist) {
                return null;
            }

            $page = $this->playlistVideosPage($playlistId, $pageToken);

            return [
                'channel' => $this->channel(),
                'playlist' => $playlist,
                'videos' => $page['videos'],
                'pagination' => $page['pagination'],
            ];
        });
    }

    public function watchData(string $videoId, ?string $playlistId = null, ?string $source = null): ?array
    {
        $data = $this->homepageData();
        $playlist = null;
        $videos = [];

        if ($playlistId) {
            $playlist = $this->playlist($playlistId);
            $videos = $playlist ? $this->playlistVideos($playlistId) : [];
        }

        if (empty($videos)) {
            $videos = match ($source) {
                'shorts' => $data['shorts'],
                'chintu' => $data['chintuEpisodes'],
                'muniya' => $data['muniyaEpisodes'],
                'videos' => $data['videos'],
                default => array_values(array_merge($data['chintuEpisodes'], $data['muniyaEpisodes'], $data['videos'], $data['shorts'])),
            };
        }

        $currentVideo = collect($videos)->first(fn ($video) => ($video['videoId'] ?? null) === $videoId)
            ?: $this->video($videoId);

        if (! $currentVideo) {
            return null;
        }

        if (! collect($videos)->contains(fn ($video) => ($video['videoId'] ?? null) === $videoId)) {
            array_unshift($videos, $currentVideo);
        }

        $videos = array_merge($videos, $this->fallbackWatchVideos($data, $videoId));

        $videos = collect($videos)
            ->unique(fn ($video) => $video['videoId'] ?? $video['title'])
            ->values()
            ->all();

        return [
            'channel' => $data['channel'],
            'playlist' => $playlist,
            'currentVideo' => $currentVideo,
            'videos' => $videos,
            'source' => $source,
        ];
    }

    private function fallbackWatchVideos(array $data, string $currentVideoId): array
    {
        return collect(array_merge($data['chintuEpisodes'], $data['muniyaEpisodes'], $data['videos'], $data['shorts']))
            ->reject(fn ($video) => ($video['videoId'] ?? null) === $currentVideoId)
            ->unique(fn ($video) => $video['videoId'] ?? $video['title'])
            ->values()
            ->all();
    }

    private function channel(): ?array
    {
        $apiKey = config('services.youtube.api_key');

        if (! $apiKey) {
            return null;
        }

        $response = Http::acceptJson()->get(self::BASE_URL.'/channels', [
            'part' => 'id,snippet,contentDetails,statistics',
            'forHandle' => config('services.youtube.handle'),
            'key' => $apiKey,
        ]);

        if (! $response->successful() || empty($response->json('items.0'))) {
            return null;
        }

        $item = $response->json('items.0');

        return [
            'id' => $item['id'],
            'title' => $item['snippet']['title'] ?? 'Fun With AI',
            'description' => $item['snippet']['description'] ?? null,
            'thumbnail' => $item['snippet']['thumbnails']['high']['url']
                ?? $item['snippet']['thumbnails']['default']['url']
                ?? null,
            'subscriberCount' => $item['statistics']['subscriberCount'] ?? null,
            'videoCount' => $item['statistics']['videoCount'] ?? null,
            'uploadsPlaylistId' => config('services.youtube.uploads_playlist_id')
                ?: ($item['contentDetails']['relatedPlaylists']['uploads'] ?? null),
        ];
    }

    private function uploads(?string $playlistId): array
    {
        $apiKey = config('services.youtube.api_key');

        if (! $apiKey || ! $playlistId) {
            return [];
        }

        $response = Http::acceptJson()->get(self::BASE_URL.'/playlistItems', [
            'part' => 'snippet,contentDetails',
            'playlistId' => $playlistId,
            'maxResults' => 24,
            'key' => $apiKey,
        ]);

        if (! $response->successful()) {
            return [];
        }

        $items = collect($response->json('items', []))
            ->filter(fn ($item) => ($item['snippet']['title'] ?? '') !== 'Private video')
            ->filter(fn ($item) => ($item['snippet']['title'] ?? '') !== 'Deleted video')
            ->values();

        $videoIds = $items
            ->map(fn ($item) => $item['contentDetails']['videoId'] ?? null)
            ->filter()
            ->values();

        $details = $this->videoDetails($videoIds->all());

        return $items->map(function ($item) use ($details) {
            $videoId = $item['contentDetails']['videoId'] ?? '';
            $detail = $details[$videoId] ?? [];
            $durationSeconds = $this->durationToSeconds($detail['contentDetails']['duration'] ?? 'PT0S');
            $title = $item['snippet']['title'] ?? 'Untitled video';

            return [
                'title' => $title,
                'summary' => Str::limit($item['snippet']['description'] ?? '', 135),
                'duration' => $this->formatDuration($durationSeconds),
                'durationSeconds' => $durationSeconds,
                'publishedAt' => $item['snippet']['publishedAt'] ?? null,
                'thumbnail' => $item['snippet']['thumbnails']['maxres']['url']
                    ?? $item['snippet']['thumbnails']['high']['url']
                    ?? $item['snippet']['thumbnails']['medium']['url']
                    ?? null,
                'videoId' => $videoId,
                'kind' => $this->classifyVideo($title, $durationSeconds),
                'viewCount' => $detail['statistics']['viewCount'] ?? null,
                'likeCount' => $detail['statistics']['likeCount'] ?? null,
            ];
        })->all();
    }

    private function playlists(?string $channelId): array
    {
        $apiKey = config('services.youtube.api_key');

        if (! $apiKey || ! $channelId) {
            return [];
        }

        $response = Http::acceptJson()->get(self::BASE_URL.'/playlists', [
            'part' => 'snippet,contentDetails',
            'channelId' => $channelId,
            'maxResults' => 25,
            'key' => $apiKey,
        ]);

        if (! $response->successful()) {
            return [];
        }

        return collect($response->json('items', []))
            ->map(fn ($item) => [
                'id' => $item['id'],
                'title' => $item['snippet']['title'] ?? 'Untitled playlist',
                'description' => Str::limit($item['snippet']['description'] ?? '', 120),
                'thumbnail' => $item['snippet']['thumbnails']['high']['url']
                    ?? $item['snippet']['thumbnails']['medium']['url']
                    ?? $item['snippet']['thumbnails']['default']['url']
                    ?? null,
                'videoCount' => $item['contentDetails']['itemCount'] ?? 0,
                'url' => 'https://www.youtube.com/playlist?list='.$item['id'],
                'internalUrl' => '/playlists/'.$item['id'],
            ])
            ->all();
    }

    private function playlist(string $playlistId): ?array
    {
        $apiKey = config('services.youtube.api_key');

        if (! $apiKey) {
            return null;
        }

        $response = Http::acceptJson()->get(self::BASE_URL.'/playlists', [
            'part' => 'snippet,contentDetails',
            'id' => $playlistId,
            'key' => $apiKey,
        ]);

        if (! $response->successful() || empty($response->json('items.0'))) {
            return null;
        }

        $item = $response->json('items.0');

        return [
            'id' => $item['id'],
            'title' => $item['snippet']['title'] ?? 'Untitled playlist',
            'description' => Str::limit($item['snippet']['description'] ?? '', 220),
            'thumbnail' => $item['snippet']['thumbnails']['maxres']['url']
                ?? $item['snippet']['thumbnails']['high']['url']
                ?? $item['snippet']['thumbnails']['medium']['url']
                ?? $item['snippet']['thumbnails']['default']['url']
                ?? null,
            'videoCount' => $item['contentDetails']['itemCount'] ?? 0,
            'url' => 'https://www.youtube.com/playlist?list='.$item['id'],
            'internalUrl' => '/playlists/'.$item['id'],
        ];
    }

    private function playlistVideos(string $playlistId, int $limit = 50): array
    {
        $apiKey = config('services.youtube.api_key');

        if (! $apiKey) {
            return [];
        }

        $items = collect();
        $pageToken = null;

        do {
            $response = Http::acceptJson()->get(self::BASE_URL.'/playlistItems', [
                'part' => 'snippet,contentDetails',
                'playlistId' => $playlistId,
                'maxResults' => min(50, $limit - $items->count()),
                'pageToken' => $pageToken,
                'key' => $apiKey,
            ]);

            if (! $response->successful()) {
                break;
            }

            $items = $items->merge($response->json('items', []));
            $pageToken = $response->json('nextPageToken');
        } while ($pageToken && $items->count() < $limit);

        $items = $items
            ->filter(fn ($item) => ! in_array($item['snippet']['title'] ?? '', ['Private video', 'Deleted video'], true))
            ->take($limit)
            ->values();

        $videoIds = $items
            ->map(fn ($item) => $item['contentDetails']['videoId'] ?? null)
            ->filter()
            ->values();

        $details = $this->videoDetails($videoIds->all());

        return $items->map(function ($item) use ($details) {
            $videoId = $item['contentDetails']['videoId'] ?? '';
            $detail = $details[$videoId] ?? [];
            $durationSeconds = $this->durationToSeconds($detail['contentDetails']['duration'] ?? 'PT0S');
            $title = $item['snippet']['title'] ?? 'Untitled video';

            return [
                'title' => $title,
                'summary' => Str::limit($item['snippet']['description'] ?? '', 135),
                'duration' => $this->formatDuration($durationSeconds),
                'durationSeconds' => $durationSeconds,
                'publishedAt' => $item['snippet']['publishedAt'] ?? null,
                'thumbnail' => $item['snippet']['thumbnails']['maxres']['url']
                    ?? $item['snippet']['thumbnails']['high']['url']
                    ?? $item['snippet']['thumbnails']['medium']['url']
                    ?? null,
                'videoId' => $videoId,
                'kind' => 'video',
                'viewCount' => $detail['statistics']['viewCount'] ?? null,
                'likeCount' => $detail['statistics']['likeCount'] ?? null,
            ];
        })->all();
    }

    private function playlistVideosPage(string $playlistId, ?string $pageToken = null, int $pageSize = 12): array
    {
        $apiKey = config('services.youtube.api_key');

        if (! $apiKey) {
            return [
                'videos' => [],
                'pagination' => [
                    'currentPageToken' => $pageToken,
                    'nextPageToken' => null,
                    'prevPageToken' => null,
                    'pageSize' => $pageSize,
                ],
            ];
        }

        $response = Http::acceptJson()->get(self::BASE_URL.'/playlistItems', [
            'part' => 'snippet,contentDetails',
            'playlistId' => $playlistId,
            'maxResults' => $pageSize,
            'pageToken' => $pageToken,
            'key' => $apiKey,
        ]);

        if (! $response->successful()) {
            return [
                'videos' => [],
                'pagination' => [
                    'currentPageToken' => $pageToken,
                    'nextPageToken' => null,
                    'prevPageToken' => null,
                    'pageSize' => $pageSize,
                ],
            ];
        }

        $items = collect($response->json('items', []))
            ->filter(fn ($item) => ! in_array($item['snippet']['title'] ?? '', ['Private video', 'Deleted video'], true))
            ->values();

        $videos = $this->mapPlaylistItemsToVideos($items);

        return [
            'videos' => $videos,
            'pagination' => [
                'currentPageToken' => $pageToken,
                'nextPageToken' => $response->json('nextPageToken'),
                'prevPageToken' => $response->json('prevPageToken'),
                'pageSize' => $pageSize,
            ],
        ];
    }

    private function mapPlaylistItemsToVideos($items): array
    {
        $videoIds = $items
            ->map(fn ($item) => $item['contentDetails']['videoId'] ?? null)
            ->filter()
            ->values();

        $details = $this->videoDetails($videoIds->all());

        return $items->map(function ($item) use ($details) {
            $videoId = $item['contentDetails']['videoId'] ?? '';
            $detail = $details[$videoId] ?? [];
            $durationSeconds = $this->durationToSeconds($detail['contentDetails']['duration'] ?? 'PT0S');
            $title = $item['snippet']['title'] ?? 'Untitled video';

            return [
                'title' => $title,
                'summary' => Str::limit($item['snippet']['description'] ?? '', 135),
                'duration' => $this->formatDuration($durationSeconds),
                'durationSeconds' => $durationSeconds,
                'publishedAt' => $item['snippet']['publishedAt'] ?? null,
                'thumbnail' => $item['snippet']['thumbnails']['maxres']['url']
                    ?? $item['snippet']['thumbnails']['high']['url']
                    ?? $item['snippet']['thumbnails']['medium']['url']
                    ?? null,
                'videoId' => $videoId,
                'kind' => 'video',
                'viewCount' => $detail['statistics']['viewCount'] ?? null,
                'likeCount' => $detail['statistics']['likeCount'] ?? null,
            ];
        })->all();
    }

    private function video(string $videoId): ?array
    {
        $apiKey = config('services.youtube.api_key');

        if (! $apiKey) {
            return null;
        }

        $response = Http::acceptJson()->get(self::BASE_URL.'/videos', [
            'part' => 'snippet,contentDetails,statistics',
            'id' => $videoId,
            'key' => $apiKey,
        ]);

        if (! $response->successful() || empty($response->json('items.0'))) {
            return null;
        }

        $item = $response->json('items.0');
        $durationSeconds = $this->durationToSeconds($item['contentDetails']['duration'] ?? 'PT0S');
        $title = $item['snippet']['title'] ?? 'Untitled video';

        return [
            'title' => $title,
            'summary' => Str::limit($item['snippet']['description'] ?? '', 220),
            'duration' => $this->formatDuration($durationSeconds),
            'durationSeconds' => $durationSeconds,
            'publishedAt' => $item['snippet']['publishedAt'] ?? null,
            'thumbnail' => $item['snippet']['thumbnails']['maxres']['url']
                ?? $item['snippet']['thumbnails']['high']['url']
                ?? $item['snippet']['thumbnails']['medium']['url']
                ?? null,
            'videoId' => $videoId,
            'kind' => $this->classifyVideo($title, $durationSeconds),
            'viewCount' => $item['statistics']['viewCount'] ?? null,
            'likeCount' => $item['statistics']['likeCount'] ?? null,
        ];
    }

    private function videoDetails(array $videoIds): array
    {
        $apiKey = config('services.youtube.api_key');

        if (! $apiKey || empty($videoIds)) {
            return [];
        }

        $response = Http::acceptJson()->get(self::BASE_URL.'/videos', [
            'part' => 'contentDetails,statistics',
            'id' => implode(',', $videoIds),
            'key' => $apiKey,
        ]);

        if (! $response->successful()) {
            return [];
        }

        return collect($response->json('items', []))
            ->keyBy('id')
            ->all();
    }

    private function classifyVideo(string $title, int $durationSeconds): string
    {
        $title = Str::lower($title);

        if ($durationSeconds > 60) {
            return 'video';
        }

        return 'short';
    }

    private function isChintuMastipurEpisode(array $video): bool
    {
        $title = Str::lower($video['title'] ?? '');

        return ($video['durationSeconds'] ?? 0) >= 90
            && Str::contains($title, ['chintu', 'mastipur', 'चिंटू', 'मस्तीपुर', 'episode', 'एपिसोड']);
    }

    private function isMuniyaKaluEpisode(array $video): bool
    {
        $title = Str::lower($video['title'] ?? '');

        return ($video['durationSeconds'] ?? 0) >= 60
            && Str::contains($title, ['muniya', 'kalu', 'मुनिया', 'कालू']);
    }

    private function durationToSeconds(string $duration): int
    {
        if (! preg_match('/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/', $duration, $matches)) {
            return 0;
        }

        return ((int) ($matches[1] ?? 0) * 3600)
            + ((int) ($matches[2] ?? 0) * 60)
            + (int) ($matches[3] ?? 0);
    }

    private function formatDuration(int $seconds): string
    {
        $minutes = intdiv($seconds, 60);
        $remainingSeconds = $seconds % 60;

        return sprintf('%d:%02d', $minutes, $remainingSeconds);
    }
}
