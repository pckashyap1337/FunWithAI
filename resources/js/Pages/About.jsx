import { Head } from '@inertiajs/react';
import SiteFooter from '@/Components/SiteFooter';

const funWithAiItems = [
    ['Funny AI shorts', 'Quick, playful videos made for mobile viewers who want a short laugh.'],
    ['Chintu aur Mastipur', 'Episode-wise AI stories from Mastipur with Chintu, friends, funny twists, and village-style masti.'],
    ['YouTube connected', 'Videos, shorts, playlists, and counts are loaded from the official Fun With AI YouTube channel.'],
];

const smartTejasItems = [
    ['Excel & MIS support', 'Reports, formulas, data cleaning, dashboards, and Google Sheets workflows for teams.'],
    ['Automation services', 'VBA, Python, pandas, and repeatable processes that reduce manual office work.'],
    ['Free online tools', 'Calculators, image tools, and file utilities that help with common daily tasks.'],
    ['Custom products', 'Websites, admin panels, lab systems, libraries, comparison tools, and tracking platforms.'],
];

export default function About() {
    return (
        <>
            <Head title="About">
                <meta
                    name="description"
                    content="About Fun With AI, Chintu aur Mastipur, and SmartTejas."
                />
            </Head>

            <main className="flex min-h-screen flex-col bg-blue-50 text-slate-950">
                <header className="sticky top-0 z-40 border-b border-blue-100 bg-white/95 shadow-sm backdrop-blur">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
                        <a href="/" className="flex min-w-0 items-center gap-2.5">
                            <img src="/logo.png" alt="Fun with AI" className="size-10 shrink-0 rounded-lg object-cover sm:size-12" />
                            <div className="min-w-0">
                                <p className="truncate text-lg font-black text-slate-950 sm:text-xl">Fun with AI</p>
                                <p className="hidden truncate text-xs font-bold text-blue-600 sm:block sm:text-sm">
                                    AI Animated Shorts, Stories & Entertainment.
                                </p>
                            </div>
                        </a>
                        <a href="/" className="rounded-full bg-blue-600 px-4 py-2 text-sm font-black text-white hover:bg-blue-700">
                            Home
                        </a>
                    </div>
                </header>

                <section className="bg-blue-950 text-white">
                    <div className="mx-auto max-w-7xl px-5 py-12 text-center sm:px-8 lg:px-10">
                        <p className="text-sm font-black uppercase tracking-[0.22em] text-blue-200">About Fun With AI</p>
                        <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-black leading-tight sm:text-5xl">
                            AI wali hasi, Mastipur wali masti.
                        </h1>
                        <p className="mx-auto mt-5 max-w-3xl text-sm font-semibold leading-7 text-blue-100 sm:text-base">
                            Fun With AI is our entertainment channel for funny AI shorts and longer Chintu aur Mastipur
                            episodes. The website brings the channel videos, shorts, and playlists into one mobile-friendly
                            place where viewers can watch without leaving the site.
                        </p>
                    </div>
                </section>

                <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
                    <div className="grid gap-4 md:grid-cols-3">
                        {funWithAiItems.map(([title, body]) => (
                            <article key={title} className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-blue-100">
                                <h2 className="text-lg font-black">{title}</h2>
                                <p className="mt-3 text-sm leading-6 text-slate-600">{body}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="bg-white px-5 py-12 sm:px-8 lg:px-10">
                    <div className="mx-auto max-w-7xl">
                        <div className="text-center">
                            <p className="text-sm font-black uppercase tracking-[0.18em] text-blue-600">About SmartTejas</p>
                            <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-black tracking-normal">
                                Simple tools for daily office work.
                            </h2>
                            <p className="mx-auto mt-5 max-w-4xl text-base font-semibold leading-8 text-slate-600">
                                <a
                                    href="https://smarttejas.com"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-black text-blue-700 hover:text-blue-800"
                                >
                                    SmartTejas
                                </a>{' '}
                                helps teams work faster with Excel files, reports, Google Sheets, dashboards,
                                automation, and useful online tools. We build practical solutions that make regular
                                work easier and more organized.
                            </p>
                        </div>

                        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {smartTejasItems.map(([title, body]) => (
                                <article key={title} className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200">
                                    <h3 className="text-base font-black">{title}</h3>
                                    <p className="mt-3 text-sm leading-6 text-slate-600">{body}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
                <SiteFooter />
            </main>
        </>
    );
}
