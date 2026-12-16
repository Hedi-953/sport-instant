// Service worker de Sport Instant : les pages passent toujours par le réseau (scores frais),
// et la dernière version vue reste disponible hors connexion.
const CACHE = "si-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin || r.url.includes("/api/")) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok && (r.mode === "navigate" || r.url.includes("/_next/static/"))) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r))
  );
});
