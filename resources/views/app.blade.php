<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#2563eb">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-title" content="Fun with AI">
        <meta name="apple-mobile-web-app-status-bar-style" content="default">
        <meta name="description" content="Watch funny AI shorts and Chintu aur Mastipur stories from Fun with AI.">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="Fun with AI">
        <meta property="og:title" content="Fun with AI">
        <meta property="og:description" content="Funny AI shorts, stories, and Chintu aur Mastipur episodes.">
        <meta property="og:image" content="{{ url('/og-image.png') }}">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:title" content="Fun with AI">
        <meta name="twitter:description" content="Funny AI shorts, stories, and Chintu aur Mastipur episodes.">
        <meta name="twitter:image" content="{{ url('/og-image.png') }}">

        <title inertia>{{ config('app.name', 'Laravel') }}</title>
        <link rel="icon" type="image/png" href="/pwa-icon-192-v2.png">
        <link rel="apple-touch-icon" href="/apple-touch-icon-v2.png">
        <link rel="manifest" href="/manifest.webmanifest">

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
        <style>
            body {
                background: #2563eb;
            }

            #pwa-splash {
                position: fixed;
                inset: 0;
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 48%, #dbeafe 100%);
                color: #ffffff;
                font-family: Figtree, ui-sans-serif, system-ui, sans-serif;
                transition: opacity 180ms ease, visibility 180ms ease;
            }

            #pwa-splash > div {
                display: flex;
                min-height: 100vh;
                width: 100%;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 24px;
                text-align: center;
            }

            #pwa-splash.is-hidden {
                opacity: 0;
                visibility: hidden;
            }

            #pwa-splash img {
                width: 86px;
                height: 86px;
                border-radius: 18px;
                object-fit: cover;
                box-shadow: 0 20px 45px rgb(15 23 42 / 0.24);
            }

            #pwa-splash strong {
                display: block;
                margin-top: 14px;
                font-size: 24px;
                font-weight: 900;
                letter-spacing: 0;
            }

            #pwa-splash span {
                display: block;
                margin-top: 6px;
                font-size: 13px;
                font-weight: 700;
                color: #dbeafe;
            }
        </style>
    </head>
    <body class="font-sans antialiased">
        <div id="pwa-splash" aria-hidden="true">
            <div>
                <img src="/splash-logo-v2.png" alt="">
                <strong>Fun with AI</strong>
                <span>AI Animated Shorts, Stories & Entertainment.</span>
            </div>
        </div>
        @inertia
    </body>
</html>
