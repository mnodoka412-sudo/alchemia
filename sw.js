const CACHE_NAME = "alchemia-pwa-v2";
const ASSETS = [
  "./", "./index.html", "./style.css", "./game.js", "./manifest.json",
  "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png", "./audio/ambient.wav"
];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then((c) => c || fetch(e.request).then((r) => {
    const cp = r.clone(); caches.open(CACHE_NAME).then((ca) => ca.put(e.request, cp)).catch(() => {}); return r;
  }).catch(() => caches.match("./index.html"))));
});
