import { Head } from '@inertiajs/react';
import SiteFooter from '@/Components/SiteFooter';

const privacySections = [
    ['What We Collect', 'Fun With AI keeps this site simple. We may use basic server logs and YouTube embeds. YouTube may collect data when you play videos or interact with embedded content.'],
    ['YouTube Content', 'Videos, thumbnails, titles, views, and likes are loaded from my Fun With AI YouTube channel through the YouTube API.'],
    ['Cookies', 'The site may use essential cookies for Laravel sessions and browser features. Embedded YouTube players may use their own cookies or privacy-enhanced playback behavior.'],
    ['Contact', 'For privacy questions, contact us on smarttejasai@gmail.com.'],
];

const termsSections = [
    ['Use Of Site', 'You may browse the site, watch embedded videos, and install the PWA for personal entertainment use.'],
    ['Content Ownership', 'Fun With AI videos, characters, stories, thumbnails, channel branding, and related materials are owned by us as the creator of Fun With AI, unless a third-party platform or asset provider keeps its own rights. Do not copy, re-upload, edit, sell, or republish this content without permission.'],
    ['YouTube Playback', 'Video playback is provided by YouTube embeds and is also subject to YouTube terms and policies.'],
    ['Changes', 'We may update the site, content, or these terms as the channel grows.'],
];

export default function LegalPage({ kind = 'Privacy Policy', updatedAt = 'June 12, 2026' }) {
    const isPrivacy = kind === 'Privacy Policy';
    const sections = isPrivacy ? privacySections : termsSections;
    const description = isPrivacy
        ? 'How Fun With AI handles simple site data, YouTube embeds, and privacy basics.'
        : 'Simple terms for using the Fun With AI website and watching embedded content.';

    return (
        <>
            <Head title={kind}>
                <meta name="description" content={description} />
            </Head>

            <main className="flex min-h-screen flex-col bg-blue-50 text-slate-950">
                <header className="sticky top-0 z-40 border-b border-blue-100 bg-white/95 shadow-sm backdrop-blur">
                    <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
                        <a href="/" className="flex min-w-0 items-center gap-2.5">
                            <img src="/logo.png" alt="Fun with AI" className="size-10 rounded-lg object-cover" />
                            <span className="truncate text-lg font-black">Fun with AI</span>
                        </a>
                        <a href="/" className="rounded-full bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700">
                            Home
                        </a>
                    </div>
                </header>

                <section className="bg-blue-950 text-white">
                    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
                        <p className="text-sm font-black uppercase tracking-[0.22em] text-blue-200">Fun with AI</p>
                        <h1 className="mt-3 text-4xl font-black tracking-normal sm:text-5xl">{kind}</h1>
                        <p className="mt-3 text-sm font-semibold text-blue-100">Last updated: {updatedAt}</p>
                    </div>
                </section>

                <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
                    <div className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-blue-100 sm:p-7">
                        <p className="text-sm leading-6 text-slate-600">{description}</p>
                        <div className="mt-7 space-y-6">
                            {sections.map(([title, body]) => (
                                <section key={title}>
                                    <h2 className="text-lg font-black">{title}</h2>
                                    <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
                                </section>
                            ))}
                        </div>
                    </div>
                </section>
                <SiteFooter />
            </main>
        </>
    );
}
