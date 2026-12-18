const CACHE_NAME = "fixhome-v17";

const FILES_TO_CACHE = [
  "/fixhome-app/",
  "/fixhome-app/index.html",
  "/fixhome-app/manifest.json",
  "/fixhome-app/icon.svg",
  "/fixhome-app/icon-192.png",
  "/fixhome-app/icon-512.png",
  "/fixhome-app/apple-touch-icon.png",
  "/fixhome-app/technician-registration.html",
  "/fixhome-app/download.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(FILES_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (new URL(event.request.url).pathname.endsWith("/version.json")) {
    // Update check: always network, never serve a stale cached version.
    event.respondWith(fetch(event.request));
    return;
  }
  const isPage = event.request.mode === "navigate" ||
    event.request.destination === "document" ||
    new URL(event.request.url).pathname.endsWith(".html");
  if (isPage) {
    // Network-first for pages so text/price updates reach visitors,
    // falling back to the cached page (ignoring ?lang=) when offline.
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() =>
          caches.match(event.request, { ignoreSearch: true })
            .then((cached) => cached || caches.match("/fixhome-app/index.html"))
        )
    );
  } else {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request);
      })
    );
  }
});
