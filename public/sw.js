const STATIC_CACHE = 'fun-with-ai-static-v4';
const PAGE_CACHE = 'fun-with-ai-pages-v4';
const MEDIA_CACHE = 'fun-with-ai-media-v4';
const STATIC_ASSETS = [
    '/',
    '/offline',
    '/logo.png',
    '/pwa-icon-192-v2.png',
    '/pwa-icon-512-v2.png',
    '/apple-touch-icon-v2.png',
    '/splash-logo-v2.png',
    '/manifest.webmanifest'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(STATIC_CACHE).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => ![STATIC_CACHE, PAGE_CACHE, MEDIA_CACHE].includes(key))
                    .map((key) => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

async function trimCache(cacheName, maxItems) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();

    if (keys.length <= maxItems) {
        return;
    }

    await cache.delete(keys[0]);
    return trimCache(cacheName, maxItems);
}

async function networkFirstPage(request) {
    const cache = await caches.open(PAGE_CACHE);

    try {
        const response = await fetch(request);

        if (response.ok) {
            cache.put(request, response.clone());
            trimCache(PAGE_CACHE, 30);
        }

        return response;
    } catch (error) {
        return (await cache.match(request))
            || (await caches.match('/offline'))
            || (await caches.match('/'));
    }
}

async function staleWhileRevalidate(request) {
    const cached = await caches.match(request);
    const cache = await caches.open(STATIC_CACHE);
    const fresh = fetch(request)
        .then((response) => {
            if (response.ok) {
                cache.put(request, response.clone());
            }

            return response;
        })
        .catch(() => cached || Response.error());

    return cached || fresh;
}

async function cacheFirstMedia(request) {
    const cached = await caches.match(request);

    if (cached) {
        return cached;
    }

    const response = await fetch(request).catch(() => Response.error());

    if (response.ok || response.type === 'opaque') {
        const cache = await caches.open(MEDIA_CACHE);
        cache.put(request, response.clone());
        trimCache(MEDIA_CACHE, 80);
    }

    return response;
}

self.addEventListener('fetch', (event) => {
    const request = event.request;

    if (request.method !== 'GET') {
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(networkFirstPage(request));
        return;
    }

    const url = new URL(request.url);

    if (request.destination === 'image') {
        event.respondWith(cacheFirstMedia(request));
        return;
    }

    if (url.origin === self.location.origin) {
        event.respondWith(staleWhileRevalidate(request));
    }
});
