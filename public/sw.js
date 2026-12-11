const CACHE = 'aprender-con-ia-__BUILD_VERSION__';
const CORE = ['./', './index.html', './assets/app.css', './assets/lucide.min.js', './assets/icon.svg', './manifest.webmanifest', './app/app.js', './app/model.js', './app/topics.js', './app/storage.js'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('aprender-con-ia-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (!event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(event.request).catch(async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    if (event.request.mode === 'navigate') return caches.match(new URL('./index.html', self.registration.scope));
    return Response.error();
  }));
});
