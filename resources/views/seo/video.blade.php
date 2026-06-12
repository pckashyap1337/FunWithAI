@php
    $image = $video['thumbnail'] ?? url('/og-image.png');
    $schema = [
        '@context' => 'https://schema.org',
        '@type' => 'VideoObject',
        'name' => $video['title'] ?? 'Fun with AI video',
        'description' => $description,
        'thumbnailUrl' => [$image],
        'uploadDate' => $video['publishedAt'] ?? now()->toAtomString(),
        'duration' => isset($video['durationSeconds']) ? 'PT'.(int) $video['durationSeconds'].'S' : null,
        'embedUrl' => ! empty($video['videoId']) ? 'https://www.youtube.com/embed/'.$video['videoId'] : null,
        'url' => $canonicalUrl,
        'publisher' => [
            '@type' => 'Organization',
            'name' => 'Fun with AI',
            'logo' => [
                '@type' => 'ImageObject',
                'url' => url('/logo.png'),
            ],
        ],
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
        <meta property="og:type" content="video.other">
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
            <a class="button" href="{{ $watchUrl }}">Watch on Site</a>
        </header>
        <main>
            <section class="hero">
                <img src="{{ $image }}" alt="{{ $video['title'] ?? 'Fun with AI video' }}">
                <div>
                    <p class="eyebrow">Video</p>
                    <h1>{{ $video['title'] ?? 'Fun with AI video' }}</h1>
                    <p>{{ $description }}</p>
                    <p class="meta">
                        {{ number_format((int) ($video['viewCount'] ?? 0)) }} views
                        @if (! empty($video['likeCount']))
                            · {{ number_format((int) $video['likeCount']) }} likes
                        @endif
                        @if (! empty($video['duration']))
                            · {{ $video['duration'] }}
                        @endif
                    </p>
                    <a class="button" href="{{ $watchUrl }}">Open Player</a>
                </div>
            </section>

            @if (! empty($relatedVideos))
                <section>
                    <p class="eyebrow">More Videos</p>
                    <div class="grid">
                        @foreach ($relatedVideos as $item)
                            <a class="card" href="{{ route('watch.show', $item['videoId']) }}">
                                <img src="{{ $item['thumbnail'] ?? url('/og-image.png') }}" alt="{{ $item['title'] }}">
                                <strong>{{ $item['title'] }}</strong>
                                <span>{{ $item['summary'] ?? '' }}</span>
                            </a>
                        @endforeach
                    </div>
                </section>
            @endif
        </main>
    </body>
</html>
