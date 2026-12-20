const id = "CACHE_KEY",
  pages = FILE_LIST;
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(id)
      .then((cache) => cache.addAll(pages))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("menh-do-") && k !== id)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    url.origin !== location.origin ||
    !pages.includes(url.pathname) ||
    url.search
  )
    return;
  e.respondWith(
    caches
      .open(id)
      .then((c) => c.match(e.request, { ignoreVary: true }))
      .then((hit) => hit || fetch(e.request)),
  );
});
