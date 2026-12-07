// Offline support: cache the app shell so AppQuest works without internet once installed.
// Bump VERSION whenever app files change so devices pick up the update.
const VERSION = "appquest-v8";
const FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./data.js",
  "./demos.js",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/favicon-32.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then(async (c) => {
        await c.addAll(FILES);
        // Also save every recorded voice clip so the cartoons talk offline.
        try {
          const list = await (await fetch("./audio/manifest.json", { cache: "no-store" })).json();
          await c.addAll(["./audio/manifest.js", ...list.files.map((f) => "./" + f)]);
        } catch { /* no recordings yet */ }
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first for our own files (fresh when online), cache fallback when offline.
// External resources (Apple video, links) go straight to the network.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  // Voice clips never change (their names come from their words), so serve them from the cache first.
  if (url.pathname.includes("/audio/") && url.pathname.endsWith(".mp3")) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
      return res;
    })));
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("./index.html")))
  );
});
