import { Head } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

const episodePageSize = 9;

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

function youtubeEmbedUrl(videoId) {
    return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0` : '';
}

function PlayerModal({ video, onClose }) {
    if (!video) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
            <div className="w-full max-w-4xl overflow-hidden rounded-lg bg-slate-950 shadow-2xl">
                <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 text-white">
                    <p className="truncate text-sm font-bold">{video.title}</p>
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex size-9 items-center justify-center rounded-full bg-white/10 text-sm font-black hover:bg-white/20"
                        aria-label="Close video player"
                    >
                        X
                    </button>
                </div>
                <iframe
                    className="aspect-video w-full"
                    src={youtubeEmbedUrl(video.videoId)}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                />
            </div>
        </div>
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

export default function ChintuAurMastipur({ channel = null, episodes = [] }) {
    const [playingVideo, setPlayingVideo] = useState(null);
    const [page, setPage] = useState(1);
    const totalPages = Math.max(1, Math.ceil(episodes.length / episodePageSize));
    const paginatedEpisodes = useMemo(() => {
        const start = (page - 1) * episodePageSize;

        return episodes.slice(start, start + episodePageSize);
    }, [episodes, page]);

    useEffect(() => {
        if (page > totalPages) {
            setPage(totalPages);
        }
    }, [page, totalPages]);

    function changePage(nextPage) {
        setPage(Math.min(Math.max(nextPage, 1), totalPages));
    }

    return (
        <>
            <Head title="Chintu aur Mastipur" />

            <main className="min-h-screen bg-blue-50 text-slate-950">
                <header className="sticky top-0 z-40 border-b border-blue-100 bg-white/95 shadow-sm backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
                        <a href="/" className="flex min-w-0 items-center gap-2.5">
                            <img
                                src="/logo.png"
                                alt="Fun with AI"
                                className="size-10 shrink-0 rounded-lg object-cover sm:size-12"
                            />
                            <div className="min-w-0">
                                <p className="truncate text-lg font-black text-slate-950 sm:text-xl">
                                    {channel?.title ?? 'Fun with AI'}
                                </p>
                                <p className="truncate text-xs font-bold text-blue-600 sm:text-sm">
                                    Chintu aur Mastipur episode library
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

                <section className="bg-blue-950 text-white">
                    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
                        <a href="/" className="text-sm font-black text-blue-100 hover:text-white">
                            Back to Home
                        </a>
                        <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight sm:text-5xl">
                            Chintu aur Mastipur
                        </h1>
                    </div>
                </section>

                <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
                    {episodes.length > 0 ? (
                        <>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {paginatedEpisodes.map((episode, index) => (
                                (() => {
                                    const formattedViews = formatCount(episode.viewCount);
                                    const formattedLikes = formatCount(episode.likeCount);

                                    return (
                                <article
                                    key={episode.videoId || episode.title}
                                    className="overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-blue-100"
                                >
                                    <button
                                        type="button"
                                        onClick={() => episode.videoId && setPlayingVideo(episode)}
                                        disabled={!episode.videoId}
                                        className="block w-full text-left disabled:cursor-not-allowed"
                                        aria-label={`Play ${episode.title}`}
                                    >
                                        <div className="relative aspect-video bg-gradient-to-br from-blue-700 via-sky-500 to-cyan-300">
                                            {episode.thumbnail && (
                                                <img
                                                    src={episode.thumbnail}
                                                    alt=""
                                                    className="absolute inset-0 h-full w-full object-cover"
                                                    loading="lazy"
                                                />
                                            )}
                                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                                            <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-black uppercase tracking-wide text-blue-700">
                                                Episode {String((page - 1) * episodePageSize + index + 1).padStart(2, '0')}
                                            </span>
                                            <span className="absolute bottom-3 right-3 rounded-full bg-blue-600 px-3 py-1 text-xs font-black text-white">
                                                {episode.duration}
                                            </span>
                                            {(formattedViews || formattedLikes) && (
                                                <div className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-slate-950/85 px-2.5 py-1 text-[10px] font-black text-white shadow-lg ring-1 ring-white/10">
                                                    {formattedViews && <span>{formattedViews} views</span>}
                                                    {formattedViews && formattedLikes && <span className="text-white/45">|</span>}
                                                    {formattedLikes && <span>{formattedLikes} likes</span>}
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                    <div className="p-4">
                                        <h2 className="text-lg font-black leading-snug">{episode.title}</h2>
                                        {episode.summary && (
                                            <p className="mt-2 text-sm leading-6 text-slate-600">{episode.summary}</p>
                                        )}
                                    </div>
                                </article>
                                    );
                                })()
                            ))}
                        </div>
                        <CompactPagination page={page} totalPages={totalPages} onPageChange={changePage} />
                        </>
                    ) : (
                        <div className="rounded-lg bg-white p-8 text-center shadow-sm ring-1 ring-blue-100">
                            <h2 className="text-xl font-black">No Chintu aur Mastipur episodes found yet</h2>
                            <p className="mt-2 text-sm leading-6 text-slate-600">
                                Videos will appear here when their title mentions Chintu or Mastipur and the duration is
                                long enough to count as an episode.
                            </p>
                        </div>
                    )}
                </section>
            </main>

            <PlayerModal video={playingVideo} onClose={() => setPlayingVideo(null)} />
        </>
    );
}
