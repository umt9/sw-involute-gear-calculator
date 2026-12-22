"use strict";

// Keep one coherent build until all tabs running the previous build close.
const prefix = "disli:" + self.registration.scope + ":";
const version = prefix + "3.6.0-preview-4";
const files = ["index.html", "app.js", "shell.js", "theme.js", "style.css", "manifest.webmanifest",
  "gear-192.png", "gear-512.png"].map(path => new URL(path, self.registration.scope).href);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(files.map(url => new Request(url, { cache: "reload" })))));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.hash = "";
  if (event.request.mode === "navigate") url.search = "";
  const key = url.href === self.registration.scope ? files[0] : url.href;
  if (!files.includes(key)) return;
  event.respondWith(caches.open(version).then(async cache =>
    (await cache.match(key)) || fetch(event.request)));
});
