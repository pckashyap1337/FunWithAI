export default function SiteFooter({ title = 'Fun with AI' }) {
    return (
        <footer className="mt-auto bg-blue-950 px-5 py-4 text-white sm:px-8 lg:px-10">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
                <div className="flex items-center gap-3">
                    <img src="/logo.png" alt="Fun with AI" className="size-11 shrink-0 rounded-lg object-cover" />
                    <div>
                        <h2 className="text-xl font-black">{title}</h2>
                        <p className="mt-1 text-sm font-semibold text-blue-100">
                            AI Animated Shorts, Stories & Entertainment.
                        </p>
                    </div>
                </div>
                <nav className="flex items-center gap-4 text-sm font-black text-blue-100">
                    <a href="/about" className="transition hover:text-white">About</a>
                    <a href="/privacy" className="transition hover:text-white">Privacy</a>
                    <a href="/terms" className="transition hover:text-white">Terms</a>
                </nav>
            </div>
        </footer>
    );
}
