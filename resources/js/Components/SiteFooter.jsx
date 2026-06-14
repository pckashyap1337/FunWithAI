export default function SiteFooter({ title = 'Fun with AI' }) {
    const socials = [
        ['Instagram', 'https://www.instagram.com/aikesathfun'],
        ['YouTube', 'https://www.youtube.com/@ai-ke-sath-fun'],
        ['Facebook', 'https://www.facebook.com/profile.php?id=61590693575179'],
    ];

    return (
        <footer className="mt-auto bg-blue-950 px-4 py-3 text-white sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <a href="/" className="flex min-w-0 items-center justify-center gap-3 sm:justify-start">
                    <img src="/logo.png" alt="Fun with AI" className="size-10 shrink-0 rounded-lg object-cover" />
                    <span className="min-w-0 text-center sm:text-left">
                        <span className="block truncate text-lg font-black leading-tight">{title}</span>
                        <span className="block truncate text-xs font-semibold text-blue-100 sm:text-sm">
                            AI Animated Shorts, Stories & Entertainment.
                        </span>
                    </span>
                </a>

                <div className="flex flex-col items-center gap-2 sm:items-end">
                    <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-black text-blue-100 sm:justify-end sm:text-sm">
                        <a href="/about" className="transition hover:text-white">About</a>
                        <a href="/privacy" className="transition hover:text-white">Privacy</a>
                        <a href="/terms" className="transition hover:text-white">Terms</a>
                    </nav>
                    <nav className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-bold text-blue-200 sm:justify-end">
                        {socials.map(([label, href]) => (
                            <a
                                key={label}
                                href={href}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-full bg-white/10 px-2.5 py-1 transition hover:bg-white/20 hover:text-white"
                            >
                                {label}
                            </a>
                        ))}
                    </nav>
                </div>
            </div>
        </footer>
    );
}
