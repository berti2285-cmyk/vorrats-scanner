// Service Worker für Vorrats-Scanner
// App-Shell wird gecacht, damit die App auch offline startet.
const CACHE = "vorrat-v1";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // API-Anfragen (Open Food Facts) immer live versuchen
  if (url.origin !== location.origin) {
    e.respondWith(fetch(e.request).catch(() => new Response(null, { status: 503 })));
    return;
  }
  // App-Shell: Cache zuerst, dann Netz
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request))
  );
});
