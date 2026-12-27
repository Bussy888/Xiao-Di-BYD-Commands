const CACHE = 'xiaodi-v3';
const ROOT = new URL('./', self.location.href).href;
const SHELL = ['index.html', 'manifest.json', 'icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch(new URL('index.html', ROOT), { cache: 'reload' });
    if (!page.ok) throw new Error('Shell unavailable');
    const html = await page.text();
    // Vite emits hashed local assets: cache them before declaring offline ready.
    const assets = [...html.matchAll(/(?:src|href)="([^"\s]+\.(?:js|css))"/g)].map(match => new URL(match[1], ROOT).href);
    await cache.addAll([...SHELL.map(path => new URL(path, ROOT).href), ...assets]);
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('xiaodi-') && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    if (event.request.mode === 'navigate') {
      try { return await fetch(event.request); }
      catch { return (await caches.match(new URL('index.html', ROOT).href)) || Response.error(); }
    }
    // Only same-origin public static assets are stored. Ignore Origin-related
    // Vary headers, which can differ between precache and module requests.
    const cached = await caches.match(event.request, { ignoreVary: true });
    if (cached) return cached;
    return fetch(event.request);
  })());
});
