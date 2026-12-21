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
  // Prefer the latest document. The offline copy stays paired with its own assets.
  if (url.pathname === "/" || url.pathname === "/index.html") {
    e.respondWith(
      (async () => {
        const fallback = async () =>
          (await caches.open(id)).match("/", { ignoreVary: true });
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 8000);
        try {
          const response = await fetch(e.request, {
            cache: "no-store",
            signal: controller.signal,
          });
          return response.status >= 500
            ? (await fallback()) || response
            : response;
        } catch {
          return (await fallback()) || Response.error();
        } finally {
          clearTimeout(timer);
        }
      })(),
    );
    return;
  }
  e.respondWith(
    caches
      .open(id)
      .then((c) => c.match(e.request, { ignoreVary: true }))
      .then((hit) => hit || fetch(e.request)),
  );
});
