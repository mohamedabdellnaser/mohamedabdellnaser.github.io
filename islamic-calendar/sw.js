/* Offline cache: app shell and mushaf text are cached on install; fonts and the translation on first use */
const CACHE = 'islamic-calendar-v1';
const CORE = ["./", "index.html", "css/app.css", "icon.svg", "manifest.webmanifest", "data/quran-ar.json", "js/core.js", "js/hijri.js", "js/prayer.js", "js/data-cities.js", "js/data-ayat.js", "js/data-events.js", "js/data-azkar.js", "js/notify.js", "js/components.js", "js/views-main.js", "js/views-azkar.js", "js/views-more.js", "js/views-tools.js", "js/views-settings.js", "js/app.js"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const sameOrigin = url.origin === location.origin;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !font) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: sameOrigin }).then(hit => {
    const net = fetch(e.request).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => hit || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()));
    return hit || net;
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => (list[0] ? list[0].focus() : self.clients.openWindow('./'))));
});
