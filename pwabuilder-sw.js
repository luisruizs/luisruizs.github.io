// Service worker: network-first for the page shell, stale-while-revalidate for media.
// No dependencies. Bump VERSION to retire every cache written by an older worker.

const VERSION = 'v3';
const HTML_CACHE = 'html-' + VERSION;
const SCRIPT_CACHE = 'javascript-' + VERSION;
const STYLE_CACHE = 'stylesheets-' + VERSION;
const IMAGE_CACHE = 'images-' + VERSION;
const FONT_CACHE = 'fonts-' + VERSION;
const CACHES = [HTML_CACHE, SCRIPT_CACHE, STYLE_CACHE, IMAGE_CACHE, FONT_CACHE];
const MAX_ENTRIES = {
    [HTML_CACHE]: 10,
    [SCRIPT_CACHE]: 15,
    [STYLE_CACHE]: 15,
    [IMAGE_CACHE]: 15,
    [FONT_CACHE]: 15,
};

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(
            names.filter((name) => !CACHES.includes(name)).map((name) => caches.delete(name))
        );
    })());
});

self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
});

async function trim(cacheName) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    const max = MAX_ENTRIES[cacheName];
    if (keys.length > max) {
        await Promise.all(keys.slice(0, keys.length - max).map((key) => cache.delete(key)));
    }
}

async function networkFirst(request, cacheName, timeoutMs) {
    const cache = await caches.open(cacheName);
    // Revalidate every time: GitHub Pages sends max-age=600, which would otherwise
    // let the HTTP cache answer with the previous deploy for up to ten minutes.
    const networkRequest = fetch(request, { cache: 'no-cache' }).then(async (response) => {
        if (response && response.ok) {
            await cache.put(request, response.clone());
            await trim(cacheName);
        }
        return response;
    });
    // A slow network must not leave an unhandled rejection when the race times out.
    networkRequest.catch(() => {});

    try {
        if (!timeoutMs) return await networkRequest;
        return await Promise.race([
            networkRequest,
            new Promise((resolve, reject) => setTimeout(() => reject(new Error('timeout')), timeoutMs)),
        ]);
    } catch (error) {
        const cached = await cache.match(request);
        if (cached) return cached;
        throw error;
    }
}

async function staleWhileRevalidate(request, cacheName) {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);
    const networkRequest = fetch(request).then(async (response) => {
        if (response && response.ok) {
            await cache.put(request, response.clone());
            await trim(cacheName);
        }
        return response;
    }).catch(() => cached);

    return cached || networkRequest;
}

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;

    let url;
    try {
        url = new URL(request.url);
    } catch (error) {
        return;
    }
    if (url.origin !== self.location.origin) return;

    switch (request.destination) {
        case 'document':
            event.respondWith(networkFirst(request, HTML_CACHE));
            break;
        case 'script':
            event.respondWith(networkFirst(request, SCRIPT_CACHE, 4000));
            break;
        case 'style':
            event.respondWith(networkFirst(request, STYLE_CACHE, 4000));
            break;
        case 'image':
            event.respondWith(staleWhileRevalidate(request, IMAGE_CACHE));
            break;
        case 'font':
            event.respondWith(staleWhileRevalidate(request, FONT_CACHE));
            break;
        default:
            break;
    }
});
