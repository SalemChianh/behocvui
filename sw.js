// Luôn lấy bản mới khi có mạng, dùng bản đã lưu khi mất mạng
const CACHE = 'behocvui';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(async r => {
    if (r.ok) { const c = await caches.open(CACHE); await c.put(e.request.url.split('#')[0], r.clone()) }
    return r;
  }).catch(async () => (await caches.match(e.request.url.split('#')[0])) || Response.error()));
});
