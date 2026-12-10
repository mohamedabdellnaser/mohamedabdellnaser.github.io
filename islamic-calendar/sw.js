/* Offline cache: app shell, mushaf text, fonts and adhan audio are cached on install / first use.
   Everything is same-origin now (fonts are bundled locally), so the app works fully offline. */
const CACHE = 'islamic-calendar-v6';
const CORE = ["./", "index.html", "css/app.css", "icon.svg", "manifest.webmanifest", "data/quran-ar.json", "js/core.js", "js/hijri.js", "js/prayer.js", "js/data-cities.js", "js/data-ayat.js", "js/data-events.js", "js/data-azkar.js", "js/data-names.js", "js/data-egypt.js", "js/data-duas-extra.js", "js/data-seerah.js", "js/data-prophets.js", "js/notify.js", "js/components.js", "js/views-main.js", "js/views-azkar.js", "js/views-more.js", "js/views-tools.js", "js/views-settings.js", "js/app.js"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const immutable = /\/data\/|\/fonts\/|\/audio\//.test(url.pathname);
  const save = res => { if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res; };
  if (!immutable) {
    /* app code: newest version when online, cached copy when offline */
    e.respondWith(fetch(e.request).then(save).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
    return;
  }
  /* mushaf data, fonts and audio never change: cached copy first */
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(save)));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => (list[0] ? list[0].focus() : self.clients.openWindow('./'))));
});
