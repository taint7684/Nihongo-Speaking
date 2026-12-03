const CACHE_NAME = "nihongo-speaking-shell-v1";
const CACHE_PREFIX = "nihongo-speaking-shell-";

async function cacheAppShell(pageResponse) {
  const html = await pageResponse.clone().text();
  const assets = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
    .map(([, asset]) => new URL(asset, self.location.origin))
    .filter((url) => url.origin === self.location.origin && url.pathname !== "/")
    .map((url) => url.href);
  const cache = await caches.open(CACHE_NAME);
  const currentAssets = new Set(assets);
  const previousAssets = await cache.keys();

  await cache.put("/", pageResponse.clone());
  await Promise.all(
    previousAssets
      .filter((request) => request.url.includes("/assets/") && !currentAssets.has(request.url))
      .map((request) => cache.delete(request)),
  );
  const cachedUrls = new Set((await cache.keys()).map((request) => request.url));
  const missingAssets = [...new Set(assets)].filter((url) => !cachedUrls.has(url));
  if (missingAssets.length > 0) await cache.addAll(missingAssets);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const pageResponse = await fetch("/", { cache: "reload" });
    if (!pageResponse.ok) throw new Error(`Could not cache app shell: ${pageResponse.status}`);

    await cacheAppShell(pageResponse);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames
        .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
        .map((name) => caches.delete(name)),
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) await cacheAppShell(response);
        return response;
      } catch {
        const cachedPage = await caches.match("/");
        return cachedPage || new Response("Offline app shell is not available.", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cachedResponse = await caches.match(request);
    if (cachedResponse) return cachedResponse;

    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  })());
});
