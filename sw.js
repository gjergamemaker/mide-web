// Network first for the app itself, cache first for versioned CDN files (editor and Python).
const CACHE = "mide-v1";
const CDN = ["https://cdnjs.cloudflare.com/", "https://cdn.jsdelivr.net/pyodide/"];
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-180.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const url = e.request.url;
  if (e.request.method !== "GET") return;
  const cdn = CDN.some(p => url.startsWith(p));
  if (!cdn && !url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const keep = async () => {
      const response = await fetch(e.request);
      if (response.ok || response.type === "opaque") cache.put(e.request, response.clone());
      return response;
    };
    if (cdn) return (await cache.match(e.request)) || keep();
    try { return await keep(); } catch (err) { return (await cache.match(e.request)) || Response.error(); }
  })());
});
