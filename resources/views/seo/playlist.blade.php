@php
    $image = $playlist['thumbnail'] ?? url('/og-image.png');
    $schema = [
        '@context' => 'https://schema.org',
        '@type' => 'ItemList',
        'name' => $playlist['title'] ?? 'Fun with AI playlist',
        'description' => $description,
        'url' => $canonicalUrl,
        'itemListElement' => collect($videos)->values()->map(fn ($video, $index) => [
            '@type' => 'ListItem',
            'position' => $index + 1,
            'url' => ! empty($video['videoId']) ? route('seo.videos.show', $video['videoId']) : null,
            'name' => $video['title'] ?? null,
        ])->all(),
    ];
@endphp
<!DOCTYPE html>
<html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{ $title }}</title>
        <meta name="description" content="{{ $description }}">
        <link rel="canonical" href="{{ $canonicalUrl }}">
        <link rel="icon" type="image/png" href="/logo.png">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="Fun with AI">
        <meta property="og:title" content="{{ $title }}">
        <meta property="og:description" content="{{ $description }}">
        <meta property="og:image" content="{{ $image }}">
        <meta property="og:url" content="{{ $canonicalUrl }}">
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="{{ $title }}">
        <meta name="twitter:description" content="{{ $description }}">
        <meta name="twitter:image" content="{{ $image }}">
        <script type="application/ld+json">{!! json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) !!}</script>
        @include('seo.partials.styles')
    </head>
    <body>
        <header>
            <a class="brand" href="/">
                <img src="/logo.png" alt="Fun with AI">
                <span>
                    <strong>Fun with AI</strong>
                    <small>AI Animated Shorts, Stories & Entertainment.</small>
                </span>
            </a>
            <a class="button" href="{{ $playlistUrl }}">Open Playlist</a>
        </header>
        <main>
            <section class="hero">
                <img src="{{ $image }}" alt="{{ $playlist['title'] ?? 'Fun with AI playlist' }}">
                <div>
                    <p class="eyebrow">Playlist</p>
                    <h1>{{ $playlist['title'] ?? 'Fun with AI playlist' }}</h1>
                    <p>{{ $description }}</p>
                    <p class="meta">{{ (int) ($playlist['videoCount'] ?? count($videos)) }} videos</p>
                    <a class="button" href="{{ $playlistUrl }}">View Playlist</a>
                </div>
            </section>

            @if (! empty($videos))
                <section>
                    <p class="eyebrow">Videos</p>
                    <div class="grid">
                        @foreach ($videos as $video)
                            <a class="card" href="{{ route('watch.show', $video['videoId']) }}">
                                <img src="{{ $video['thumbnail'] ?? url('/og-image.png') }}" alt="{{ $video['title'] }}">
                                <strong>{{ $video['title'] }}</strong>
                                <span>{{ $video['summary'] ?? '' }}</span>
                            </a>
                        @endforeach
                    </div>
                </section>
            @endif
        </main>
    </body>
</html>
