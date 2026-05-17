const CACHE_NAME = "aurafit-v2";
const ASSETS_TO_CACHE = [
  "/",
  "/manifest.json",
  "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
];

// Install Service Worker and cache core static assets
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate & clean up old caches
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Offline-first asset delivery with dynamic network fallback
self.addEventListener("fetch", (e) => {
  // Do not intercept Supabase API requests or external OAuth
  if (
    e.request.url.includes("supabase.co") ||
    e.request.url.includes("google") ||
    e.request.method !== "GET"
  ) {
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(e.request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200) {
          return networkResponse;
        }

        // Cache valid static pages or script chunks dynamically
        const clonedResponse = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(e.request, clonedResponse);
        });

        return networkResponse;
      }).catch(() => {
        // Fallback for offline UI requests
        if (e.request.mode === "navigate") {
          return caches.match("/");
        }
      });
    })
  );
});
