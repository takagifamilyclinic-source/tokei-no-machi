// ネットがあれば新しい版、なければ前に開いた版を出す
// 保存場所は同じ公開先のほかのアプリと共用なので、ほかの保存には触らない
const NAME = "tokei-no-machi";
const FILES = ["./", "./icon-180.png", "./icon-512.png", "./manifest.json"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === "navigate" ? "./" : e.request;
  e.respondWith(
    (async () => {
      const cache = await caches.open(NAME);
      const old = await cache.match(key);
      try {
        const res = await fetch(e.request.url, {
          cache: "no-cache",
          signal: old ? AbortSignal.timeout(4000) : undefined,
        });
        if (res.ok) await cache.put(key, res.clone());
        return res.ok || !old ? res : old;
      } catch (err) {
        if (old) return old;
        throw err;
      }
    })(),
  );
});
