import { Head } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import SiteFooter from '@/Components/SiteFooter';

const recommendationPageSize = 9;

function formatCount(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
        return null;
    }

    if (number >= 1000000) {
        return `${(number / 1000000).toFixed(number >= 10000000 ? 0 : 1)}M`;
    }

    if (number >= 1000) {
        return `${(number / 1000).toFixed(number >= 10000 ? 0 : 1)}K`;
    }

    return String(number);
}

function watchUrl(video, playlist, source) {
    const params = new URLSearchParams();

    if (playlist?.id) {
        params.set('playlist', playlist.id);
    }

    if (source) {
        params.set('source', source);
    }

    const suffix = params.toString();

    return `/watch/${video.videoId}${suffix ? `?${suffix}` : ''}`;
}

function loadYouTubeApi() {
    if (window.YT?.Player) {
        return Promise.resolve(window.YT);
    }

    return new Promise((resolve) => {
        const previousCallback = window.onYouTubeIframeAPIReady;

        window.onYouTubeIframeAPIReady = () => {
            previousCallback?.();
            resolve(window.YT);
        };

        if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
            const script = document.createElement('script');
            script.src = 'https://www.youtube.com/iframe_api';
            document.head.appendChild(script);
        }
    });
}

function Icon({ name }) {
    const common = {
        className: 'size-4',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: '2.4',
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
    };

    const icons = {
        play: <polygon points="8 5 19 12 8 19 8 5" fill="currentColor" stroke="none" />,
        pause: (
            <>
                <path d="M8 5v14" />
                <path d="M16 5v14" />
            </>
        ),
        mute: (
            <>
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="m22 9-6 6" />
                <path d="m16 9 6 6" />
            </>
        ),
        volume: (
            <>
                <path d="M11 5 6 9H3v6h3l5 4V5Z" />
                <path d="M16 9a5 5 0 0 1 0 6" />
                <path d="M19 6a9 9 0 0 1 0 12" />
            </>
        ),
        previous: (
            <>
                <path d="M19 20 9 12l10-8v16Z" fill="currentColor" stroke="none" />
                <path d="M5 19V5" />
            </>
        ),
        next: (
            <>
                <path d="m5 4 10 8-10 8V4Z" fill="currentColor" stroke="none" />
                <path d="M19 5v14" />
            </>
        ),
        fullscreen: (
            <>
                <path d="M8 3H3v5" />
                <path d="M16 3h5v5" />
                <path d="M21 16v5h-5" />
                <path d="M3 16v5h5" />
            </>
        ),
        minimize: (
            <>
                <path d="M8 3v5H3" />
                <path d="M16 3v5h5" />
                <path d="M21 16h-5v5" />
                <path d="M3 16h5v5" />
            </>
        ),
    };

    return <svg {...common}>{icons[name]}</svg>;
}

function Player({ video, previousUrl, nextUrl }) {
    const mountRef = useRef(null);
    const shellRef = useRef(null);
    const playerRef = useRef(null);
    const [isReady, setIsReady] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [viewport, setViewport] = useState(() => ({
        isMobile: false,
        isPortrait: true,
    }));
    const isPortraitVideo = video.kind === 'short' || Number(video.durationSeconds) <= 60;

    useEffect(() => {
        function syncViewport() {
            setViewport({
                isMobile: window.matchMedia('(max-width: 767px), (pointer: coarse)').matches,
                isPortrait: window.innerHeight >= window.innerWidth,
            });
        }

        syncViewport();
        window.addEventListener('resize', syncViewport);
        window.addEventListener('orientationchange', syncViewport);

        return () => {
            window.removeEventListener('resize', syncViewport);
            window.removeEventListener('orientationchange', syncViewport);
        };
    }, []);

    useEffect(() => {
        let cancelled = false;

        setIsReady(false);
        setIsPlaying(false);
        setIsMuted(false);
        loadYouTubeApi().then((YT) => {
            if (cancelled || !mountRef.current) {
                return;
            }

            playerRef.current?.destroy?.();
            playerRef.current = new YT.Player(mountRef.current, {
                videoId: video.videoId,
                host: 'https://www.youtube-nocookie.com',
                playerVars: {
                    autoplay: 1,
                    playsinline: 1,
                    rel: 0,
                    modestbranding: 1,
                },
                events: {
                    onReady: (event) => {
                        setIsReady(true);
                        setIsMuted(event.target.isMuted());
                        event.target.playVideo();
                    },
                    onStateChange: (event) => {
                        setIsPlaying(event.data === YT.PlayerState.PLAYING);
                    },
                },
            });
        });

        return () => {
            cancelled = true;
            playerRef.current?.destroy?.();
            playerRef.current = null;
        };
    }, [video.videoId]);

    useEffect(() => {
        function syncFullscreenState() {
            const active = document.fullscreenElement === shellRef.current;

            setIsFullscreen(active);

            if (!active) {
                window.screen?.orientation?.unlock?.();
            }
        }

        document.addEventListener('fullscreenchange', syncFullscreenState);

        return () => document.removeEventListener('fullscreenchange', syncFullscreenState);
    }, []);

    function togglePlay() {
        if (isPlaying) {
            playerRef.current?.pauseVideo?.();
        } else {
            playerRef.current?.playVideo?.();
        }
    }

    function seekBy(seconds) {
        const player = playerRef.current;

        if (!player?.getCurrentTime || !player?.seekTo) {
            return;
        }

        player.seekTo(Math.max(0, player.getCurrentTime() + seconds), true);
    }

    function toggleMute() {
        const player = playerRef.current;

        if (!player?.isMuted) {
            return;
        }

        if (player.isMuted()) {
            player.unMute();
            setIsMuted(false);
        } else {
            player.mute();
            setIsMuted(true);
        }
    }

    async function fullscreen() {
        const shell = shellRef.current;

        if (!shell) {
            return;
        }

        if (document.fullscreenElement) {
            window.screen?.orientation?.unlock?.();
            await document.exitFullscreen?.();
            return;
        }

        try {
            await shell.requestFullscreen?.();
        } catch (error) {
            return;
        }

        const isMobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;

        if (isMobile && window.screen?.orientation?.lock) {
            window.screen.orientation.lock(isPortraitVideo ? 'portrait' : 'landscape').catch(() => {});
        }
    }

    const controlButtonClass =
        'flex size-9 items-center justify-center rounded-full bg-blue-600/90 text-xs font-black text-white shadow-lg ring-1 ring-white/15 transition hover:bg-blue-500 focus:bg-blue-500';
    const shouldRotateLandscapeFullscreen = isFullscreen && !isPortraitVideo && viewport.isMobile && viewport.isPortrait;
    const playerFrameClass = isFullscreen
        ? isPortraitVideo
            ? 'mx-auto h-[100svh] w-[min(100vw,56.25svh)]'
            : shouldRotateLandscapeFullscreen
              ? 'absolute left-1/2 top-1/2 h-[100svw] w-[100svh] -translate-x-1/2 -translate-y-1/2 rotate-90'
            : 'h-[100svh] w-[100svw]'
        : 'h-[46svh] min-h-[220px] max-h-[420px] w-full sm:aspect-video sm:h-auto sm:max-h-none';

    return (
        <section className="order-1 lg:order-none">
            <div
                ref={shellRef}
                data-video-orientation={isPortraitVideo ? 'portrait' : 'landscape'}
                className={`group relative overflow-hidden bg-slate-950 shadow-xl ring-1 ring-blue-100 ${
                    isFullscreen ? 'h-[100svh] w-[100svw] rounded-none' : 'rounded-lg'
                }`}
            >
                <div className={playerFrameClass}>
                    <div ref={mountRef} className="h-full w-full" />
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-center gap-2 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent px-3 pb-3 pt-10 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                    <button type="button" onClick={togglePlay} className={`pointer-events-auto ${controlButtonClass}`} aria-label={isPlaying ? 'Pause' : 'Play'}>
                        <Icon name={isPlaying ? 'pause' : 'play'} />
                    </button>
                    <button type="button" onClick={() => seekBy(-10)} className={`pointer-events-auto ${controlButtonClass}`} aria-label="Back 10 seconds">
                        -10
                    </button>
                    <button type="button" onClick={() => seekBy(10)} className={`pointer-events-auto ${controlButtonClass}`} aria-label="Forward 10 seconds">
                        +10
                    </button>
                    <button type="button" onClick={toggleMute} className={`pointer-events-auto ${controlButtonClass}`} aria-label={isMuted ? 'Unmute' : 'Mute'}>
                        <Icon name={isMuted ? 'mute' : 'volume'} />
                    </button>
                    {previousUrl && (
                        <a href={previousUrl} className={`pointer-events-auto ${controlButtonClass}`} aria-label="Previous video">
                            <Icon name="previous" />
                        </a>
                    )}
                    {nextUrl && (
                        <a href={nextUrl} className={`pointer-events-auto ${controlButtonClass}`} aria-label="Next video">
                            <Icon name="next" />
                        </a>
                    )}
                    <button type="button" onClick={fullscreen} className={`pointer-events-auto ${controlButtonClass}`} aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
                        <Icon name={isFullscreen ? 'minimize' : 'fullscreen'} />
                    </button>
                    {!isReady && <span className="pointer-events-auto rounded-full bg-slate-950/75 px-3 py-2 text-xs font-bold text-white/80">Loading...</span>}
                </div>
            </div>
        </section>
    );
}

function VideoListItem({ video, href, active = false }) {
    const formattedViews = formatCount(video.viewCount);

    return (
        <a
            href={href}
            className={`grid grid-cols-[112px_1fr] gap-3 rounded-lg p-2 transition ${
                active ? 'bg-blue-100 ring-1 ring-blue-200' : 'bg-white hover:bg-blue-50'
            }`}
        >
            <div className="relative aspect-video overflow-hidden rounded-md bg-blue-100">
                {video.thumbnail && <img src={video.thumbnail} alt="" className="h-full w-full object-cover" loading="lazy" />}
                <span className="absolute bottom-1 right-1 rounded bg-slate-950/90 px-1.5 py-0.5 text-[10px] font-black text-white">
                    {video.duration}
                </span>
            </div>
            <div className="min-w-0">
                <h3 className="line-clamp-2 text-sm font-black leading-snug text-slate-950">{video.title}</h3>
                {formattedViews && <p className="mt-1 text-xs font-semibold text-slate-500">{formattedViews} views</p>}
            </div>
        </a>
    );
}

function VideoCard({ video, href }) {
    const formattedViews = formatCount(video.viewCount);
    const formattedLikes = formatCount(video.likeCount);

    return (
        <a
            href={href}
            className="group block overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-blue-100 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
            <div className="relative aspect-video bg-gradient-to-br from-blue-700 via-sky-500 to-cyan-300">
                {video.thumbnail && (
                    <img src={video.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <span className="absolute bottom-3 right-3 rounded-full bg-blue-600 px-3 py-1 text-xs font-black text-white">
                    {video.duration}
                </span>
                {(formattedViews || formattedLikes) && (
                    <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-slate-950/85 px-2.5 py-1 text-[10px] font-black text-white shadow-lg ring-1 ring-white/10">
                        {formattedViews && <span>{formattedViews} views</span>}
                        {formattedViews && formattedLikes && <span className="text-white/45">|</span>}
                        {formattedLikes && <span>{formattedLikes} likes</span>}
                    </div>
                )}
            </div>
            <div className="p-4">
                <h3 className="line-clamp-2 text-lg font-black leading-snug text-slate-950">{video.title}</h3>
                {video.summary && <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{video.summary}</p>}
            </div>
        </a>
    );
}

function CompactPagination({ page, totalPages, onPageChange }) {
    if (totalPages <= 1) {
        return null;
    }

    const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

    return (
        <div className="mt-6 flex items-center justify-center gap-1.5">
            <button
                type="button"
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
                className="rounded-full px-3 py-1.5 text-xs font-black text-blue-700 ring-1 ring-blue-100 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Prev
            </button>
            {pages.map((pageNumber) => (
                <button
                    key={pageNumber}
                    type="button"
                    onClick={() => onPageChange(pageNumber)}
                    className={`flex size-8 items-center justify-center rounded-full text-xs font-black transition ${
                        pageNumber === page
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-blue-700 ring-1 ring-blue-100 hover:bg-blue-50'
                    }`}
                >
                    {pageNumber}
                </button>
            ))}
            <button
                type="button"
                onClick={() => onPageChange(page + 1)}
                disabled={page === totalPages}
                className="rounded-full px-3 py-1.5 text-xs font-black text-blue-700 ring-1 ring-blue-100 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Next
            </button>
        </div>
    );
}

export default function Watch({ channel = null, playlist = null, currentVideo = null, videos = [], source = null }) {
    const recommendationsRef = useRef(null);
    const [recommendationPage, setRecommendationPage] = useState(1);
    const currentIndex = Math.max(0, videos.findIndex((video) => video.videoId === currentVideo?.videoId));
    const previousVideo = currentIndex > 0 ? videos[currentIndex - 1] : null;
    const nextVideo = currentIndex < videos.length - 1 ? videos[currentIndex + 1] : null;
    const formattedViews = formatCount(currentVideo?.viewCount);
    const formattedLikes = formatCount(currentVideo?.likeCount);
    const relatedVideos = useMemo(
        () => videos.filter((video) => video.videoId !== currentVideo?.videoId),
        [currentVideo?.videoId, videos],
    );
    const totalRecommendationPages = Math.max(1, Math.ceil(relatedVideos.length / recommendationPageSize));
    const paginatedRelatedVideos = useMemo(() => {
        const start = (recommendationPage - 1) * recommendationPageSize;

        return relatedVideos.slice(start, start + recommendationPageSize);
    }, [recommendationPage, relatedVideos]);
    const sidebarVideos = relatedVideos.slice(0, 5);
    const firstRelatedVideo = paginatedRelatedVideos[0] ?? null;
    const remainingRelatedVideos = paginatedRelatedVideos.slice(1);
    const title = currentVideo?.title ?? 'Watch video';

    useEffect(() => {
        setRecommendationPage(1);
    }, [currentVideo?.videoId]);

    useEffect(() => {
        if (recommendationPage > totalRecommendationPages) {
            setRecommendationPage(totalRecommendationPages);
        }
    }, [recommendationPage, totalRecommendationPages]);

    function changeRecommendationPage(page) {
        setRecommendationPage(Math.min(Math.max(page, 1), totalRecommendationPages));

        window.setTimeout(() => {
            recommendationsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 0);
    }

    return (
        <>
            <Head title={title}>
                <meta name="description" content={currentVideo?.summary || 'Watch this Fun with AI video.'} />
            </Head>

            <main className="flex min-h-screen flex-col bg-blue-50 text-slate-950">
                <header className="sticky top-0 z-40 border-b border-blue-100 bg-white/95 shadow-sm backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
                        <a href="/" className="flex min-w-0 items-center gap-2.5">
                            <img src="/logo.png" alt="Fun with AI" className="size-10 shrink-0 rounded-lg object-cover sm:size-12" />
                            <div className="min-w-0">
                                <p className="truncate text-lg font-black text-slate-950 sm:text-xl">
                                    {channel?.title ?? 'Fun with AI'}
                                </p>
                                <p className="hidden truncate text-xs font-bold text-blue-600 sm:block sm:text-sm">
                                    AI Animated Shorts, Stories & Entertainment.
                                </p>
                            </div>
                        </a>
                        <a
                            href="https://www.youtube.com/@ai-ke-sath-fun"
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full bg-blue-600 px-3.5 py-1.5 text-sm font-black text-white shadow-sm transition hover:bg-blue-700"
                        >
                            Subscribe
                        </a>
                    </div>
                </header>

                <section className="mx-auto grid w-full max-w-7xl items-start gap-5 px-4 py-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
                    <Player
                        video={currentVideo}
                        previousUrl={previousVideo ? watchUrl(previousVideo, playlist, source) : null}
                        nextUrl={nextVideo ? watchUrl(nextVideo, playlist, source) : null}
                    />

                    <aside className="hidden space-y-4 lg:order-none lg:block">
                        <div className="rounded-lg bg-white p-3 shadow-sm ring-1 ring-blue-100">
                            <div className="mb-3 flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">
                                        Up next
                                    </p>
                                    <h2 className="text-lg font-black">{playlist?.title ?? 'More videos'}</h2>
                                </div>
                            </div>
                            <div className="space-y-2">
                                {sidebarVideos.map((video) => (
                                    <VideoListItem
                                        key={video.videoId || video.title}
                                        video={video}
                                        href={watchUrl(video, playlist, source)}
                                    />
                                ))}
                                {sidebarVideos.length === 0 && (
                                    <p className="rounded-lg bg-blue-50 p-4 text-sm font-semibold text-slate-600">
                                        More videos will appear here soon.
                                    </p>
                                )}
                            </div>
                        </div>

                    </aside>

                    <section ref={recommendationsRef} className="order-2 lg:order-none lg:col-span-2">
                        {relatedVideos.length > 0 && (
                            <div>
                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                                    <div className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-blue-100 sm:col-span-2 lg:col-span-3">
                                        <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">
                                            Now playing
                                        </p>
                                        <h1 className="mt-2 text-2xl font-black leading-tight sm:text-3xl">{currentVideo?.title}</h1>
                                        <div className="mt-3 flex flex-wrap gap-2 text-xs font-black text-slate-600">
                                            {formattedViews && <span>{formattedViews} views</span>}
                                            {formattedLikes && <span>{formattedLikes} likes</span>}
                                            {currentVideo?.duration && <span>{currentVideo.duration}</span>}
                                        </div>
                                        {currentVideo?.summary && (
                                            <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
                                                {currentVideo.summary}
                                            </p>
                                        )}
                                    </div>
                                    {firstRelatedVideo && (
                                        <VideoCard
                                            video={firstRelatedVideo}
                                            href={watchUrl(firstRelatedVideo, playlist, source)}
                                        />
                                    )}
                                </div>
                                {remainingRelatedVideos.length > 0 && (
                                    <h2 className="mb-3 mt-5 text-xl font-black">More from this list</h2>
                                )}
                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                                    {remainingRelatedVideos.map((video) => (
                                        <VideoCard
                                            key={video.videoId || video.title}
                                            video={video}
                                            href={watchUrl(video, playlist, source)}
                                        />
                                    ))}
                                </div>
                                <CompactPagination
                                    page={recommendationPage}
                                    totalPages={totalRecommendationPages}
                                    onPageChange={changeRecommendationPage}
                                />
                            </div>
                        )}
                        {relatedVideos.length === 0 && (
                            <div className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-blue-100">
                                <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">
                                    Now playing
                                </p>
                                <h1 className="mt-2 text-2xl font-black leading-tight sm:text-3xl">{currentVideo?.title}</h1>
                                <div className="mt-3 flex flex-wrap gap-2 text-xs font-black text-slate-600">
                                    {formattedViews && <span>{formattedViews} views</span>}
                                    {formattedLikes && <span>{formattedLikes} likes</span>}
                                    {currentVideo?.duration && <span>{currentVideo.duration}</span>}
                                </div>
                                {currentVideo?.summary && (
                                    <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
                                        {currentVideo.summary}
                                    </p>
                                )}
                            </div>
                        )}
                    </section>
                </section>

                <SiteFooter title={channel?.title ?? 'Fun with AI'} />
            </main>
        </>
    );
}
