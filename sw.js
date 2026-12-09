const CACHE_NAME = "campo-pwa-v22";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.webmanifest",
  "./novedades.json",
  "./inspeccionadas.json",
  "./buildings.json",
  "./logo.png",
  "./icono-192.png",
  "./icono-512.png"
];

const NETWORK_FIRST_PATHS = [
  { suffix: "/novedades.json", cacheKey: "./novedades.json" },
  { suffix: "/inspeccionadas.json", cacheKey: "./inspeccionadas.json" },
  { suffix: "/buildings.json", cacheKey: "./buildings.json" }
];

async function handleNetworkFirstJson(request, cacheKey) {
  try {
    const networkResponse = await fetch(request, { cache: "no-store" });
    if (networkResponse && networkResponse.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(cacheKey, networkResponse.clone());
      return networkResponse;
    }
    const cached = (await caches.match(cacheKey)) || (await caches.match(request));
    return cached || networkResponse;
  } catch {
    const cached = (await caches.match(cacheKey)) || (await caches.match(request));
    if (cached) return cached;
    return new Response(JSON.stringify({ offline: true }), {
      status: 503,
      headers: { "Content-Type": "application/json" }
    });
  }
}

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

  // Network First con fallback silencioso a caché para JSON dinámicos
  const networkFirstTarget = NETWORK_FIRST_PATHS.find((item) =>
    requestUrl.pathname.endsWith(item.suffix)
  );
  if (networkFirstTarget) {
    event.respondWith(handleNetworkFirstJson(event.request, networkFirstTarget.cacheKey));
    return;
  }

  // Navegación HTML: Cache First con respaldo a ./index.html
  if (event.request.mode === "navigate") {
    event.respondWith((async () => {
      const cachedPage =
        (await caches.match(event.request, { cacheName: CACHE_NAME, ignoreSearch: true })) ||
        (await caches.match("./index.html", { cacheName: CACHE_NAME })) ||
        (await caches.match("./", { cacheName: CACHE_NAME }));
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
    const cached = await caches.match(event.request, { cacheName: CACHE_NAME, ignoreSearch: true });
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