"use strict";
const CACHE = "mo-image-improver-v4-6f86629d";
const PREFIX = 'mo-';
function isOwnCache(k) { return k.startsWith(PREFIX) && k !== CACHE; }
const ASSETS = [
  ".",
  "index.html",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter(isOwnCache).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response.ok && new URL(event.request.url).origin === self.location.origin){
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => event.request.mode === "navigate" ? caches.match("index.html") : new Response("offline", { status: 504, headers: { "Content-Type": "text/plain; charset=utf-8" } }));
    })
  );
});


/* update: activate the new SW immediately so fixes reach installed clients */
self.addEventListener("install", function () { self.skipWaiting(); });
