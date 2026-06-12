import { Head } from '@inertiajs/react';
import SiteFooter from '@/Components/SiteFooter';

export default function NotFound() {
    return (
        <>
            <Head title="Page not found" />

            <main className="flex min-h-screen flex-col bg-blue-950 text-white">
                <section className="flex min-h-[calc(100vh-96px)] items-center justify-center px-5">
                    <div className="w-full max-w-xl text-center">
                        <a href="/" className="inline-flex items-center justify-center">
                            <img src="/logo.png" alt="Fun with AI" className="size-20 rounded-2xl object-cover shadow-2xl" />
                        </a>
                        <p className="mt-8 text-sm font-black uppercase tracking-[0.22em] text-blue-200">404</p>
                        <h1 className="mt-3 text-4xl font-black tracking-normal sm:text-5xl">Page not found</h1>
                        <p className="mt-4 text-sm font-semibold leading-6 text-blue-100 sm:text-base">
                            This page has wandered away from Mastipur. Head back home to watch the latest AI shorts and stories.
                        </p>
                        <a
                            href="/"
                            className="mt-8 inline-flex rounded-full bg-white px-6 py-3 text-sm font-black text-blue-700 shadow-lg transition hover:bg-blue-50"
                        >
                            Back to Home
                        </a>
                    </div>
                </section>
                <SiteFooter />
            </main>
        </>
    );
}
