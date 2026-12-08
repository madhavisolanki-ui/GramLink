const CACHE_NAME = "gramlink-v13";


const OFFLINE_URLS = [
  "./",
  "./index.html",
  "./login.html",
  "./register.html",
  "./dashboard.html",
  "./resources.html",
  "./bookings.html",
  "./provider-bookings.html",
  "./add-resource.html",
  "./style.css",
  "./js/resources.js",
  "./js/bookings.js",
  "./js/dashboard.js",
  "./js/provider-bookings.js",
  "./js/add-resource.js",
  "./js/login.js",
  "./js/register.js",
  "./js/offlineDb.js",
  "./js/offlineSync.js",
  "./js/notifications.js",
  "./icons/favicon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./manifest.json"
];


self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        OFFLINE_URLS.map((url) => {
          return cache.add(url).catch((error) => {
            console.warn("Skipped caching:", url, error.message);
          });
        })
      );
    })
  );


  self.skipWaiting();
});


self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
    })
  );


  self.clients.claim();
});


self.addEventListener("fetch", (event) => {
  const request = event.request;


  if (request.method !== "GET") {
    return;
  }


  if (request.url.includes("/api/")) {
    event.respondWith(fetch(request));
    return;
  }


  const isPageOrAsset =
    request.mode === "navigate" ||
    request.destination === "script" ||
    request.destination === "style" ||
    request.url.endsWith(".html") ||
    request.url.endsWith(".js") ||
    request.url.endsWith(".css");


  if (isPageOrAsset) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            networkResponse.type !== "opaque"
          ) {
            const responseToCache = networkResponse.clone();


            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }


          return networkResponse;
        })
        .catch(() => {
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) {
              return cachedResponse;
            }


            if (request.mode === "navigate") {
              return caches
                .match("./index.html")
                .then((cachedPage) => {
                  return cachedPage || new Response(
                    "<h1>Offline</h1><p>This page is not available offline.</p>",
                    {
                      headers: { "Content-Type": "text/html" }
                    }
                  );
                });
            }


            return new Response("", { status: 503 });
          });
        })
    );
    return;
  }


  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }


      return fetch(request)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            networkResponse.type !== "opaque"
          ) {
            const responseToCache = networkResponse.clone();


            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }


          return networkResponse;
        })
        .catch(() => {
          return new Response("", { status: 503 });
        });
    })
  );
});