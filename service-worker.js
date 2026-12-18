const CACHE_NAME = "fixhome-v10";

const FILES_TO_CACHE = [
  "/fixhome-app/",
  "/fixhome-app/index.html",
  "/fixhome-app/manifest.json",
  "/fixhome-app/icon.svg",
  "/fixhome-app/icon-192.png",
  "/fixhome-app/icon-512.png",
  "/fixhome-app/apple-touch-icon.png",
  "/fixhome-app/technician-registration.html"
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
  if (event.request.method === "GET") {
    event.respondWith(
      caches.match(event.request).then((response) => {
        return response || fetch(event.request);
      })
    );
  }
});
