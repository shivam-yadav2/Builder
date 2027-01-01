/* Service worker: lets the admin panel be installed and keeps the site usable
   on a weak connection. Online visitors always get fresh files. */
const CACHE = "rsus-app-v2";
const SHELL = "/index.html";
const MAX_ENTRIES = 80;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.add(SHELL)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

const save = async (request, response) => {
  const cache = await caches.open(CACHE);
  await cache.put(request, response);
  const old = (await cache.keys())
    .filter((entry) => !entry.url.endsWith(SHELL))
    .slice(0, -MAX_ENTRIES);
  await Promise.all(old.map((entry) => cache.delete(entry)));
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  // API calls, uploads and partial video requests go straight to the network.
  if (request.method !== "GET" || request.headers.has("range")) return;
  if (new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const isPage = request.mode === "navigate";
      try {
        const response = await fetch(request);
        // Every page is the same app shell, so only one copy is stored.
        if (response.status === 200) {
          event.waitUntil(save(isPage ? SHELL : request, response.clone()));
        }
        return response;
      } catch (error) {
        const cached = await caches.match(isPage ? SHELL : request);
        if (cached) return cached;
        throw error;
      }
    })()
  );
});
