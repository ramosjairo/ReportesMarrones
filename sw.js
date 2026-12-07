const CACHE_NAME = "campo-pwa-v1.00";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.webmanifest",
  "./novedades.json",
  "./logo.png",
  "./icono-192.png",
  "./icono-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith("campo-pwa-") && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (!event.data || !event.data.type) return;

  if (event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }

  if (event.data.type === "REFRESH_CACHE") {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.all(
        PRECACHE_URLS.map(async (url) => {
          try {
            const response = await fetch(new Request(url, { cache: "reload" }));
            if (response && response.ok) {
              await cache.put(url, response);
            }
          } catch {
            // Si algún recurso falla momentáneamente, conservar copia en caché
          }
        })
      );

      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("campo-pwa-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );

      if (event.ports && event.ports[0]) {
        event.ports[0].postMessage({ ok: true });
      }
    })());
  }
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  // Network First con fallback silencioso a caché para novedades.json
  if (requestUrl.pathname.endsWith("/novedades.json")) {
    event.respondWith((async () => {
      try {
        const networkResponse = await fetch(event.request, { cache: "no-store" });
        if (networkResponse && networkResponse.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put("./novedades.json", networkResponse.clone());
        }
        return networkResponse;
      } catch {
        const cached =
          (await caches.match("./novedades.json")) ||
          (await caches.match(event.request));
        if (cached) return cached;
        return new Response(JSON.stringify({ offline: true }), {
          status: 503,
          headers: { "Content-Type": "application/json" }
        });
      }
    })());
    return;
  }

  // Navegación HTML: Cache First con respaldo a ./index.html
  if (event.request.mode === "navigate") {
    event.respondWith((async () => {
      const cachedPage =
        (await caches.match(event.request, { ignoreSearch: true })) ||
        (await caches.match("./index.html")) ||
        (await caches.match("./"));
      if (cachedPage) return cachedPage;

      try {
        const networkResponse = await fetch(event.request);
        if (networkResponse && networkResponse.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put("./index.html", networkResponse.clone());
        }
        return networkResponse;
      } catch {
        return new Response("Aplicación sin conexión. Recarga cuando tengas red por primera vez.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      }
    })());
    return;
  }

  // Activos estáticos: Cache First
  event.respondWith((async () => {
    const cached = await caches.match(event.request, { ignoreSearch: true });
    if (cached) return cached;

    try {
      const networkResponse = await fetch(event.request);
      if (networkResponse && networkResponse.ok && networkResponse.type === "basic") {
        const cache = await caches.open(CACHE_NAME);
        cache.put(event.request, networkResponse.clone());
      }
      return networkResponse;
    } catch {
      return new Response("", { status: 503, statusText: "Offline" });
    }
  })());
});
