import { Head } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import SiteFooter from '@/Components/SiteFooter';

const featuredEpisode = {
    type: 'Episode Series',
    title: 'Chintu aur Mastipur',
    episode: 'Episode 01',
    duration: '2+ min',
    description:
        'Funny AI-powered stories from Mastipur, where Chintu finds a new problem, a strange idea, and an even stranger solution in every episode.',
    videoId: '',
};

function youtubeEmbedUrl(videoId) {
    return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0` : '';
}

const posterColors = [
    'from-blue-700 via-sky-500 to-cyan-300',
    'from-indigo-700 via-blue-500 to-sky-300',
    'from-cyan-700 via-blue-500 to-white',
    'from-slate-800 via-blue-600 to-cyan-300',
    'from-blue-600 via-sky-400 to-white',
    'from-indigo-600 via-cyan-500 to-blue-100',
];

const libraryPageSize = 8;

const fadeInUp = {
    hidden: { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0 },
};

const staggerGroup = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.07,
        },
    },
};

const heroSlideVariants = {
    enter: (direction) => ({
        opacity: 0,
        x: direction > 0 ? 80 : -80,
        scale: 0.98,
    }),
    center: {
        opacity: 1,
        x: 0,
        scale: 1,
    },
    exit: (direction) => ({
        opacity: 0,
        x: direction > 0 ? -80 : 80,
        scale: 0.98,
    }),
};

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

function videoWatchUrl(video, source = null) {
    const params = new URLSearchParams();

    if (source) {
        params.set('source', source);
    }

    const suffix = params.toString();

    return `/watch/${video.videoId}${suffix ? `?${suffix}` : ''}`;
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

function Poster({ color, label, title, thumbnail, showTitle = true, viewCount = null, likeCount = null }) {
    const formattedViews = formatCount(viewCount);
    const formattedLikes = formatCount(likeCount);

    return (
        <div className={`relative aspect-video overflow-hidden rounded-lg bg-gradient-to-br ${color}`}>
            {thumbnail ? (
                <img src={thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
            ) : (
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.55),transparent_30%),radial-gradient(circle_at_80%_75%,rgba(0,0,0,0.2),transparent_34%)]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-transparent" />
            {label && (
                <div className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-black uppercase tracking-wide text-slate-950">
                    {label}
                </div>
            )}
            <div className="absolute inset-x-4 bottom-4">
                <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-950/85 text-white shadow-lg">
                    <span className="ml-0.5 text-xl">▶</span>
                </div>
                {showTitle && (
                    <p className="max-w-[calc(100%-6.5rem)] text-lg font-black leading-tight text-white drop-shadow">
                        {title}
                    </p>
                )}
            </div>
            {(formattedViews || formattedLikes) && (
                <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-slate-950/85 px-2.5 py-1 text-[10px] font-black text-white shadow-lg ring-1 ring-white/10">
                    {formattedViews && <span>{formattedViews} views</span>}
                    {formattedViews && formattedLikes && <span className="text-white/45">|</span>}
                    {formattedLikes && <span>{formattedLikes} likes</span>}
                </div>
            )}
        </div>
    );
}

function VideoCard({ item, kind, source }) {
    const hasVideo = Boolean(item.videoId);

    return (
        <motion.a
            href={hasVideo ? videoWatchUrl(item, source) : undefined}
            variants={fadeInUp}
            whileHover={{ y: -4 }}
            className={`group block overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:shadow-xl ${
                hasVideo ? '' : 'pointer-events-none cursor-not-allowed'
            }`}
            aria-label={hasVideo ? `Play ${item.title}` : `${item.title} video coming soon`}
        >
            <Poster
                color={item.color}
                label={kind}
                title={item.title}
                thumbnail={item.thumbnail}
                viewCount={item.viewCount}
                likeCount={item.likeCount}
            />
            <div className="p-4">
                <div className="mb-2 flex items-center justify-between gap-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                    {kind ? <span>{kind}</span> : <span />}
                    <span>{item.duration}</span>
                </div>
                <h3 className="text-base font-black leading-snug text-slate-950">{item.title}</h3>
                {item.summary && <p className="mt-2 text-sm leading-6 text-slate-600">{item.summary}</p>}
                {!hasVideo && (
                    <p className="mt-3 rounded-md bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                        Add YouTube video ID to enable in-site playback.
                    </p>
                )}
            </div>
        </motion.a>
    );
}

function PlaylistCard({ playlist }) {
    return (
        <a
            href={playlist.internalUrl ?? `/playlists/${playlist.id}`}
            className="group block w-[calc(100vw-2.5rem)] shrink-0 overflow-hidden rounded-lg bg-white text-left shadow-sm ring-1 ring-blue-100 transition hover:shadow-lg sm:w-64 lg:w-[232px]"
        >
            <div className="relative aspect-video bg-gradient-to-br from-blue-700 via-sky-500 to-cyan-300">
                {playlist.thumbnail && (
                    <img
                        src={playlist.thumbnail}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                <span className="absolute bottom-2 right-2 rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-black text-white">
                    {playlist.videoCount} videos
                </span>
            </div>
            <div className="p-3">
                <h3 className="line-clamp-2 text-sm font-black leading-snug text-slate-950">
                    {playlist.title}
                </h3>
                {playlist.description && (
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                        {playlist.description}
                    </p>
                )}
            </div>
        </a>
    );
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
                        className="flex size-9 items-center justify-center rounded-full bg-white/10 text-xl font-bold hover:bg-white/20"
                        aria-label="Close video player"
                    >
                        ×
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

function decorateVideos(videos, prefix) {
    return videos.map((video, index) => ({
        ...video,
        episode: prefix === 'Video' ? video.episode : video.episode ?? `${prefix} ${String(index + 1).padStart(2, '0')}`,
        tag: video.tag ?? 'Funny Short',
        color: video.color ?? posterColors[index % posterColors.length],
        summary: video.summary || 'Watch this video from Fun with AI directly inside the site.',
    }));
}

export default function Welcome({
    channel = null,
    videos = [],
    episodes = [],
    shorts = [],
    playlists = [],
    chintuEpisodes = [],
    featuredChintuVideo = null,
}) {
    const defaultLibraryTab = videos.length >= 4 ? 'videos' : 'shorts';
    const [activeTab, setActiveTab] = useState(defaultLibraryTab);
    const [libraryPages, setLibraryPages] = useState({ videos: 1, shorts: 1 });
    const [pagesOpen, setPagesOpen] = useState(false);
    const [playlistsOpen, setPlaylistsOpen] = useState(false);
    const [installPrompt, setInstallPrompt] = useState(null);
    const [isInstalled, setIsInstalled] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [heroSlide, setHeroSlide] = useState({ index: 0, direction: 0 });
    const pagesMenuRef = useRef(null);
    const pagesCloseTimerRef = useRef(null);
    const playlistsMenuRef = useRef(null);
    const playlistsCloseTimerRef = useRef(null);
    const heroWasDraggedRef = useRef(false);
    const videoLibraryRef = useRef(null);

    const liveVideos = useMemo(() => decorateVideos(videos.length ? videos : episodes, 'Video'), [episodes, videos]);
    const featuredChintuItems = useMemo(
        () => decorateVideos(chintuEpisodes.length ? chintuEpisodes : featuredChintuVideo ? [featuredChintuVideo] : [], 'Episode'),
        [chintuEpisodes, featuredChintuVideo],
    );
    const liveShorts = useMemo(() => decorateVideos(shorts, 'Short'), [shorts]);
    const videoItems = liveVideos;
    const shortItems = liveShorts;
    const playlistItems = playlists;
    const visibleItems = useMemo(
        () => (activeTab === 'videos' ? videoItems : shortItems),
        [activeTab, shortItems, videoItems],
    );
    const currentLibraryPage = libraryPages[activeTab] ?? 1;
    const totalLibraryPages = Math.max(1, Math.ceil(visibleItems.length / libraryPageSize));
    const paginatedVisibleItems = useMemo(() => {
        const start = (currentLibraryPage - 1) * libraryPageSize;

        return visibleItems.slice(start, start + libraryPageSize);
    }, [currentLibraryPage, visibleItems]);
    const heroItems = useMemo(() => {
        const latestVideos = videoItems
            .filter((item) => item.videoId)
            .sort((a, b) => new Date(b.publishedAt ?? 0).getTime() - new Date(a.publishedAt ?? 0).getTime())
            .slice(0, 3)
            .map((item) => ({ ...item, source: 'videos', typeLabel: 'Latest Video' }));

        return latestVideos.length ? latestVideos : [featuredEpisode];
    }, [videoItems]);
    const latestFeature = heroItems[heroSlide.index] ?? heroItems[0] ?? featuredEpisode;
    const marqueePlaylists = playlistItems.length > 0 ? [...playlistItems, ...playlistItems] : [];

    useEffect(() => {
        function handleClickOutside(event) {
            if (pagesMenuRef.current && !pagesMenuRef.current.contains(event.target)) {
                setPagesOpen(false);
            }

            if (playlistsMenuRef.current && !playlistsMenuRef.current.contains(event.target)) {
                setPlaylistsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);

        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

        setIsInstalled(Boolean(standalone));

        function handleBeforeInstallPrompt(event) {
            event.preventDefault();
            setInstallPrompt(event);
        }

        function handleAppInstalled() {
            setInstallPrompt(null);
            setIsInstalled(true);
        }

        window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    useEffect(() => {
        if (currentLibraryPage > totalLibraryPages) {
            setLibraryPages((pages) => ({
                ...pages,
                [activeTab]: totalLibraryPages,
            }));
        }
    }, [activeTab, currentLibraryPage, totalLibraryPages]);

    useEffect(() => {
        if (heroSlide.index > heroItems.length - 1) {
            setHeroSlide({ index: 0, direction: 0 });
        }
    }, [heroItems.length, heroSlide.index]);

    function openPagesMenu() {
        window.clearTimeout(pagesCloseTimerRef.current);
        setPagesOpen(true);
    }

    function scheduleClosePagesMenu() {
        pagesCloseTimerRef.current = window.setTimeout(() => {
            setPagesOpen(false);
        }, 180);
    }

    function openPlaylistsMenu() {
        window.clearTimeout(playlistsCloseTimerRef.current);
        setPlaylistsOpen(true);
    }

    function scheduleClosePlaylistsMenu() {
        playlistsCloseTimerRef.current = window.setTimeout(() => {
            setPlaylistsOpen(false);
        }, 180);
    }

    function setLibraryPage(page) {
        const nextPage = Math.min(Math.max(page, 1), totalLibraryPages);

        setLibraryPages((pages) => ({
            ...pages,
            [activeTab]: nextPage,
        }));

        window.setTimeout(() => {
            videoLibraryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 0);
    }

    function switchLibraryTab(tab) {
        setActiveTab(tab);

        window.setTimeout(() => {
            videoLibraryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 0);
    }

    async function handleInstallClick() {
        if (! installPrompt) {
            window.alert('Open this site in Chrome or Edge on mobile, then choose Install app or Add to home screen.');
            return;
        }

        installPrompt.prompt();
        await installPrompt.userChoice;
        setInstallPrompt(null);
    }

    function showHeroSlide(direction) {
        if (heroItems.length <= 1) {
            return;
        }

        setHeroSlide((slide) => ({
            direction,
            index: (slide.index + direction + heroItems.length) % heroItems.length,
        }));
    }

    return (
        <>
            <Head title="Fun with AI">
                <meta
                    name="description"
                    content="Watch funny AI shorts and episode-wise Chintu aur Mastipur stories from Fun with AI."
                />
                <style>{`
                    @keyframes playlist-marquee {
                        from { transform: translateX(0); }
                        to { transform: translateX(-50%); }
                    }

                    .playlist-marquee-track {
                        animation: playlist-marquee 34s linear infinite;
                    }

                    .playlist-marquee:hover .playlist-marquee-track,
                    .playlist-marquee:focus-within .playlist-marquee-track {
                        animation-play-state: paused;
                    }
                `}</style>
            </Head>

            <main className="flex min-h-screen flex-col bg-blue-50 text-slate-950">
                <header className="sticky top-0 z-40 border-b border-blue-100 bg-white/95 shadow-sm backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
                        <a href="/" className="flex min-w-0 items-center gap-2.5">
                            <img
                                src="/logo.png"
                                alt="Fun with AI"
                                className="size-10 shrink-0 rounded-lg object-cover sm:size-12"
                            />
                            <div className="min-w-0">
                                <h1 className="truncate text-lg font-black tracking-normal text-slate-950 sm:text-xl">
                                    {channel?.title ?? 'Chintu aur Mastipur'}
                                </h1>
                                <p className="hidden truncate text-xs font-bold text-blue-600 sm:block sm:text-sm">
                                    AI Animated Shorts, Stories & Entertainment.
                                </p>
                            </div>
                        </a>
                        <div className="flex shrink-0 items-center justify-end gap-2">
                            {!isInstalled && (
                                <button
                                    type="button"
                                    onClick={handleInstallClick}
                                    className="flex size-9 items-center justify-center rounded-full text-blue-700 ring-1 ring-blue-100 transition hover:bg-blue-50"
                                    aria-label="Install Fun with AI app"
                                    title="Install Fun with AI app"
                                >
                                    <svg
                                        className="size-4"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.4"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M12 3v12" />
                                        <path d="m7 10 5 5 5-5" />
                                        <path d="M5 21h14" />
                                    </svg>
                                </button>
                            )}
                            <div
                                ref={pagesMenuRef}
                                className="relative hidden sm:block"
                                onMouseEnter={openPagesMenu}
                                onMouseLeave={scheduleClosePagesMenu}
                            >
                                <button
                                    type="button"
                                    onClick={openPagesMenu}
                                    className="rounded-full px-3.5 py-1.5 text-sm font-black text-blue-700 transition hover:bg-blue-50"
                                    aria-expanded={pagesOpen}
                                >
                                    Pages
                                </button>
                                {pagesOpen && (
                                    <div className="absolute right-0 top-full z-50 w-64 pt-3">
                                        <div className="overflow-hidden rounded-lg bg-white shadow-xl ring-1 ring-blue-100">
                                            {[
                                                ['Chintu aur Mastipur', '/chintu-aur-mastipur', 'Episode stories from Mastipur'],
                                                ['Muniya aur Kalu', '/muniya-aur-kalu', 'Muniya and Kalu story videos'],
                                            ].map(([title, href, description]) => (
                                                <a
                                                    key={href}
                                                    href={href}
                                                    className="block border-b border-blue-50 p-3 text-left transition last:border-b-0 hover:bg-blue-50"
                                                >
                                                    <span className="block text-sm font-black text-slate-950">{title}</span>
                                                    <span className="mt-0.5 block text-xs font-semibold text-slate-500">{description}</span>
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div
                                ref={playlistsMenuRef}
                                className="relative hidden sm:block"
                                onMouseEnter={openPlaylistsMenu}
                                onMouseLeave={scheduleClosePlaylistsMenu}
                            >
                                <button
                                    type="button"
                                    onClick={openPlaylistsMenu}
                                    className="rounded-full px-3.5 py-1.5 text-sm font-black text-blue-700 transition hover:bg-blue-50"
                                    aria-expanded={playlistsOpen}
                                >
                                    Playlists
                                </button>
                                {playlistsOpen && (
                                    <div className="absolute right-0 top-full z-50 w-72 pt-3">
                                        <div className="overflow-hidden rounded-lg bg-white shadow-xl ring-1 ring-blue-100">
                                        {playlists.length > 0 ? (
                                            playlists.map((playlist) => (
                                                <a
                                                    key={playlist.id}
                                                    href={playlist.internalUrl ?? `/playlists/${playlist.id}`}
                                                    className="flex gap-3 border-b border-blue-50 p-3 text-left transition last:border-b-0 hover:bg-blue-50"
                                                >
                                                    {playlist.thumbnail && (
                                                        <img
                                                            src={playlist.thumbnail}
                                                            alt=""
                                                            className="h-12 w-16 shrink-0 rounded-md object-cover"
                                                        />
                                                    )}
                                                    <span className="min-w-0">
                                                        <span className="block truncate text-sm font-black text-slate-950">
                                                            {playlist.title}
                                                        </span>
                                                        <span className="text-xs font-semibold text-slate-500">
                                                            {playlist.videoCount} videos
                                                        </span>
                                                    </span>
                                                </a>
                                            ))
                                        ) : (
                                            <span className="block p-4 text-sm font-semibold text-slate-600">
                                                No public playlists found.
                                            </span>
                                        )}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <a
                                href="https://www.youtube.com/@ai-ke-sath-fun"
                                target="_blank"
                                rel="noreferrer"
                                className={`inline-flex items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white shadow-sm transition hover:bg-blue-700 ${
                                    isInstalled ? 'px-3.5 py-1.5' : 'size-9 sm:size-auto sm:px-3.5 sm:py-1.5'
                                }`}
                                aria-label="Subscribe to Fun with AI on YouTube"
                                title="Subscribe"
                            >
                                {!isInstalled && (
                                    <svg
                                        className="size-4 sm:hidden"
                                        viewBox="0 0 24 24"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
                                    </svg>
                                )}
                                <span className={isInstalled ? 'inline' : 'hidden sm:inline'}>Subscribe</span>
                            </a>
                            <a
                                href="/refresh-youtube"
                                onClick={() => setIsRefreshing(true)}
                                className="flex size-9 items-center justify-center rounded-full text-blue-700 ring-1 ring-blue-100 transition hover:bg-blue-50"
                                aria-label="Refresh YouTube videos"
                                title="Refresh YouTube videos"
                            >
                                <svg
                                    className={`size-4 ${isRefreshing ? 'animate-spin' : ''}`}
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M20 6v5h-5" />
                                    <path d="M4 18v-5h5" />
                                    <path d="M18.5 9A7 7 0 0 0 6.3 6.9L4 9" />
                                    <path d="M5.5 15A7 7 0 0 0 17.7 17.1L20 15" />
                                </svg>
                            </a>
                        </div>
                    </div>
                </header>

                <section className="relative overflow-hidden bg-blue-950 text-white">
                    <div className="absolute inset-0">
                        <div className="h-full w-full bg-[linear-gradient(135deg,#1e3a8a_0%,#2563eb_45%,#eff6ff_100%)]" />
                    </div>
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_20%,rgba(255,255,255,0.24),transparent_28%),radial-gradient(circle_at_85%_30%,rgba(14,165,233,0.28),transparent_30%)]" />
                    <div className="relative mx-auto flex min-h-[calc(100svh-57px)] max-w-7xl flex-col px-4 py-1 sm:px-8 md:min-h-[calc(100vh-57px)] lg:px-10">
                        <div className="grid flex-1 items-start justify-items-center gap-3 pt-3 md:grid-cols-[0.9fr_1.1fr] md:items-center md:justify-items-stretch md:gap-6 md:py-3 lg:py-3.5">
                            <motion.div
                                variants={fadeInUp}
                                initial="hidden"
                                animate="show"
                                transition={{ duration: 0.45, ease: 'easeOut' }}
                                className="text-center md:hidden"
                            >
                                <p className="mb-2 inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-blue-50 ring-1 ring-white/25">
                                    Funny AI shorts + Chintu episodes
                                </p>
                                <h2 className="text-2xl font-black leading-tight tracking-normal text-white">
                                    AI wali hasi, Mastipur wali masti.
                                </h2>
                                <p className="mt-1.5 text-xs leading-5 text-blue-50">
                                    Watch latest shorts and Chintu aur Mastipur stories in one place.
                                </p>
                            </motion.div>
                            <motion.div
                                variants={fadeInUp}
                                initial="hidden"
                                animate="show"
                                transition={{ duration: 0.5, ease: 'easeOut' }}
                                className="hidden md:block"
                            >
                                <p className="mb-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-blue-50 ring-1 ring-white/25 sm:text-sm">
                                    Funny AI shorts + Chintu aur Mastipur episodes
                                </p>
                                <h2 className="max-w-3xl text-4xl font-black leading-[0.98] tracking-normal text-white sm:text-5xl lg:text-6xl">
                                    Your home for AI comedy stories.
                                </h2>
                                <p className="mt-4 max-w-2xl text-sm leading-6 text-blue-50 sm:text-base">
                                    Watch the latest Fun with AI uploads in one place: quick comedy shorts for instant
                                    laughs and longer Chintu aur Mastipur episodes for story-style entertainment.
                                </p>
                                <div className="mt-5 flex flex-wrap gap-3">
                                    <a
                                        href="#videos"
                                        onClick={() => switchLibraryTab('videos')}
                                        className="rounded-full bg-white px-5 py-2.5 text-sm font-black text-blue-700 shadow-lg transition hover:bg-blue-50"
                                    >
                                        Watch Videos
                                    </a>
                                    <a
                                        href="#videos"
                                        onClick={() => switchLibraryTab('shorts')}
                                        className="rounded-full bg-blue-500/30 px-5 py-2.5 text-sm font-black text-white ring-1 ring-white/30 transition hover:bg-blue-500/45"
                                    >
                                        Funny Shorts
                                    </a>
                                </div>
                            </motion.div>

                            {latestFeature.videoId && (
                            <motion.div
                                variants={fadeInUp}
                                initial="hidden"
                                animate="show"
                                transition={{ duration: 0.55, ease: 'easeOut', delay: 0.08 }}
                                className="w-full max-w-md overflow-hidden rounded-lg bg-white p-1.5 text-slate-950 shadow-2xl ring-1 ring-white/40 md:max-w-none md:p-2.5"
                            >
                                <AnimatePresence initial={false} custom={heroSlide.direction} mode="wait">
                                    <motion.div
                                        key={latestFeature.videoId || latestFeature.title}
                                        custom={heroSlide.direction}
                                        variants={heroSlideVariants}
                                        initial="enter"
                                        animate="center"
                                        exit="exit"
                                        transition={{ duration: 0.28, ease: 'easeOut' }}
                                        drag="x"
                                        dragConstraints={{ left: 0, right: 0 }}
                                        dragElastic={0.2}
                                        onDragEnd={(event, info) => {
                                            heroWasDraggedRef.current = Math.abs(info.offset.x) > 12;

                                            if (info.offset.x < -60) {
                                                showHeroSlide(1);
                                            }

                                            if (info.offset.x > 60) {
                                                showHeroSlide(-1);
                                            }

                                            window.setTimeout(() => {
                                                heroWasDraggedRef.current = false;
                                            }, 120);
                                        }}
                                        className="cursor-grab active:cursor-grabbing"
                                    >
                                        <a
                                            href={latestFeature.videoId ? videoWatchUrl(latestFeature, latestFeature.source) : undefined}
                                            onClick={(event) => {
                                                if (heroWasDraggedRef.current) {
                                                    event.preventDefault();
                                                    return;
                                                }
                                            }}
                                            className={`block w-full text-left ${latestFeature.videoId ? '' : 'pointer-events-none cursor-not-allowed'}`}
                                            aria-label={
                                                latestFeature.videoId
                                                    ? `Play ${latestFeature.title}`
                                                    : `${latestFeature.title} video coming soon`
                                            }
                                        >
                                            <Poster
                                                color={latestFeature.color ?? 'from-blue-700 via-sky-500 to-cyan-300'}
                                                label={null}
                                                title={latestFeature.title ?? featuredEpisode.title}
                                                thumbnail={latestFeature.thumbnail}
                                                showTitle={false}
                                                viewCount={latestFeature.viewCount}
                                                likeCount={latestFeature.likeCount}
                                            />
                                        </a>
                                        <div className="p-2 sm:p-4">
                                            <div className="mb-1.5 flex items-center justify-between text-[11px] font-black uppercase tracking-wide text-blue-600 sm:mb-2 sm:text-xs">
                                                <span>{latestFeature.typeLabel ?? featuredEpisode.type}</span>
                                                <span>{latestFeature.duration ?? featuredEpisode.duration}</span>
                                            </div>
                                            <h3 className="text-lg font-black leading-snug sm:text-2xl">{latestFeature.title ?? featuredEpisode.title}</h3>
                                            <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600 sm:mt-2 sm:line-clamp-none sm:text-sm">
                                                {latestFeature.summary ?? featuredEpisode.description}
                                            </p>
                                            <a
                                                href={latestFeature.videoId ? videoWatchUrl(latestFeature, latestFeature.source) : '/chintu-aur-mastipur'}
                                                className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-blue-600 px-4 py-1.5 text-sm font-black text-white transition hover:bg-blue-700 md:hidden"
                                            >
                                                Watch Now
                                            </a>
                                        </div>
                                    </motion.div>
                                </AnimatePresence>
                            </motion.div>
                            )}
                        </div>
                    </div>
                </section>

                <motion.section
                    className="mx-auto w-full max-w-7xl px-5 pb-10 pt-8 sm:px-8 lg:px-10"
                    id="playlists"
                    aria-label="Playlists"
                    variants={fadeInUp}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                >
                    <div className="mb-4 flex items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-black uppercase tracking-[0.2em] text-blue-600">
                                Playlists
                            </p>
                            <h2 className="mt-1 text-2xl font-black tracking-normal sm:text-3xl">
                                From YouTube
                            </h2>
                        </div>
                    </div>

                    {playlistItems.length > 0 ? (
                        <div className="playlist-marquee overflow-hidden">
                            <div className="playlist-marquee-track flex w-max gap-4">
                                {marqueePlaylists.map((playlist, index) => (
                                    <PlaylistCard
                                        key={`${playlist.id}-${index}`}
                                        playlist={playlist}
                                    />
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-lg bg-white p-6 text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-blue-100">
                            No public YouTube playlists found yet.
                        </div>
                    )}
                </motion.section>

                <motion.section
                    className="bg-white"
                    id="videos"
                    ref={videoLibraryRef}
                    variants={fadeInUp}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                >
                    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
                    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-sm font-black uppercase tracking-[0.2em] text-blue-600">
                                Video Library
                            </p>
                            <h2 className="mt-2 text-3xl font-black tracking-normal sm:text-4xl">
                                Watch what is new
                            </h2>
                        </div>
                        <div className="grid grid-cols-2 rounded-full bg-white p-1 shadow-sm ring-1 ring-slate-200">
                            {[
                                ['videos', 'Videos'],
                                ['shorts', 'Shorts'],
                            ].map(([value, label]) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => switchLibraryTab(value)}
                                    className={`rounded-full px-5 py-2 text-sm font-black transition ${
                                        activeTab === value
                                            ? 'bg-blue-600 text-white'
                                            : 'text-slate-600 hover:text-blue-700'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <motion.div
                        key={`${activeTab}-${currentLibraryPage}`}
                        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
                        variants={staggerGroup}
                        initial="hidden"
                        animate="show"
                    >
                        {paginatedVisibleItems.map((item) => (
                            <VideoCard
                                key={`${activeTab}-${item.title}`}
                                item={item}
                                kind={null}
                                source={activeTab}
                            />
                        ))}
                    </motion.div>
                    {visibleItems.length > 0 && (
                        <CompactPagination
                            page={currentLibraryPage}
                            totalPages={totalLibraryPages}
                            onPageChange={setLibraryPage}
                        />
                    )}
                    {visibleItems.length === 0 && (
                        <div className="rounded-lg bg-white p-6 text-center text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-blue-100">
                            No live {activeTab === 'videos' ? 'videos' : 'shorts'} found yet.
                        </div>
                    )}
                    </div>
                </motion.section>

                <SiteFooter title={channel?.title ?? 'Fun with AI'} />

            </main>

        </>
    );
}
