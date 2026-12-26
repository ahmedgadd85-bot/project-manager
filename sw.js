// كاش كامل للتطبيق بعد أول تحميل
const CACHE = 'pm-v226';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
// نسخة جديدة بتاخد السيطرة على طول: مفيش انتظار لحد ما كل التابات تتقفل
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).catch(() => {}));
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    try { await self.clients.claim(); } catch (err) {}
  })());
});
self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    // الشبكة الأول ومن غير كاش المتصفح، عشان النسخة الجديدة تبان أول ما يفتح
    e.respondWith((async () => {
      let r = null;
      try { r = await fetch(req, { cache: 'no-store' }); } catch (err) { r = null; }
      if (!r) { try { r = await fetch(req); } catch (err) { r = null; } }
      if (r) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put('./index.html', cp)).catch(() => {}); return r; }
      const hit = await caches.match('./index.html');
      return hit || Response.error();
    })());
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)).catch(() => {}); return r; }).catch(() => hit)));
});
